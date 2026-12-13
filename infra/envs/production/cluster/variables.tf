variable "region" {
  description = "AWS region of every resource."
  type        = string
  default     = "eu-central-1"
}

variable "project" {
  description = "Project name, used in resource names."
  type        = string
  default     = "ev-platform"
}

variable "environment" {
  description = "Environment name, used in resource names."
  type        = string
  default     = "production"
}

variable "app_namespace" {
  description = "Namespace of the backend. The deploy role may change only this namespace."
  type        = string
  default     = "ev-platform"
}

variable "deploy_kubernetes_group" {
  description = "Kubernetes group of the deploy role, as set by modules/cluster."
  type        = string
  default     = "ev-platform-deployers"
}

variable "external_secrets_chart_version" {
  description = "Version of the External Secrets Operator Helm chart."
  type        = string
  default     = "2.14.0"
}
