output "address" {
  description = "Host name of the database."
  value       = aws_db_instance.this.address
}

output "port" {
  description = "MySQL port."
  value       = aws_db_instance.this.port
}

output "security_group_id" {
  description = "Security group of the database."
  value       = aws_security_group.this.id
}

output "secret_arn" {
  description = "ARN of the secret with the connection details."
  value       = aws_secretsmanager_secret.this.arn
}

output "secret_name" {
  description = "Name of the secret with the connection details."
  value       = aws_secretsmanager_secret.this.name
}

output "allowed_security_group_ids" {
  description = "Security groups that may connect to MySQL, by name."
  value       = { for name, rule in aws_vpc_security_group_ingress_rule.mysql : name => rule.referenced_security_group_id }
}
