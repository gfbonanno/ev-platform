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

variable "vpc_cidr_block" {
  description = "IPv4 range of the VPC."
  type        = string
  default     = "10.20.0.0/16"
}

variable "domain_name" {
  description = "Your domain, for example example.com. The API answers at api.<domain_name>."
  type        = string

  validation {
    condition     = can(regex("^([a-z0-9-]+\\.)+[a-z]{2,}$", var.domain_name))
    error_message = "Use a lowercase domain name such as example.com, without https:// or a path."
  }
}

variable "route53_zone_id" {
  description = "Route 53 hosted zone of domain_name, if the domain is in Route 53. Leave it null if the domain is at another registrar."
  type        = string
  default     = null
}

variable "kubernetes_version" {
  description = "Kubernetes minor version of the cluster."
  type        = string
  default     = "1.36"
}

variable "cluster_admin_principal_arns" {
  description = "IAM roles or users with full cluster admin rights, for example your own role."
  type        = list(string)
}

variable "cluster_endpoint_public_access_cidrs" {
  description = "IPv4 ranges that may reach the Kubernetes API from the internet."
  type        = list(string)
  default     = ["0.0.0.0/0"]
}
