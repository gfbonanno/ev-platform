# Deploy

The backend runs on the EKS cluster from `infra/`. The workflow `.github/workflows/backend-deploy.yml` deploys it on every merge to `main` that changes the backend, and you can also start it by hand.

## What a deploy does

1. Builds the arm64 image from `apps/backend/Dockerfile`, and pushes it to ECR with the commit as its tag.
2. Applies the configuration: the ConfigMap, the two ExternalSecrets, the Service, and the Ingress. Then it waits until External Secrets Operator copies the secrets from AWS Secrets Manager.
3. Runs the database migrations as the Job `backend-migrate`, with the new image. If the migrations fail, the deploy stops, and the running version stays.
4. Rolls out the Deployment. The new pod must answer `GET /` before the old pod stops.

The running version keeps serving requests while the migrations run. Write every migration so that the running version still works with the new schema: add columns and tables first, and remove old ones in a later deploy.

## Manifests

`deploy/k8s/backend/` is a Kustomize folder. The `app.kubernetes.io/component` label puts every resource in one of three groups: `config`, `migration`, or `server`. The workflow applies one group at a time.

The pods receive their configuration as environment variables from three sources:

| Source | Variables |
| --- | --- |
| ConfigMap `backend-config` (`backend.env`) | `PORT`, `NODE_ENV`, `DATABASE_TLS`, `CORS_ORIGINS`, `MAIL_FROM`, `CONTACT_TEAM_EMAIL` |
| Secret `backend-database`, from `ev-platform/production/database` | `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `DATABASE_NAME` |
| Secret `backend-smtp`, from `ev-platform/production/smtp` | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USERNAME`, `SMTP_PASSWORD` |

Backend CI renders the manifests and checks them with kubeconform against Kubernetes 1.36 and the External Secrets schemas.

## Before the first deploy

You need the three Terraform stacks from `infra/README.md`, applied in order, and the SMTP secret filled in.

In the GitHub repository, open Secrets and variables, then Actions, then Variables, and add these repository variables. The workflow is skipped until `AWS_DEPLOY_ROLE_ARN` exists.

| Variable | Value |
| --- | --- |
| `AWS_DEPLOY_ROLE_ARN` | Output `deploy_role_arn` of `infra/bootstrap`. |
| `API_DOMAIN` | Output `api_domain` of `infra/envs/production/aws`, for example `api.example.com`. |
| `API_CERTIFICATE_ARN` | Output `api_certificate_arn` of `infra/envs/production/aws`. |
| `CORS_ORIGINS` | The frontend origin, `https://gfbonanno.github.io`. Separate several origins with commas. |
| `MAIL_FROM` | The sender of the team emails, for example `EV Platform <no-reply@example.com>`. Your SMTP provider must accept this sender. |
| `CONTACT_TEAM_EMAIL` | The team mailbox that receives the contact requests. |

The deploy job runs in the GitHub environment `production`. If you added a required reviewer there, each deploy waits for approval.

## After the first deploy

The summary of the workflow run shows the address of the load balancer. Create a CNAME record from `API_DOMAIN` to that address at your DNS provider, or an alias record in Route 53. Then make sure that the API answers:

```bash
curl https://api.example.com/
```

## Everyday tasks

These commands need your admin access to the cluster (`aws eks update-kubeconfig --name ev-platform-production`).

- If you change a secret in AWS Secrets Manager, restart the pods. A pod reads its environment variables only at start. ESO refreshes the Kubernetes Secret within an hour, and the first command below makes it refresh now.

  ```bash
  kubectl annotate externalsecret --all -n ev-platform force-sync="$(date +%s)" --overwrite
  kubectl rollout restart deployment/backend -n ev-platform
  ```

- To go back to the previous version:

  ```bash
  kubectl rollout undo deployment/backend -n ev-platform
  ```

- To read the logs:

  ```bash
  kubectl logs deployment/backend -n ev-platform
  ```
