variable "region" {
  description = "AWS region of every resource."
  type        = string
  default     = "eu-central-1"
}

variable "project" {
  description = "Prefix for resource names."
  type        = string
  default     = "ev-platform"
}

variable "github_repository" {
  description = "The GitHub repository, as owner/name, whose workflows may assume the roles."
  type        = string
  default     = "gfbonanno/ev-platform"

  validation {
    condition     = can(regex("^[A-Za-z0-9-]+/[A-Za-z0-9._-]+$", var.github_repository))
    error_message = "Use the owner/name form, for example gfbonanno/ev-platform."
  }
}

variable "github_deploy_environment" {
  description = "The GitHub environment of the deploy job. Only jobs in it may assume the deploy role."
  type        = string
  default     = "production"
}

variable "ecr_repository" {
  description = "Name of the ECR repository for the backend image. envs/production/aws creates it."
  type        = string
  default     = "ev-platform/backend"
}

variable "cluster_name" {
  description = "Name of the EKS cluster. envs/production/aws creates it."
  type        = string
  default     = "ev-platform-production"
}
