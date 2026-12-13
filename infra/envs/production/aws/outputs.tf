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

output "cluster_name" {
  description = "Name of the EKS cluster. Run: aws eks update-kubeconfig --name <cluster_name>."
  value       = module.cluster.name
}

output "ecr_repository_url" {
  description = "Repository for the backend image."
  value       = aws_ecr_repository.backend.repository_url
}

output "api_domain" {
  description = "Host name of the API."
  value       = local.api_domain
}

output "api_certificate_arn" {
  description = "ACM certificate for the API. The Ingress uses it."
  value       = aws_acm_certificate.api.arn
}

output "certificate_validation_records" {
  description = "DNS records that prove you own the domain. If the domain is not in Route 53, add them at your registrar."
  value = [
    for option in aws_acm_certificate.api.domain_validation_options : {
      name  = option.resource_record_name
      type  = option.resource_record_type
      value = option.resource_record_value
    }
  ]
}
