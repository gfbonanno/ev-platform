# RDS MySQL for the backend, and the Secrets Manager secret with its
# connection details. External Secrets Operator copies the secret into the
# cluster, where the pods receive it as DATABASE_* environment variables.
#
# The master password comes from an ephemeral resource and goes to RDS and
# to the secret through write-only arguments, so it is never in the state.

ephemeral "random_password" "master" {
  length = 32
  # RDS refuses /, @, " and spaces in the password.
  override_special = "!#%^*()-_=+[]{}:?"
}

resource "aws_db_subnet_group" "this" {
  name       = var.name
  subnet_ids = var.subnet_ids

  tags = { Name = var.name }
}

resource "aws_security_group" "this" {
  name        = "${var.name}-database"
  description = "MySQL for ${var.name}. Only the allowed security groups may connect."
  vpc_id      = var.vpc_id

  # No egress rules: the database starts no connections.
  tags = { Name = "${var.name}-database" }
}

resource "aws_vpc_security_group_ingress_rule" "mysql" {
  for_each = var.allowed_security_group_ids

  security_group_id            = aws_security_group.this.id
  description                  = "MySQL from ${each.key}"
  referenced_security_group_id = each.value
  ip_protocol                  = "tcp"
  from_port                    = 3306
  to_port                      = 3306
}

# Connections must use TLS. The app sets DATABASE_TLS=true and trusts the
# RDS certificate authority.
resource "aws_db_parameter_group" "this" {
  name   = var.name
  family = "mysql8.4"

  parameter {
    name  = "require_secure_transport"
    value = "1"
  }
}

resource "aws_db_instance" "this" {
  identifier     = var.name
  engine         = "mysql"
  engine_version = "8.4"
  instance_class = var.instance_class

  db_name             = var.database_name
  username            = var.master_username
  password_wo         = ephemeral.random_password.master.result
  password_wo_version = var.password_version

  db_subnet_group_name   = aws_db_subnet_group.this.name
  vpc_security_group_ids = [aws_security_group.this.id]
  parameter_group_name   = aws_db_parameter_group.this.name
  publicly_accessible    = false
  multi_az               = false
  ca_cert_identifier     = "rds-ca-rsa2048-g1"

  storage_type          = "gp3"
  allocated_storage     = var.allocated_storage_gb
  max_allocated_storage = var.max_allocated_storage_gb
  storage_encrypted     = true

  backup_retention_period         = var.backup_retention_days
  copy_tags_to_snapshot           = true
  deletion_protection             = true
  skip_final_snapshot             = false
  final_snapshot_identifier       = "${var.name}-final"
  auto_minor_version_upgrade      = true
  enabled_cloudwatch_logs_exports = ["error"]
}

resource "aws_secretsmanager_secret" "this" {
  name                    = var.secret_name
  description             = "MySQL connection details for ${var.name}. Keys: host, port, username, password, dbname."
  recovery_window_in_days = 7
}

# The keys follow the JSON format of RDS secrets. The ExternalSecret maps
# them to DATABASE_HOST, DATABASE_PORT, DATABASE_USERNAME,
# DATABASE_PASSWORD and DATABASE_NAME.
resource "aws_secretsmanager_secret_version" "this" {
  secret_id = aws_secretsmanager_secret.this.id
  secret_string_wo = jsonencode({
    host     = aws_db_instance.this.address
    port     = aws_db_instance.this.port
    username = var.master_username
    password = ephemeral.random_password.master.result
    dbname   = var.database_name
  })
  # Written again only when the password version changes. If the database
  # host changes, increase password_version too.
  secret_string_wo_version = var.password_version
}
