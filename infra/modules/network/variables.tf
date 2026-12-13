variable "name" {
  description = "Prefix for resource names, for example ev-platform-production."
  type        = string
}

variable "cidr_block" {
  description = "IPv4 range of the VPC. It must be a /16, so that every tier gets /20 subnets."
  type        = string
  default     = "10.20.0.0/16"

  validation {
    condition     = can(cidrhost(var.cidr_block, 0)) && endswith(var.cidr_block, "/16")
    error_message = "Use a /16 IPv4 range, for example 10.20.0.0/16."
  }
}

variable "availability_zones" {
  description = "Exactly two Availability Zones. EKS and RDS need subnets in at least two."
  type        = list(string)

  validation {
    condition     = length(var.availability_zones) == 2
    error_message = "Give exactly two Availability Zones."
  }
}

variable "cluster_name" {
  description = "EKS cluster that uses the subnets. The load balancer controller finds subnets by its tags."
  type        = string
}
