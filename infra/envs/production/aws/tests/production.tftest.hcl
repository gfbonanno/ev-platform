# Runs against a mocked AWS provider: no AWS account, no network calls.

mock_provider "aws" {
  mock_data "aws_availability_zones" {
    defaults = {
      names = ["eu-central-1a", "eu-central-1b", "eu-central-1c"]
    }
  }

  mock_data "aws_iam_role" {
    defaults = {
      arn = "arn:aws:iam::123456789012:role/ev-platform-github-deploy"
    }
  }

  mock_resource "aws_iam_role" {
    defaults = {
      arn = "arn:aws:iam::123456789012:role/mocked"
    }
  }

  mock_resource "aws_eks_cluster" {
    defaults = {
      certificate_authority = [{ data = "bW9ja2VkLWNh" }]
      vpc_config = {
        cluster_security_group_id = "sg-cluster"
      }
    }
  }

  mock_resource "aws_acm_certificate" {
    defaults = {
      arn = "arn:aws:acm:eu-central-1:123456789012:certificate/mocked"
      domain_validation_options = [{
        domain_name           = "api.example.com"
        resource_record_name  = "_abc.api.example.com."
        resource_record_type  = "CNAME"
        resource_record_value = "_xyz.acm-validations.aws."
      }]
    }
  }
}

variables {
  domain_name                  = "example.com"
  cluster_admin_principal_arns = ["arn:aws:iam::123456789012:role/admin"]
}

run "secret_names" {
  command = apply

  assert {
    condition     = module.database.secret_name == "ev-platform/production/database"
    error_message = "Given production, when the database secret is named, should use the ev-platform/production path."
  }

  assert {
    condition     = aws_secretsmanager_secret.smtp.name == "ev-platform/production/smtp"
    error_message = "Given production, when the SMTP secret is named, should use the ev-platform/production path."
  }
}

run "only_the_nodes_reach_mysql" {
  command = apply

  assert {
    condition     = module.database.allowed_security_group_ids == { nodes = "sg-cluster" }
    error_message = "Given the cluster, when the database rules are built, should allow only the cluster security group, which the Auto Mode nodes use."
  }
}

run "backend_image_repository" {
  command = apply

  assert {
    condition = (
      aws_ecr_repository.backend.name == "ev-platform/backend"
      && aws_ecr_repository.backend.image_tag_mutability == "IMMUTABLE"
      && aws_ecr_repository.backend.image_scanning_configuration[0].scan_on_push
    )
    error_message = "Given the backend repository, when an image is pushed, should scan it and never overwrite a tag."
  }

  assert {
    condition     = jsondecode(aws_ecr_lifecycle_policy.backend.policy).rules[1].selection.countNumber == 10
    error_message = "Given many images, when the lifecycle runs, should keep the last 10."
  }
}

run "certificate_at_a_registrar" {
  command = apply

  assert {
    condition     = aws_acm_certificate.api.domain_name == "api.example.com"
    error_message = "Given example.com, when the certificate is requested, should cover api.example.com."
  }

  assert {
    condition     = length(aws_route53_record.certificate_validation) == 0 && length(aws_acm_certificate_validation.api) == 0
    error_message = "Given no Route 53 zone, when the certificate is requested, should leave the DNS records to you."
  }

  assert {
    condition     = output.certificate_validation_records[0].type == "CNAME"
    error_message = "Given no Route 53 zone, when the plan ends, should print the validation record."
  }
}

run "certificate_in_route53" {
  command = apply

  variables {
    route53_zone_id = "Z0123456789"
  }

  assert {
    condition     = length(aws_route53_record.certificate_validation) == 1 && length(aws_acm_certificate_validation.api) == 1
    error_message = "Given a Route 53 zone, when the certificate is requested, should create and wait for the validation record."
  }
}

run "rejects_a_url_as_domain" {
  command = plan

  variables {
    domain_name = "https://example.com"
  }

  expect_failures = [var.domain_name]
}
