# The AWS resources of production. What runs inside the cluster lives in
# envs/production/cluster.

data "aws_availability_zones" "available" {
  state = "available"
}

locals {
  name         = "${var.project}-${var.environment}"
  cluster_name = local.name
  secret_path  = "${var.project}/${var.environment}"
  api_domain   = "api.${var.domain_name}"
}

module "network" {
  source = "../../../modules/network"

  name               = local.name
  cidr_block         = var.vpc_cidr_block
  availability_zones = slice(data.aws_availability_zones.available.names, 0, 2)
  cluster_name       = local.cluster_name
}

module "database" {
  source = "../../../modules/database"

  name        = local.name
  vpc_id      = module.network.vpc_id
  subnet_ids  = module.network.database_subnet_ids
  secret_name = "${local.secret_path}/database"

  # Auto Mode nodes use the cluster security group, so the pods connect
  # from it.
  allowed_security_group_ids = {
    nodes = module.cluster.cluster_security_group_id
  }
}

data "aws_iam_role" "deploy" {
  # Created by the bootstrap stack.
  name = "${var.project}-github-deploy"
}

module "cluster" {
  source = "../../../modules/cluster"

  name                         = local.cluster_name
  kubernetes_version           = var.kubernetes_version
  subnet_ids                   = module.network.private_subnet_ids
  endpoint_public_access_cidrs = var.cluster_endpoint_public_access_cidrs
  admin_principal_arns         = var.cluster_admin_principal_arns
  deploy_role_arn              = data.aws_iam_role.deploy.arn
}

# --- Backend image ---------------------------------------------------------

resource "aws_ecr_repository" "backend" {
  name = "${var.project}/backend"

  # The deploy workflow tags each image with its git commit, once.
  image_tag_mutability = "IMMUTABLE"

  image_scanning_configuration {
    scan_on_push = true
  }

  encryption_configuration {
    encryption_type = "AES256"
  }
}

resource "aws_ecr_lifecycle_policy" "backend" {
  repository = aws_ecr_repository.backend.name

  policy = jsonencode({
    rules = [
      {
        rulePriority = 1
        description  = "Expire untagged images after 7 days"
        selection = {
          tagStatus   = "untagged"
          countType   = "sinceImagePushed"
          countUnit   = "days"
          countNumber = 7
        }
        action = { type = "expire" }
      },
      {
        rulePriority = 2
        description  = "Keep the last 10 images"
        selection = {
          tagStatus   = "any"
          countType   = "imageCountMoreThan"
          countNumber = 10
        }
        action = { type = "expire" }
      },
    ]
  })
}

# --- HTTPS certificate for the API -----------------------------------------

resource "aws_acm_certificate" "api" {
  domain_name       = local.api_domain
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}

# Only when the domain is in Route 53. Otherwise you add the records from
# the output certificate_validation_records at your registrar.
resource "aws_route53_record" "certificate_validation" {
  for_each = var.route53_zone_id == null ? {} : {
    for option in aws_acm_certificate.api.domain_validation_options :
    option.domain_name => option
  }

  zone_id         = var.route53_zone_id
  name            = each.value.resource_record_name
  type            = each.value.resource_record_type
  records         = [each.value.resource_record_value]
  ttl             = 300
  allow_overwrite = true
}

resource "aws_acm_certificate_validation" "api" {
  count = var.route53_zone_id == null ? 0 : 1

  certificate_arn         = aws_acm_certificate.api.arn
  validation_record_fqdns = [for record in aws_route53_record.certificate_validation : record.fqdn]
}

# The SMTP login of the email provider. Terraform creates the secret with
# no value: you put the JSON in once, so the login is never in Terraform.
# Keys: host, port, secure, username, password. The ExternalSecret maps
# them to SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USERNAME, SMTP_PASSWORD.
resource "aws_secretsmanager_secret" "smtp" {
  name                    = "${local.secret_path}/smtp"
  description             = "SMTP login for the team emails. Keys: host, port, secure, username, password. Set by hand."
  recovery_window_in_days = 7
}
