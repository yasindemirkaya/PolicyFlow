#!/bin/bash
# Clean up PolicyFlow Kubernetes deployment
# Usage: ./k8s/cleanup.sh

set -e

echo "🗑️  Cleaning up PolicyFlow Kubernetes deployment..."
echo ""
echo "⚠️  This will delete all pods, services, and data in the 'policyflow' namespace!"
read -p "Are you sure? (y/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Cancelled."
    exit 1
fi

echo ""
echo "🔄 Deleting namespace and all resources..."
kubectl delete namespace policyflow --ignore-not-found=true

echo "⏳ Waiting for namespace deletion..."
sleep 5

echo "✅ Cleanup complete!"
echo ""
echo "To re-deploy, run: ./k8s/deploy.sh"
