# 🚀 PolicyFlow Kubernetes - Quick Start Guide

Kubernetes'e 10 dakikada başlamak için adım adım rehber.

## ⚡ 5 Adımda Deployment

### Adım 1: Docker Desktop K8s Enable Et (1-2 dakika)

```bash
# 1. Docker Desktop'ı aç
# 2. Settings → Kubernetes → "Enable Kubernetes" ✓
# 3. Bekle: Kubernetes images download ve initialize olsun
# 4. Verify:
kubectl cluster-info
# Çıkış: Kubernetes master running...
```

### Adım 2: Docker Images Oluştur (3-5 dakika)

**Windows (PowerShell - önerilen):**
```powershell
cd e:\WEB\GithubRepos\PolicyFlow
.\k8s\build-images.ps1
```

**Linux/Mac:**
```bash
cd /path/to/PolicyFlow
bash k8s/build-images.sh
```

Çıkış: `✨ All images built successfully!`

### Adım 3: Kubernetes Deploy (3-5 dakika)

**Windows (PowerShell):**
```powershell
.\k8s\deploy.ps1
```

**Linux/Mac:**
```bash
bash k8s/deploy.sh
```

Bekle: "✨ Deployment complete!" yazısını gör.

### Adım 4: Status Kontrol Et

```bash
# Tüm pod'ları gör
kubectl get pods -n policyflow

# Running status'da olmalı
# output:
# NAME                                 READY   STATUS    RESTARTS   AGE
# postgres-0                           1/1     Running   0          2m
# rabbitmq-0                           1/1     Running   0          2m
# kafka-0                              1/1     Running   0          2m
# customer-service-...                 1/1     Running   0          1m
# ... diğer servisler
```

### Adım 5: Erişim Noktalarını Test Et

Tarayıcıda aç:

✅ **Frontend:** http://localhost:3001
- Uygulamayı test et
- Insurance quote flow'u dene

✅ **API Gateway & Swagger:** http://localhost:3006/docs
- OpenAPI spec'i görüntüle
- Policy issuance endpoint'ini test et

✅ **RabbitMQ Management:** http://localhost:15672
- Username: `policyflow`
- Password: `Hyper4123`

## 🎯 End-to-End Test

### 1. Müşteri Oluştur

```bash
curl -X POST http://localhost:3006/api/customers \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "5551234567",
    "nationalId": "12345678901",
    "birthDate": "1990-01-15"
  }'
```

### 2. Ürün Listele

```bash
curl http://localhost:3006/api/products
```

### 3. Policy Oluştur

```bash
curl -X POST http://localhost:3006/api/policies/issue \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": 1,
    "productId": 1,
    "premiumAmount": 100,
    "threeDSecureStatus": "SUCCESS"
  }'
```

### 4. Analytics Kontrol Et

```bash
curl http://localhost:3006/api/analytics/issue
```

## 🐛 Temel Troubleshooting

### Pod Crashed?
```bash
# Log'u kontrol et
kubectl logs -n policyflow deployment/[service-name] --tail=20

# Pod'u restart et
kubectl rollout restart deployment/[service-name] -n policyflow
```

### Service erişilemiyor?
```bash
# Service'ler durumunu gör
kubectl get svc -n policyflow

# Pod debug et
kubectl run -it --rm debug --image=busybox:1.35 --restart=Never -n policyflow -- sh
  nc -zv service-name.policyflow.svc.cluster.local 3000
```

### Database bağlantı hatası?
```bash
# PostgreSQL'e bağlan
kubectl port-forward -n policyflow svc/postgres 5432:5432
# Local'de: psql -U policyflow_user -d policyflow
```

## 📊 Kullanışlı Komutlar

```bash
# Tüm servisleri gör
kubectl get all -n policyflow

# Service portlarını forward et
kubectl port-forward -n policyflow svc/api-gateway 3006:3000

# Pod'da shell aç
kubectl exec -it -n policyflow pod/[pod-name] -- sh

# Real-time pod izle
kubectl get pods -n policyflow -w

# Log'ları takip et
kubectl logs -n policyflow deployment/policy-service -f

# Pod'u açıkla (event'ler)
kubectl describe pod -n policyflow [pod-name]

# Deployment restart et
kubectl rollout restart deployment/policy-service -n policyflow
```

## 🧹 Temizle

Tüm deployment'ı silmek için:

**Windows (PowerShell):**
```powershell
.\k8s\cleanup.ps1
```

**Linux/Mac:**
```bash
bash k8s/cleanup.sh
```

## 📚 İçindekiler

Detaylı bilgi için:
- 📖 [README.md](README.md) - Kapsamlı rehber
- 📋 [configmaps/](configmaps/) - Ortam config'leri
- 🔐 [secrets/](secrets/) - Credentials
- 📦 [statefulsets/](statefulsets/) - Veritabanları ve brokers
- 🚀 [deployments/](deployments/) - Mikroservisler
- 🌐 [ingress/](ingress/) - Routing kuralları

## ✨ Şimdi Başla!

```powershell
# Windows: 1️⃣ Docker Desktop K8s enable, sonra:
.\k8s\build-images.ps1
.\k8s\deploy.ps1

# Sonra: http://localhost:3001 'e git! 🎉
```

---

**💡 Tip:** `.\k8s\deploy.ps1` tüm adımları otomatik yapar. Sadece bekle! ⏳

**❓ Sorun mu?** `kubectl logs -n policyflow deployment/policy-service` ile log kontrol et.

**📞 Yardım mı?** Detaylı bilgi için [README.md](README.md) oku.

---

**Happy Deploying! 🚀**
