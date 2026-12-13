# The state of this stack also lives in the bucket that it creates. The
# first apply runs with a local backend override, then the state moves to
# S3: see README.md. Pass the bucket with -backend-config="bucket=...".
terraform {
  backend "s3" {
    key          = "bootstrap/terraform.tfstate"
    region       = "eu-central-1"
    encrypt      = true
    use_lockfile = true
  }
}
