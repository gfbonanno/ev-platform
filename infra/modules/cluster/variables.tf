variable "name" {
  description = "Name of the EKS cluster, for example ev-platform-production."
  type        = string
}

variable "kubernetes_version" {
  description = "Kubernetes minor version. Pick one in EKS standard support: `aws eks describe-cluster-versions`."
  type        = string
  default     = "1.36"

  validation {
    condition     = can(regex("^1\\.[0-9]+$", var.kubernetes_version))
    error_message = "Use a minor version such as 1.36."
  }
}

variable "subnet_ids" {
  description = "Private subnets for the nodes and the control plane network interfaces."
  type        = list(string)
}

variable "endpoint_public_access_cidrs" {
  description = "IPv4 ranges that may reach the Kubernetes API from the internet. GitHub-hosted runners have no fixed range, so the default is open; the API still requires IAM authentication."
  type        = list(string)
  default     = ["0.0.0.0/0"]
}

variable "admin_principal_arns" {
  description = "IAM roles or users with full cluster admin rights. For IAM Identity Center, use the role ARN without its /aws-reserved/sso.amazonaws.com/ path."
  type        = list(string)

  validation {
    condition     = length(var.admin_principal_arns) > 0
    error_message = "Give at least one admin, or nobody can reach the cluster."
  }
}

variable "deploy_role_arn" {
  description = "IAM role of the deploy workflow. It joins the Kubernetes group deploy_kubernetes_group, and gets no other rights."
  type        = string
}

variable "deploy_kubernetes_group" {
  description = "Kubernetes group of the deploy role. envs/production/cluster binds it to a Role in the app namespace."
  type        = string
  default     = "ev-platform-deployers"
}

variable "log_retention_days" {
  description = "Days to keep the control plane logs."
  type        = number
  default     = 30
}
