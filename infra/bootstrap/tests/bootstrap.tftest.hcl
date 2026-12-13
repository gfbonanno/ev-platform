# Runs against a mocked AWS provider: no AWS account, no network calls.

mock_provider "aws" {
  mock_data "aws_caller_identity" {
    defaults = {
      account_id = "123456789012"
    }
  }

  mock_resource "aws_iam_openid_connect_provider" {
    defaults = {
      arn = "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"
    }
  }
}

run "state_bucket" {
  command = apply

  assert {
    condition     = aws_s3_bucket.state.bucket == "ev-platform-terraform-state-123456789012"
    error_message = "Given the account id, when the bucket is named, should end with it."
  }

  assert {
    condition     = aws_s3_bucket_versioning.state.versioning_configuration[0].status == "Enabled"
    error_message = "Given the state bucket, when it is created, should keep earlier versions."
  }

  assert {
    condition = alltrue([
      aws_s3_bucket_public_access_block.state.block_public_acls,
      aws_s3_bucket_public_access_block.state.block_public_policy,
      aws_s3_bucket_public_access_block.state.ignore_public_acls,
      aws_s3_bucket_public_access_block.state.restrict_public_buckets,
    ])
    error_message = "Given the state bucket, when it is created, should block every kind of public access."
  }

  assert {
    condition     = jsondecode(aws_s3_bucket_policy.state.policy).Statement[0].Condition.Bool["aws:SecureTransport"] == "false"
    error_message = "Given the state bucket, when a request does not use TLS, should deny it."
  }
}

run "github_roles" {
  command = apply

  assert {
    condition = (
      jsondecode(aws_iam_role.plan.assume_role_policy).Statement[0].Condition.StringEquals["token.actions.githubusercontent.com:sub"]
      == ["repo:gfbonanno/ev-platform:pull_request"]
    )
    error_message = "Given the plan role, when GitHub assumes it, should allow only pull request jobs of this repository."
  }

  assert {
    condition = (
      jsondecode(aws_iam_role.deploy.assume_role_policy).Statement[0].Condition.StringEquals["token.actions.githubusercontent.com:sub"]
      == ["repo:gfbonanno/ev-platform:environment:production"]
    )
    error_message = "Given the deploy role, when GitHub assumes it, should allow only jobs in the production environment."
  }

  assert {
    condition = alltrue([
      for role in [aws_iam_role.plan, aws_iam_role.deploy] :
      jsondecode(role.assume_role_policy).Statement[0].Condition.StringEquals["token.actions.githubusercontent.com:aud"] == "sts.amazonaws.com"
    ])
    error_message = "Given a GitHub role, when a token is presented, should require the STS audience."
  }

  assert {
    condition = (
      jsondecode(aws_iam_role_policy.plan_state_lock.policy).Statement[0].Resource
      == "arn:aws:s3:::ev-platform-terraform-state-123456789012/*.tflock"
    )
    error_message = "Given the plan role, when it writes to the state bucket, should reach only the lock files."
  }
}

run "deploy_role_scope" {
  command = apply

  assert {
    condition = (
      [for statement in jsondecode(aws_iam_role_policy.deploy.policy).Statement : statement.Resource if statement.Sid == "PushBackendImage"][0]
      == "arn:aws:ecr:eu-central-1:123456789012:repository/ev-platform/backend"
    )
    error_message = "Given the deploy role, when it pushes an image, should reach only the backend repository."
  }

  assert {
    condition = (
      [for statement in jsondecode(aws_iam_role_policy.deploy.policy).Statement : statement.Resource if statement.Sid == "ReachCluster"][0]
      == "arn:aws:eks:eu-central-1:123456789012:cluster/ev-platform-production"
    )
    error_message = "Given the deploy role, when it reaches EKS, should reach only the production cluster."
  }
}

run "invalid_repository" {
  command = plan

  variables {
    github_repository = "not a repository"
  }

  expect_failures = [var.github_repository]
}
