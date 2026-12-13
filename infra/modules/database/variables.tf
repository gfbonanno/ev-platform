variable "name" {
  description = "Prefix for resource names, for example ev-platform-production."
  type        = string
}

variable "vpc_id" {
  description = "VPC of the database."
  type        = string
}

variable "subnet_ids" {
  description = "Database subnets, in at least two Availability Zones. They must have no route to the internet."
  type        = list(string)

  validation {
    condition     = length(var.subnet_ids) >= 2
    error_message = "RDS needs subnets in at least two Availability Zones."
  }
}

variable "allowed_security_group_ids" {
  description = "Security groups that may connect to MySQL, by a fixed name, for example { nodes = \"sg-123\" }. Nothing else can connect."
  type        = map(string)
  default     = {}
}

variable "database_name" {
  description = "Name of the schema that the app uses."
  type        = string
  default     = "ev_platform"
}

variable "master_username" {
  description = "Name of the RDS master user."
  type        = string
  default     = "ev_admin"
}

variable "instance_class" {
  description = "RDS instance size."
  type        = string
  default     = "db.t4g.micro"
}

variable "allocated_storage_gb" {
  description = "Storage at creation, in GB. RDS grows it up to max_allocated_storage_gb when needed."
  type        = number
  default     = 20
}

variable "max_allocated_storage_gb" {
  description = "Upper limit for storage autoscaling, in GB."
  type        = number
  default     = 50
}

variable "backup_retention_days" {
  description = "Days of automated backups."
  type        = number
  default     = 7
}

variable "secret_name" {
  description = "Name of the Secrets Manager secret that receives the connection details, for example ev-platform/production/database."
  type        = string
}

variable "password_version" {
  description = "Increase it by one to generate a new master password, and write it to RDS and to the secret."
  type        = number
  default     = 1
}
