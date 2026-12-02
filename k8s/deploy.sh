#!/bin/bash
# Deploy PolicyFlow to Kubernetes
# Usage: ./k8s/deploy.sh

set -e

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

echo "🚀 Deploying PolicyFlow to Kubernetes..."
echo ""

# Step 1: Create namespace
echo "📋 Creating namespace 'policyflow'..."
kubectl create namespace policyflow --dry-run=client -o yaml | kubectl apply -f -
echo "✅ Namespace created/verified"
echo ""

# Step 2: Apply ConfigMaps
echo "📝 Applying ConfigMaps..."
kubectl apply -f k8s/configmaps/
echo "✅ ConfigMaps applied"
echo ""

# Step 3: Apply Secrets
echo "🔐 Applying Secrets..."
kubectl apply -f k8s/secrets/
echo "✅ Secrets applied"
echo ""

# Step 4: Apply StatefulSets (databases & brokers)
echo "📦 Deploying StatefulSets (PostgreSQL, RabbitMQ, Kafka)..."
kubectl apply -f k8s/statefulsets/
echo "✅ StatefulSets created"
echo ""

# Step 5: Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
kubectl rollout status statefulset/postgres -n policyflow --timeout=5m
echo "✅ PostgreSQL is ready"
echo ""

# Step 6: Wait for RabbitMQ to be ready
echo "⏳ Waiting for RabbitMQ to be ready..."
kubectl rollout status statefulset/rabbitmq -n policyflow --timeout=5m
echo "✅ RabbitMQ is ready"
echo ""

# Step 7: Wait for Kafka to be ready
echo "⏳ Waiting for Kafka to be ready..."
kubectl rollout status statefulset/kafka -n policyflow --timeout=5m
echo "✅ Kafka is ready"
echo ""

# Step 8: Apply Deployments (microservices)
echo "🚀 Deploying Microservices..."
kubectl apply -f k8s/deployments/
echo "✅ Deployments created"
echo ""

# Step 9: Wait for all deployments to be ready
echo "⏳ Waiting for all services to be ready..."
kubectl rollout status deployment/customer-service -n policyflow --timeout=5m
kubectl rollout status deployment/product-service -n policyflow --timeout=5m
kubectl rollout status deployment/proposal-service -n policyflow --timeout=5m
kubectl rollout status deployment/policy-service -n policyflow --timeout=5m
kubectl rollout status deployment/analytics-service -n policyflow --timeout=5m
kubectl rollout status deployment/integration-service -n policyflow --timeout=5m
kubectl rollout status deployment/api-gateway -n policyflow --timeout=5m
kubectl rollout status deployment/frontend -n policyflow --timeout=5m
echo "✅ All services are ready"
echo ""

# Step 10: Apply Ingress
echo "🌐 Applying Ingress..."
kubectl apply -f k8s/ingress/
echo "✅ Ingress configured"
echo ""

echo "✨ Deployment complete!"
echo ""
echo "📊 Pod Status:"
kubectl get pods -n policyflow
echo ""
echo "🌐 Services:"
kubectl get svc -n policyflow
echo ""
echo "📍 Frontend Access:"
echo "   - LoadBalancer: http://localhost:3001"
echo ""
echo "📍 API Gateway:"
echo "   - Direct: http://api-gateway.policyflow.svc.cluster.local:3000"
echo "   - Swagger UI: http://localhost:3006/docs"
echo ""
echo "📍 RabbitMQ Management:"
echo "   - URL: http://rabbitmq-0.rabbitmq.policyflow.svc.cluster.local:15672"
echo "   - Credentials: policyflow / Hyper4123"
echo ""
echo "💡 Tips:"
echo "   - View logs: kubectl logs -n policyflow deployment/policy-service -f"
echo "   - Debug pod: kubectl exec -it -n policyflow pod/policy-service-xxx -- sh"
echo "   - Port forward: kubectl port-forward -n policyflow svc/api-gateway 3006:3000"
