# Runs against a mocked AWS provider: no AWS account, no network calls.

mock_provider "aws" {
  mock_resource "aws_iam_role" {
    defaults = {
      arn = "arn:aws:iam::123456789012:role/mocked"
    }
  }

  mock_resource "aws_eks_cluster" {
    defaults = {
      certificate_authority = [{ data = "bW9ja2VkLWNh" }]
    }
  }
}

variables {
  name                 = "ev-test"
  subnet_ids           = ["subnet-private-a", "subnet-private-b"]
  admin_principal_arns = ["arn:aws:iam::123456789012:role/admin"]
  deploy_role_arn      = "arn:aws:iam::123456789012:role/ev-platform-github-deploy"
}

run "auto_mode" {
  command = apply

  assert {
    condition = (
      aws_eks_cluster.this.compute_config[0].enabled
      && toset(aws_eks_cluster.this.compute_config[0].node_pools) == toset(["general-purpose", "system"])
      && aws_eks_cluster.this.compute_config[0].node_role_arn == aws_iam_role.node.arn
    )
    error_message = "Given the cluster, when it is created, should run Auto Mode with the general-purpose and system node pools."
  }

  assert {
    condition = (
      aws_eks_cluster.this.kubernetes_network_config[0].elastic_load_balancing[0].enabled
      && aws_eks_cluster.this.storage_config[0].block_storage[0].enabled
      && !aws_eks_cluster.this.bootstrap_self_managed_addons
    )
    error_message = "Given Auto Mode, when the cluster is created, should let AWS run load balancing and block storage."
  }

  assert {
    condition     = aws_eks_cluster.this.upgrade_policy[0].support_type == "STANDARD"
    error_message = "Given the cluster version, when it leaves standard support, should not move to paid extended support."
  }

  assert {
    condition     = toset(keys(aws_iam_role_policy_attachment.cluster)) == toset(["AmazonEKSClusterPolicy", "AmazonEKSComputePolicy", "AmazonEKSBlockStoragePolicy", "AmazonEKSLoadBalancingPolicy", "AmazonEKSNetworkingPolicy"])
    error_message = "Given Auto Mode, when the cluster role is built, should have the five policies that Auto Mode needs."
  }
}

run "access" {
  command = apply

  assert {
    condition = (
      aws_eks_cluster.this.access_config[0].authentication_mode == "API"
      && !aws_eks_cluster.this.access_config[0].bootstrap_cluster_creator_admin_permissions
    )
    error_message = "Given the cluster, when someone authenticates, should use access entries only, with no hidden admin for its creator."
  }

  assert {
    condition = (
      aws_eks_access_policy_association.admin["arn:aws:iam::123456789012:role/admin"].policy_arn == "arn:aws:eks::aws:cluster-access-policy/AmazonEKSClusterAdminPolicy"
      && aws_eks_access_policy_association.admin["arn:aws:iam::123456789012:role/admin"].access_scope[0].type == "cluster"
    )
    error_message = "Given an admin principal, when access is granted, should get cluster admin rights."
  }

  assert {
    condition     = aws_eks_access_entry.deploy.kubernetes_groups == toset(["ev-platform-deployers"])
    error_message = "Given the deploy role, when access is granted, should join only the deployers group."
  }

  assert {
    condition     = length(aws_eks_access_policy_association.admin) == 1
    error_message = "Given one admin, when access policies are attached, should attach exactly one, and none to the deploy role."
  }

  assert {
    condition     = aws_eks_cluster.this.vpc_config[0].endpoint_private_access
    error_message = "Given the nodes, when they reach the Kubernetes API, should use the private endpoint."
  }
}

run "rejects_no_admins" {
  command = plan

  variables {
    admin_principal_arns = []
  }

  expect_failures = [var.admin_principal_arns]
}
