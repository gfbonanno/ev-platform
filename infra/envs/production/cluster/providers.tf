provider "aws" {
  region = var.region

  default_tags {
    tags = {
      Project     = var.project
      Environment = var.environment
      Stack       = "cluster"
      ManagedBy   = "terraform"
    }
  }
}

# The cluster exists already: envs/production/aws creates it.
data "aws_eks_cluster" "this" {
  name = local.cluster_name
}

# Each connection asks the AWS CLI for a short-lived token, so no token is
# stored in the state or the plan, and a long apply renews it.
locals {
  kubernetes_connection = {
    host                   = data.aws_eks_cluster.this.endpoint
    cluster_ca_certificate = base64decode(data.aws_eks_cluster.this.certificate_authority[0].data)
    exec = {
      api_version = "client.authentication.k8s.io/v1beta1"
      command     = "aws"
      args        = ["eks", "get-token", "--cluster-name", local.cluster_name, "--region", var.region]
    }
  }
}

provider "kubernetes" {
  host                   = local.kubernetes_connection.host
  cluster_ca_certificate = local.kubernetes_connection.cluster_ca_certificate

  exec {
    api_version = local.kubernetes_connection.exec.api_version
    command     = local.kubernetes_connection.exec.command
    args        = local.kubernetes_connection.exec.args
  }
}

provider "helm" {
  kubernetes = local.kubernetes_connection
}
