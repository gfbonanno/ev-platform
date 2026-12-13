# What runs inside the cluster for the platform:
# - External Secrets Operator (ESO), which copies the AWS Secrets Manager
#   secrets into Kubernetes Secrets, so the pods get them as env vars;
# - the ClusterSecretStore and the ALB IngressClass (charts/platform);
# - the app namespace, and the deploy role's rights inside it.

locals {
  cluster_name = "${var.project}-${var.environment}"
  secret_path  = "${var.project}/${var.environment}"

  external_secrets_namespace       = "external-secrets"
  external_secrets_service_account = "external-secrets"
}

# --- What ESO may read in AWS ----------------------------------------------

data "aws_secretsmanager_secret" "app" {
  for_each = toset(["database", "smtp"])

  name = "${local.secret_path}/${each.key}"
}

resource "aws_iam_role" "external_secrets" {
  name = "${local.cluster_name}-external-secrets"

  # EKS Pod Identity hands these credentials to the ESO pods only.
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "pods.eks.amazonaws.com" }
      Action    = ["sts:AssumeRole", "sts:TagSession"]
    }]
  })
}

resource "aws_iam_role_policy" "external_secrets" {
  name = "read-app-secrets"
  role = aws_iam_role.external_secrets.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Sid      = "ReadAppSecrets"
      Effect   = "Allow"
      Action   = ["secretsmanager:GetSecretValue", "secretsmanager:DescribeSecret"]
      Resource = sort([for secret in data.aws_secretsmanager_secret.app : secret.arn])
    }]
  })
}

resource "aws_eks_pod_identity_association" "external_secrets" {
  cluster_name    = local.cluster_name
  namespace       = local.external_secrets_namespace
  service_account = local.external_secrets_service_account
  role_arn        = aws_iam_role.external_secrets.arn
}

# --- External Secrets Operator ---------------------------------------------

resource "helm_release" "external_secrets" {
  name             = "external-secrets"
  repository       = "https://charts.external-secrets.io"
  chart            = "external-secrets"
  version          = var.external_secrets_chart_version
  namespace        = local.external_secrets_namespace
  create_namespace = true
  atomic           = true
  timeout          = 600

  values = [yamlencode({
    installCRDs = true
    serviceAccount = {
      name = local.external_secrets_service_account
    }
  })]

  # The pods must start with their AWS credentials in place.
  depends_on = [aws_eks_pod_identity_association.external_secrets, aws_iam_role_policy.external_secrets]
}

# The ClusterSecretStore and the IngressClass use custom resources. A small
# local chart installs them after ESO, because Terraform cannot plan
# custom resources whose definitions do not exist yet.
resource "helm_release" "platform" {
  name      = "platform"
  chart     = "${path.module}/charts/platform"
  namespace = local.external_secrets_namespace
  atomic    = true

  values = [yamlencode({
    region = var.region
  })]

  depends_on = [helm_release.external_secrets]
}

# --- App namespace and deploy rights ---------------------------------------

resource "kubernetes_namespace_v1" "app" {
  metadata {
    name = var.app_namespace

    labels = {
      # Pods in this namespace must follow the restricted Pod Security
      # Standard: non-root, no privilege escalation, and so on.
      "pod-security.kubernetes.io/enforce" = "restricted"
      "pod-security.kubernetes.io/warn"    = "restricted"
    }
  }
}

# What the deploy workflow may do, and only in the app namespace. It may
# not read Secrets: ESO writes them, and the pods read them.
resource "kubernetes_role_v1" "deployer" {
  metadata {
    name      = "deployer"
    namespace = kubernetes_namespace_v1.app.metadata[0].name
  }

  rule {
    api_groups = ["apps"]
    resources  = ["deployments"]
    verbs      = ["get", "list", "watch", "create", "update", "patch"]
  }

  rule {
    api_groups = ["apps"]
    resources  = ["replicasets"]
    verbs      = ["get", "list", "watch"]
  }

  rule {
    api_groups = ["batch"]
    resources  = ["jobs"]
    verbs      = ["get", "list", "watch", "create", "delete"]
  }

  rule {
    api_groups = [""]
    resources  = ["configmaps", "services", "serviceaccounts"]
    verbs      = ["get", "list", "watch", "create", "update", "patch"]
  }

  rule {
    api_groups = [""]
    resources  = ["pods", "pods/log", "events"]
    verbs      = ["get", "list", "watch"]
  }

  rule {
    api_groups = ["networking.k8s.io"]
    resources  = ["ingresses"]
    verbs      = ["get", "list", "watch", "create", "update", "patch"]
  }

  rule {
    api_groups = ["external-secrets.io"]
    resources  = ["externalsecrets"]
    verbs      = ["get", "list", "watch", "create", "update", "patch"]
  }
}

resource "kubernetes_role_binding_v1" "deployer" {
  metadata {
    name      = "deployer"
    namespace = kubernetes_namespace_v1.app.metadata[0].name
  }

  role_ref {
    api_group = "rbac.authorization.k8s.io"
    kind      = "Role"
    name      = kubernetes_role_v1.deployer.metadata[0].name
  }

  subject {
    api_group = "rbac.authorization.k8s.io"
    kind      = "Group"
    name      = var.deploy_kubernetes_group
  }
}
