# Clean up PolicyFlow Kubernetes deployment (PowerShell)
# Usage: .\k8s\cleanup.ps1

Write-Host "🗑️  Cleaning up PolicyFlow Kubernetes deployment..." -ForegroundColor Red
Write-Host ""
Write-Host "⚠️  This will delete all pods, services, and data in the 'policyflow' namespace!" -ForegroundColor Yellow
Write-Host ""

$response = Read-Host "Are you sure you want to proceed? (yes/no)"

if ($response -ne "yes") {
    Write-Host "Cancelled." -ForegroundColor Yellow
    exit 0
}

Write-Host ""
Write-Host "🔄 Deleting namespace and all resources..." -ForegroundColor Yellow
kubectl delete namespace policyflow --ignore-not-found=true

Write-Host "⏳ Waiting for namespace deletion..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host "✅ Cleanup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To re-deploy, run: .\k8s\deploy.ps1" -ForegroundColor Cyan
