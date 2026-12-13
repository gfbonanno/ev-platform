# Infrastructure

Terraform code for the AWS production environment of the EV platform. The backend runs on Amazon EKS (Kubernetes). Secrets stay in AWS Secrets Manager, and External Secrets Operator injects them into the pods as environment variables.

## Layout

| Folder | What it owns | State key |
| --- | --- | --- |
| `bootstrap/` | The S3 bucket for the Terraform state. The GitHub OIDC provider and the `plan` and `deploy` roles for GitHub Actions. | `bootstrap/terraform.tfstate` |
| `modules/network` | A VPC in two zones with public, private, and database subnets, and one NAT gateway. | None |
| `modules/database` | RDS MySQL 8.4 with TLS required, and the secret with its connection details. | None |
| `modules/cluster` | EKS in Auto Mode, its IAM roles and logs, and the access entries for admins and the deploy role. | None |
| `envs/production/aws/` | The AWS resources of production. | `production/aws/terraform.tfstate` |
| `envs/production/cluster/` | What runs inside the cluster for the platform: External Secrets Operator with its Pod Identity, the `aws-secrets-manager` ClusterSecretStore, the `alb` IngressClass, the app namespace, and the deploy role's Role in it. | `production/cluster/terraform.tfstate` |

Modules have no provider or backend configuration: the stacks configure them.

## Rules

1. Every stack and module has a `versions.tf`. Terraform must be 1.14 or later, and the AWS provider must be 6.x.
2. Every stack and module has tests in `tests/*.tftest.hcl`. The tests use `mock_provider`, so they need no AWS account and make no network calls. Each test checks one rule, and its error message follows `Given <state>, when <action>, should <outcome>`.
3. No secret value is ever in the code, in a `.tfvars` file in git, or in the state. Generated passwords use ephemeral resources and write-only arguments (`password_wo`, `secret_string_wo`).
4. Real values for variables go in a `terraform.tfvars` file, which git ignores. Each stack has a `terraform.tfvars.example`.
5. Infrastructure CI (`.github/workflows/infra-ci.yml`) runs `terraform fmt -check`, `validate`, and `test` on every pull request that touches `infra/`.
6. Only a person applies changes, from their own AWS session. CI never runs `terraform apply`.

## Check the code locally

You need Docker. The commands use the official Terraform image, so you do not need to install Terraform.

```bash
cd infra
docker run --rm -v "$PWD":/w -w /w hashicorp/terraform:1.14 fmt -recursive
docker run --rm -v "$PWD":/w -w /w/bootstrap hashicorp/terraform:1.14 init -backend=false
docker run --rm -v "$PWD":/w -w /w/bootstrap hashicorp/terraform:1.14 test
```

## Apply the bootstrap stack (once)

You need Terraform 1.14 or later, the AWS CLI, and an AWS session with administrator rights (`aws sso login` or `aws configure`).

The state bucket does not exist before the first apply. So the first apply keeps the state on your disk, and then you move it into the bucket.

1. Go to the stack and write a local backend override. Git ignores this file.

   ```bash
   cd infra/bootstrap
   printf 'terraform {\n  backend "local" {}\n}\n' > backend_override.tf
   ```

2. Create the resources, then read the bucket name.

   ```bash
   terraform init
   terraform apply
   BUCKET=$(terraform output -raw state_bucket)
   ```

3. Delete the override, and move the state into the bucket. When Terraform asks to copy the state, answer `yes`.

   ```bash
   rm backend_override.tf
   terraform init -migrate-state -backend-config="bucket=$BUCKET"
   rm -f terraform.tfstate terraform.tfstate.backup
   ```

4. In the GitHub repository, open Secrets and variables, then Actions, then Variables. Add these repository variables:
   - `AWS_PLAN_ROLE_ARN`: the output `plan_role_arn`.
   - `AWS_DEPLOY_ROLE_ARN`: the output `deploy_role_arn`.
   - `TF_STATE_BUCKET`: the bucket name.

5. In the GitHub repository, open Environments, and create the environment `production`. Only jobs in this environment can assume the deploy role. If every deploy must wait for your approval, add yourself as a required reviewer.

Later runs of this stack need only `terraform init -backend-config="bucket=$BUCKET"`.

## Apply the production AWS stack

You need the bootstrap stack first. The apply creates billable resources: about $170 to $190 per month in total, of which the EKS control plane is about $73.

1. Copy the example variables and fill in your domain and your own IAM role ARN. Git ignores `terraform.tfvars`.

   ```bash
   cd infra/envs/production/aws
   cp terraform.tfvars.example terraform.tfvars
   ```

2. Create the resources. The cluster takes about 15 minutes.

   ```bash
   terraform init -backend-config="bucket=$BUCKET"
   terraform apply
   ```

3. If your domain is not in Route 53, add the records from `terraform output certificate_validation_records` at your registrar. AWS then issues the certificate, usually within 30 minutes.

4. Put the SMTP login of your email provider into the SMTP secret. Write the JSON in a file outside the repository, then load it:

   ```bash
   aws secretsmanager put-secret-value \
     --secret-id "$(terraform output -raw smtp_secret_name)" \
     --secret-string file://$HOME/smtp-secret.json
   rm $HOME/smtp-secret.json
   ```

   The file holds `{"host": "...", "port": "587", "secure": "false", "username": "...", "password": "..."}`.

5. Connect `kubectl` to the cluster:

   ```bash
   aws eks update-kubeconfig --name "$(terraform output -raw cluster_name)"
   ```

## Apply the production cluster stack

You need the production AWS stack first, and the AWS CLI: the Kubernetes and Helm providers get their token from `aws eks get-token`.

```bash
cd infra/envs/production/cluster
terraform init -backend-config="bucket=$BUCKET"
terraform apply
```

Then make sure that External Secrets Operator runs and that the store is ready:

```bash
kubectl get pods -n external-secrets
kubectl get clustersecretstore aws-secrets-manager
```

The store must show `Valid` and `ReadWrite` or `ReadOnly` in its capabilities column.

