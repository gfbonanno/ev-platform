# Runs against mocked AWS, Helm and Kubernetes providers: no AWS account,
# no cluster, no network calls.

mock_provider "aws" {
  mock_data "aws_eks_cluster" {
    defaults = {
      endpoint              = "https://mocked.eks.amazonaws.com"
      certificate_authority = [{ data = "bW9ja2VkLWNh" }]
    }
  }

  mock_resource "aws_iam_role" {
    defaults = {
      arn = "arn:aws:iam::123456789012:role/ev-platform-production-external-secrets"
    }
  }
}

mock_provider "helm" {}

mock_provider "kubernetes" {}

override_data {
  target = data.aws_secretsmanager_secret.app["database"]
  values = {
    arn = "arn:aws:secretsmanager:eu-central-1:123456789012:secret:ev-platform/production/database-AbCdEf"
  }
}

override_data {
  target = data.aws_secretsmanager_secret.app["smtp"]
  values = {
    arn = "arn:aws:secretsmanager:eu-central-1:123456789012:secret:ev-platform/production/smtp-GhIjKl"
  }
}

run "external_secrets_reads_only_the_app_secrets" {
  command = apply

  assert {
    condition = (
      jsondecode(aws_iam_role_policy.external_secrets.policy).Statement[0].Resource == [
        "arn:aws:secretsmanager:eu-central-1:123456789012:secret:ev-platform/production/database-AbCdEf",
        "arn:aws:secretsmanager:eu-central-1:123456789012:secret:ev-platform/production/smtp-GhIjKl",
      ]
    )
    error_message = "Given ESO, when it reads AWS Secrets Manager, should reach only the database and SMTP secrets."
  }

  assert {
    condition     = toset(jsondecode(aws_iam_role_policy.external_secrets.policy).Statement[0].Action) == toset(["secretsmanager:GetSecretValue", "secretsmanager:DescribeSecret"])
    error_message = "Given ESO, when it uses AWS Secrets Manager, should only read and never write."
  }

  assert {
    condition     = jsondecode(aws_iam_role.external_secrets.assume_role_policy).Statement[0].Principal.Service == "pods.eks.amazonaws.com"
    error_message = "Given the ESO role, when credentials are handed out, should trust only EKS Pod Identity."
  }

  assert {
    condition = (
      aws_eks_pod_identity_association.external_secrets.namespace == "external-secrets"
      && aws_eks_pod_identity_association.external_secrets.service_account == helm_release.external_secrets.name
    )
    error_message = "Given the ESO pods, when they start, should get the role through their service account."
  }
}

run "external_secrets_chart" {
  command = apply

  assert {
    condition     = helm_release.external_secrets.version == "2.14.0" && helm_release.external_secrets.atomic
    error_message = "Given the ESO chart, when it installs, should use a pinned version and roll back on failure."
  }

  assert {
    condition     = yamldecode(helm_release.external_secrets.values[0]).installCRDs
    error_message = "Given the ESO chart, when it installs, should install the ExternalSecret definitions."
  }

  assert {
    condition     = yamldecode(helm_release.platform.values[0]).region == "eu-central-1"
    error_message = "Given the ClusterSecretStore, when it reads secrets, should use the region of the secrets."
  }
}

run "app_namespace_and_deploy_rights" {
  command = apply

  assert {
    condition     = kubernetes_namespace_v1.app.metadata[0].labels["pod-security.kubernetes.io/enforce"] == "restricted"
    error_message = "Given the app namespace, when a pod is admitted, should enforce the restricted Pod Security Standard."
  }

  assert {
    condition = (
      kubernetes_role_binding_v1.deployer.subject[0].kind == "Group"
      && kubernetes_role_binding_v1.deployer.subject[0].name == "ev-platform-deployers"
      && kubernetes_role_binding_v1.deployer.metadata[0].namespace == "ev-platform"
    )
    error_message = "Given the deployers group, when its rights are bound, should get them in the app namespace only."
  }

  assert {
    condition = alltrue([
      for rule in kubernetes_role_v1.deployer.rule :
      !contains(rule.resources, "secrets")
    ])
    error_message = "Given the deploy role, when it acts in the namespace, should never read Kubernetes Secrets."
  }

  assert {
    condition = alltrue([
      for rule in kubernetes_role_v1.deployer.rule :
      !contains(rule.verbs, "*") && !contains(rule.resources, "*")
    ])
    error_message = "Given the deploy role, when its rules are written, should name every verb and resource."
  }
}
