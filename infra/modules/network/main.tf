# A VPC with three tiers of subnets in two Availability Zones:
# - public: the internet-facing load balancer and the NAT gateway;
# - private: the Kubernetes nodes, which reach the internet through NAT;
# - database: RDS, with no route to the internet at all.

locals {
  zones = { for index, zone in var.availability_zones : zone => index }

  # /20 subnets: 4,096 addresses each. Pods take VPC addresses on EKS, so
  # the private tier gets the room.
  subnet_cidr = {
    public   = { for zone, index in local.zones : zone => cidrsubnet(var.cidr_block, 4, index) }
    private  = { for zone, index in local.zones : zone => cidrsubnet(var.cidr_block, 4, 4 + index) }
    database = { for zone, index in local.zones : zone => cidrsubnet(var.cidr_block, 4, 8 + index) }
  }

  cluster_tag = "kubernetes.io/cluster/${var.cluster_name}"
}

resource "aws_vpc" "this" {
  cidr_block           = var.cidr_block
  enable_dns_hostnames = true
  enable_dns_support   = true

  tags = { Name = var.name }
}

# Removes every rule from the default security group, so nothing uses it by
# accident.
resource "aws_default_security_group" "this" {
  vpc_id = aws_vpc.this.id

  tags = { Name = "${var.name}-default-unused" }
}

resource "aws_internet_gateway" "this" {
  vpc_id = aws_vpc.this.id

  tags = { Name = var.name }
}

# --- Public tier -----------------------------------------------------------

resource "aws_subnet" "public" {
  for_each = local.subnet_cidr.public

  vpc_id            = aws_vpc.this.id
  availability_zone = each.key
  cidr_block        = each.value

  # Nothing in this VPC needs a public IP by default: the load balancer
  # gets its own, and the NAT gateway has an Elastic IP.
  map_public_ip_on_launch = false

  tags = {
    Name                     = "${var.name}-public-${each.key}"
    Tier                     = "public"
    (local.cluster_tag)      = "shared"
    "kubernetes.io/role/elb" = "1"
  }
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.this.id

  tags = { Name = "${var.name}-public" }
}

resource "aws_route" "public_internet" {
  route_table_id         = aws_route_table.public.id
  destination_cidr_block = "0.0.0.0/0"
  gateway_id             = aws_internet_gateway.this.id
}

resource "aws_route_table_association" "public" {
  for_each = aws_subnet.public

  subnet_id      = each.value.id
  route_table_id = aws_route_table.public.id
}

# --- Private tier ----------------------------------------------------------

# One NAT gateway for both zones keeps the cost at one gateway. If its zone
# fails, the nodes in the other zone lose internet access until it is back.
resource "aws_eip" "nat" {
  domain = "vpc"

  tags = { Name = "${var.name}-nat" }
}

resource "aws_nat_gateway" "this" {
  allocation_id = aws_eip.nat.id
  subnet_id     = aws_subnet.public[var.availability_zones[0]].id

  tags = { Name = var.name }

  depends_on = [aws_internet_gateway.this]
}

resource "aws_subnet" "private" {
  for_each = local.subnet_cidr.private

  vpc_id            = aws_vpc.this.id
  availability_zone = each.key
  cidr_block        = each.value

  # Nothing in this VPC needs a public IP by default: the load balancer
  # gets its own, and the NAT gateway has an Elastic IP.
  map_public_ip_on_launch = false

  tags = {
    Name                              = "${var.name}-private-${each.key}"
    Tier                              = "private"
    (local.cluster_tag)               = "shared"
    "kubernetes.io/role/internal-elb" = "1"
  }
}

resource "aws_route_table" "private" {
  vpc_id = aws_vpc.this.id

  tags = { Name = "${var.name}-private" }
}

resource "aws_route" "private_nat" {
  route_table_id         = aws_route_table.private.id
  destination_cidr_block = "0.0.0.0/0"
  nat_gateway_id         = aws_nat_gateway.this.id
}

resource "aws_route_table_association" "private" {
  for_each = aws_subnet.private

  subnet_id      = each.value.id
  route_table_id = aws_route_table.private.id
}

# --- Database tier ---------------------------------------------------------

resource "aws_subnet" "database" {
  for_each = local.subnet_cidr.database

  vpc_id            = aws_vpc.this.id
  availability_zone = each.key
  cidr_block        = each.value

  # Nothing in this VPC needs a public IP by default: the load balancer
  # gets its own, and the NAT gateway has an Elastic IP.
  map_public_ip_on_launch = false

  tags = {
    Name = "${var.name}-database-${each.key}"
    Tier = "database"
  }
}

# A route table with only the local VPC route: no internet in or out.
resource "aws_route_table" "database" {
  vpc_id = aws_vpc.this.id

  tags = { Name = "${var.name}-database" }
}

resource "aws_route_table_association" "database" {
  for_each = aws_subnet.database

  subnet_id      = each.value.id
  route_table_id = aws_route_table.database.id
}
