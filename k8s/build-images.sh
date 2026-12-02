#!/bin/bash
# Build Docker images for Kubernetes deployment
# Usage: ./k8s/build-images.sh

set -e

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

echo "🔨 Building Docker images for Kubernetes..."
echo ""

# Build Frontend
echo "📦 Building frontend..."
docker build \
  -f infrastructure/docker/frontend/Dockerfile.dev \
  -t policyflow-frontend:latest \
  .
echo "✅ Frontend built"
echo ""

# Build Customer Service
echo "📦 Building customer-service..."
docker build \
  -f services/customer-service/Dockerfile.dev \
  -t policyflow-customer-service:latest \
  ./services/customer-service
echo "✅ Customer-service built"
echo ""

# Build Product Service
echo "📦 Building product-service..."
docker build \
  -f services/product-service/Dockerfile.dev \
  -t policyflow-product-service:latest \
  ./services/product-service
echo "✅ Product-service built"
echo ""

# Build Proposal Service
echo "📦 Building proposal-service..."
docker build \
  -f services/proposal-service/Dockerfile.dev \
  -t policyflow-proposal-service:latest \
  ./services/proposal-service
echo "✅ Proposal-service built"
echo ""

# Build Policy Service
echo "📦 Building policy-service..."
docker build \
  -f services/policy-service/Dockerfile.dev \
  -t policyflow-policy-service:latest \
  ./services/policy-service
echo "✅ Policy-service built"
echo ""

# Build Analytics Service
echo "📦 Building analytics-service..."
docker build \
  -f services/analytics-service/Dockerfile.dev \
  -t policyflow-analytics-service:latest \
  ./services/analytics-service
echo "✅ Analytics-service built"
echo ""

# Build Integration Service
echo "📦 Building integration-service..."
docker build \
  -f services/integration-service/Dockerfile.dev \
  -t policyflow-integration-service:latest \
  ./services/integration-service
echo "✅ Integration-service built"
echo ""

# Build API Gateway
echo "📦 Building api-gateway..."
docker build \
  -f api-gateway/Dockerfile.dev \
  -t policyflow-api-gateway:latest \
  ./api-gateway
echo "✅ API-gateway built"
echo ""

echo "✨ All images built successfully!"
echo ""
echo "Available images:"
docker images | grep policyflow
