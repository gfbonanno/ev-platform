# Pass the bucket from the bootstrap stack:
# terraform init -backend-config="bucket=<state_bucket>"
terraform {
  backend "s3" {
    key          = "production/cluster/terraform.tfstate"
    region       = "eu-central-1"
    encrypt      = true
    use_lockfile = true
  }
}
