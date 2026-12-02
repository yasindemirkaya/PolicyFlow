# Build Docker images for Kubernetes deployment (PowerShell)
# Usage: .\k8s\build-images.ps1

$ErrorActionPreference = "Stop"

$REPO_ROOT = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
Set-Location $REPO_ROOT

Write-Host "🔨 Building Docker images for Kubernetes..." -ForegroundColor Cyan
Write-Host ""

# Build Frontend
Write-Host "📦 Building frontend..." -ForegroundColor Yellow
docker build `
  -f infrastructure/docker/frontend/Dockerfile.dev `
  -t policyflow-frontend:latest `
  .
Write-Host "✅ Frontend built" -ForegroundColor Green
Write-Host ""

# Build Customer Service
Write-Host "📦 Building customer-service..." -ForegroundColor Yellow
docker build `
  -f services/customer-service/Dockerfile.dev `
  -t policyflow-customer-service:latest `
  ./services/customer-service
Write-Host "✅ Customer-service built" -ForegroundColor Green
Write-Host ""

# Build Product Service
Write-Host "📦 Building product-service..." -ForegroundColor Yellow
docker build `
  -f services/product-service/Dockerfile.dev `
  -t policyflow-product-service:latest `
  ./services/product-service
Write-Host "✅ Product-service built" -ForegroundColor Green
Write-Host ""

# Build Proposal Service
Write-Host "📦 Building proposal-service..." -ForegroundColor Yellow
docker build `
  -f services/proposal-service/Dockerfile.dev `
  -t policyflow-proposal-service:latest `
  ./services/proposal-service
Write-Host "✅ Proposal-service built" -ForegroundColor Green
Write-Host ""

# Build Policy Service
Write-Host "📦 Building policy-service..." -ForegroundColor Yellow
docker build `
  -f services/policy-service/Dockerfile.dev `
  -t policyflow-policy-service:latest `
  ./services/policy-service
Write-Host "✅ Policy-service built" -ForegroundColor Green
Write-Host ""

# Build Analytics Service
Write-Host "📦 Building analytics-service..." -ForegroundColor Yellow
docker build `
  -f services/analytics-service/Dockerfile.dev `
  -t policyflow-analytics-service:latest `
  ./services/analytics-service
Write-Host "✅ Analytics-service built" -ForegroundColor Green
Write-Host ""

# Build Integration Service
Write-Host "📦 Building integration-service..." -ForegroundColor Yellow
docker build `
  -f services/integration-service/Dockerfile.dev `
  -t policyflow-integration-service:latest `
  ./services/integration-service
Write-Host "✅ Integration-service built" -ForegroundColor Green
Write-Host ""

# Build API Gateway
Write-Host "📦 Building api-gateway..." -ForegroundColor Yellow
docker build `
  -f api-gateway/Dockerfile.dev `
  -t policyflow-api-gateway:latest `
  ./api-gateway
Write-Host "✅ API-gateway built" -ForegroundColor Green
Write-Host ""

Write-Host "✨ All images built successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Available images:" -ForegroundColor Cyan
docker images | Select-String "policyflow"
