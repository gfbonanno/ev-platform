# The AWS resources of production. What runs inside the cluster lives in
# envs/production/cluster.

data "aws_availability_zones" "available" {
  state = "available"
}

locals {
  name         = "${var.project}-${var.environment}"
  cluster_name = local.name
  secret_path  = "${var.project}/${var.environment}"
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

  # The cluster nodes get access when the cluster exists.
  allowed_security_group_ids = {}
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
