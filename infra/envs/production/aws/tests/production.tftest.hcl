# Runs against a mocked AWS provider: no AWS account, no network calls.

mock_provider "aws" {
  mock_data "aws_availability_zones" {
    defaults = {
      names = ["eu-central-1a", "eu-central-1b", "eu-central-1c"]
    }
  }
}

run "database_sits_in_the_database_tier" {
  command = apply

  assert {
    condition     = module.database.secret_name == "ev-platform/production/database"
    error_message = "Given production, when the database secret is named, should use the ev-platform/production path."
  }

  assert {
    condition     = length(module.network.database_subnet_ids) == 2
    error_message = "Given three zones in the region, when the network is built, should use two of them."
  }
}

run "smtp_secret_has_a_fixed_name" {
  command = apply

  assert {
    condition     = aws_secretsmanager_secret.smtp.name == "ev-platform/production/smtp"
    error_message = "Given production, when the SMTP secret is named, should use the ev-platform/production path."
  }
}
