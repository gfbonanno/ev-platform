output "app_namespace" {
  description = "Namespace of the backend."
  value       = kubernetes_namespace_v1.app.metadata[0].name
}

output "cluster_secret_store" {
  description = "ClusterSecretStore that ExternalSecrets in any namespace use."
  value       = "aws-secrets-manager"
}

output "ingress_class" {
  description = "IngressClass for an internet-facing Application Load Balancer."
  value       = "alb"
}
