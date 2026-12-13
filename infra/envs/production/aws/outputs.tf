output "vpc_id" {
  description = "ID of the VPC."
  value       = module.network.vpc_id
}

output "database_address" {
  description = "Host name of the database."
  value       = module.database.address
}

output "database_secret_name" {
  description = "Secret with the database connection details."
  value       = module.database.secret_name
}

output "smtp_secret_name" {
  description = "Secret for the SMTP login. Put the JSON in it once: see README.md."
  value       = aws_secretsmanager_secret.smtp.name
}
