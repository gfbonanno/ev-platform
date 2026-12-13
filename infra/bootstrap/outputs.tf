output "state_bucket" {
  description = "S3 bucket for the Terraform state of the other stacks. Put it in their backend configuration."
  value       = aws_s3_bucket.state.bucket
}

output "plan_role_arn" {
  description = "Role for `terraform plan` in pull requests. Store it as the GitHub variable AWS_PLAN_ROLE_ARN."
  value       = aws_iam_role.plan.arn
}

output "deploy_role_arn" {
  description = "Role for the deploy workflow. Store it as the GitHub variable AWS_DEPLOY_ROLE_ARN, and pass it to envs/production/aws."
  value       = aws_iam_role.deploy.arn
}
