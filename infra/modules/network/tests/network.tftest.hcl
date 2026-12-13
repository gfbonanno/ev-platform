# Runs against a mocked AWS provider: no AWS account, no network calls.

mock_provider "aws" {}

variables {
  name               = "ev-test"
  availability_zones = ["eu-central-1a", "eu-central-1b"]
  cluster_name       = "ev-test-cluster"
}

run "subnet_layout" {
  command = apply

  assert {
    condition = (
      [for zone in var.availability_zones : aws_subnet.public[zone].cidr_block] == ["10.20.0.0/20", "10.20.16.0/20"]
      && [for zone in var.availability_zones : aws_subnet.private[zone].cidr_block] == ["10.20.64.0/20", "10.20.80.0/20"]
      && [for zone in var.availability_zones : aws_subnet.database[zone].cidr_block] == ["10.20.128.0/20", "10.20.144.0/20"]
    )
    error_message = "Given a /16 VPC, when the subnets are cut, should give each tier its own /20 per zone without overlap."
  }

  assert {
    condition     = alltrue([for subnet in aws_subnet.public : subnet.tags["kubernetes.io/role/elb"] == "1"])
    error_message = "Given the public subnets, when the load balancer controller looks for them, should find the elb tag."
  }

  assert {
    condition     = alltrue([for subnet in aws_subnet.private : subnet.tags["kubernetes.io/cluster/ev-test-cluster"] == "shared"])
    error_message = "Given the private subnets, when EKS uses them, should carry the cluster tag."
  }
}

run "database_tier_is_isolated" {
  command = apply

  assert {
    condition = alltrue([
      for association in aws_route_table_association.database :
      association.route_table_id == aws_route_table.database.id
    ])
    error_message = "Given the database subnets, when they are routed, should use the database route table."
  }

  assert {
    condition = alltrue([
      for route in [aws_route.public_internet, aws_route.private_nat] :
      route.route_table_id != aws_route_table.database.id
    ])
    error_message = "Given the database route table, when routes are added, should get no route to the internet."
  }

  assert {
    condition     = alltrue([for subnet in aws_subnet.database : !subnet.map_public_ip_on_launch])
    error_message = "Given the database subnets, when an instance starts, should not give it a public IP."
  }
}

run "nodes_reach_internet_through_nat" {
  command = apply

  assert {
    condition     = aws_route.private_nat.route_table_id == aws_route_table.private.id
    error_message = "Given the private subnets, when nodes reach the internet, should go through the NAT gateway."
  }

  assert {
    condition     = aws_nat_gateway.this.subnet_id == aws_subnet.public["eu-central-1a"].id
    error_message = "Given the NAT gateway, when it is placed, should sit in a public subnet."
  }
}

run "rejects_three_zones" {
  command = plan

  variables {
    availability_zones = ["eu-central-1a", "eu-central-1b", "eu-central-1c"]
  }

  expect_failures = [var.availability_zones]
}
