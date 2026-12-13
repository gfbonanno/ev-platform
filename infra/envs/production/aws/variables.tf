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
