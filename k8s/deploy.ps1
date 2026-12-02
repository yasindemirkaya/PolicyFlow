# Deploy PolicyFlow to Kubernetes (PowerShell)
# Usage: .\k8s\deploy.ps1

$ErrorActionPreference = "Stop"

$REPO_ROOT = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
Set-Location $REPO_ROOT

Write-Host "🚀 Deploying PolicyFlow to Kubernetes..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Create namespace
Write-Host "📋 Creating namespace 'policyflow'..." -ForegroundColor Yellow
kubectl create namespace policyflow --dry-run=client -o yaml | kubectl apply -f -
Write-Host "✅ Namespace created/verified" -ForegroundColor Green
Write-Host ""

# Step 2: Apply ConfigMaps
Write-Host "📝 Applying ConfigMaps..." -ForegroundColor Yellow
kubectl apply -f k8s/configmaps/
Write-Host "✅ ConfigMaps applied" -ForegroundColor Green
Write-Host ""

# Step 3: Apply Secrets
Write-Host "🔐 Applying Secrets..." -ForegroundColor Yellow
kubectl apply -f k8s/secrets/
Write-Host "✅ Secrets applied" -ForegroundColor Green
Write-Host ""

# Step 4: Apply StatefulSets (databases & brokers)
Write-Host "📦 Deploying StatefulSets (PostgreSQL, RabbitMQ, Kafka)..." -ForegroundColor Yellow
kubectl apply -f k8s/statefulsets/
Write-Host "✅ StatefulSets created" -ForegroundColor Green
Write-Host ""

# Step 5: Wait for PostgreSQL to be ready
Write-Host "⏳ Waiting for PostgreSQL to be ready..." -ForegroundColor Yellow
kubectl rollout status statefulset/postgres -n policyflow --timeout=5m
Write-Host "✅ PostgreSQL is ready" -ForegroundColor Green
Write-Host ""

# Step 6: Wait for RabbitMQ to be ready
Write-Host "⏳ Waiting for RabbitMQ to be ready..." -ForegroundColor Yellow
kubectl rollout status statefulset/rabbitmq -n policyflow --timeout=5m
Write-Host "✅ RabbitMQ is ready" -ForegroundColor Green
Write-Host ""

# Step 7: Wait for Kafka to be ready
Write-Host "⏳ Waiting for Kafka to be ready..." -ForegroundColor Yellow
kubectl rollout status statefulset/kafka -n policyflow --timeout=5m
Write-Host "✅ Kafka is ready" -ForegroundColor Green
Write-Host ""

# Step 8: Apply Deployments (microservices)
Write-Host "🚀 Deploying Microservices..." -ForegroundColor Yellow
kubectl apply -f k8s/deployments/
Write-Host "✅ Deployments created" -ForegroundColor Green
Write-Host ""

# Step 9: Wait for all deployments to be ready
Write-Host "⏳ Waiting for all services to be ready..." -ForegroundColor Yellow
kubectl rollout status deployment/customer-service -n policyflow --timeout=5m
kubectl rollout status deployment/product-service -n policyflow --timeout=5m
kubectl rollout status deployment/proposal-service -n policyflow --timeout=5m
kubectl rollout status deployment/policy-service -n policyflow --timeout=5m
kubectl rollout status deployment/analytics-service -n policyflow --timeout=5m
kubectl rollout status deployment/integration-service -n policyflow --timeout=5m
kubectl rollout status deployment/api-gateway -n policyflow --timeout=5m
kubectl rollout status deployment/frontend -n policyflow --timeout=5m
Write-Host "✅ All services are ready" -ForegroundColor Green
Write-Host ""

# Step 10: Apply Ingress
Write-Host "🌐 Applying Ingress..." -ForegroundColor Yellow
kubectl apply -f k8s/ingress/
Write-Host "✅ Ingress configured" -ForegroundColor Green
Write-Host ""

Write-Host "✨ Deployment complete!" -ForegroundColor Green
Write-Host ""

Write-Host "📊 Pod Status:" -ForegroundColor Cyan
kubectl get pods -n policyflow
Write-Host ""

Write-Host "🌐 Services:" -ForegroundColor Cyan
kubectl get svc -n policyflow
Write-Host ""

Write-Host "📍 Frontend Access:" -ForegroundColor Cyan
Write-Host "   - LoadBalancer: http://localhost:3001"
Write-Host ""

Write-Host "📍 API Gateway:" -ForegroundColor Cyan
Write-Host "   - Direct: http://api-gateway.policyflow.svc.cluster.local:3000"
Write-Host "   - Swagger UI: http://localhost:3006/docs"
Write-Host ""

Write-Host "📍 RabbitMQ Management:" -ForegroundColor Cyan
Write-Host "   - URL: http://localhost:15672"
Write-Host "   - Credentials: policyflow / Hyper4123"
Write-Host ""

Write-Host "💡 Tips:" -ForegroundColor Cyan
Write-Host "   - View logs: kubectl logs -n policyflow deployment/policy-service -f"
Write-Host "   - Debug pod: kubectl exec -it -n policyflow pod/policy-service-xxx -- sh"
Write-Host "   - Port forward: kubectl port-forward -n policyflow svc/api-gateway 3006:3000"
