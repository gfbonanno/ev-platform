# Runs against a mocked AWS provider: no AWS account, no network calls.
# The random provider is real: it runs locally.

mock_provider "aws" {
  mock_resource "aws_db_instance" {
    defaults = {
      address = "ev-test.abc123.eu-central-1.rds.amazonaws.com"
      port    = 3306
    }
  }
}

variables {
  name        = "ev-test"
  vpc_id      = "vpc-0123456789abcdef0"
  subnet_ids  = ["subnet-database-a", "subnet-database-b"]
  secret_name = "ev-platform/test/database"
  allowed_security_group_ids = {
    nodes = "sg-nodes"
  }
}

run "database_is_private_and_durable" {
  command = apply

  assert {
    condition     = !aws_db_instance.this.publicly_accessible
    error_message = "Given the database, when it is created, should not be reachable from the internet."
  }

  assert {
    condition     = toset(aws_db_subnet_group.this.subnet_ids) == toset(["subnet-database-a", "subnet-database-b"])
    error_message = "Given the database subnets, when the subnet group is built, should use only them."
  }

  assert {
    condition = (
      aws_db_instance.this.storage_encrypted
      && aws_db_instance.this.deletion_protection
      && !aws_db_instance.this.skip_final_snapshot
      && aws_db_instance.this.backup_retention_period == 7
    )
    error_message = "Given the database, when it is created, should be encrypted, protected from deletion, and backed up for 7 days."
  }

  assert {
    condition     = one([for parameter in aws_db_parameter_group.this.parameter : parameter.value if parameter.name == "require_secure_transport"]) == "1"
    error_message = "Given the database, when a client connects without TLS, should refuse it."
  }
}

run "only_allowed_groups_reach_mysql" {
  command = apply

  assert {
    condition     = keys(aws_vpc_security_group_ingress_rule.mysql) == ["nodes"]
    error_message = "Given one allowed group, when the rules are built, should create exactly one ingress rule."
  }

  assert {
    condition = (
      aws_vpc_security_group_ingress_rule.mysql["nodes"].referenced_security_group_id == "sg-nodes"
      && aws_vpc_security_group_ingress_rule.mysql["nodes"].from_port == 3306
      && aws_vpc_security_group_ingress_rule.mysql["nodes"].to_port == 3306
      && aws_vpc_security_group_ingress_rule.mysql["nodes"].ip_protocol == "tcp"
    )
    error_message = "Given the nodes group, when it connects, should reach only TCP port 3306."
  }

  assert {
    condition     = alltrue([for rule in aws_vpc_security_group_ingress_rule.mysql : rule.cidr_ipv4 == null])
    error_message = "Given the ingress rules, when they are built, should allow security groups only, never an IP range."
  }
}

run "no_allowed_groups_means_no_access" {
  command = apply

  variables {
    allowed_security_group_ids = {}
  }

  assert {
    condition     = length(aws_vpc_security_group_ingress_rule.mysql) == 0
    error_message = "Given no allowed groups, when the rules are built, should let nothing connect."
  }
}

run "password_never_in_state" {
  command = apply

  assert {
    condition     = aws_db_instance.this.password == null && aws_db_instance.this.password_wo == null
    error_message = "Given the master password, when the database is stored in the state, should not be in it."
  }

  assert {
    condition     = aws_secretsmanager_secret_version.this.secret_string == null && aws_secretsmanager_secret_version.this.secret_string_wo == null
    error_message = "Given the secret value, when it is stored in the state, should not be in it."
  }

  assert {
    condition     = aws_secretsmanager_secret_version.this.secret_string_wo_version == aws_db_instance.this.password_wo_version
    error_message = "Given a password version, when it changes, should rewrite RDS and the secret together."
  }
}

run "rejects_a_single_subnet" {
  command = plan

  variables {
    subnet_ids = ["subnet-database-a"]
  }

  expect_failures = [var.subnet_ids]
}
