# PolicyFlow Kubernetes Deployment

Bu dizin PolicyFlow uygulamasını Kubernetes'e dağıtmak için gereken tüm konfigürasyonları içerir.

## 📋 Gereksinimler

- **Docker Desktop** (Windows)
- **Kubernetes** enabled in Docker Desktop
- **kubectl** command-line tool
- **bash** veya **PowerShell**

### Docker Desktop K8s Kurulumu

1. Docker Desktop'ı aç
2. Settings → Kubernetes → "Enable Kubernetes" check
3. Bekle: 5-10 dakika (images download + setup)
4. Verify: `kubectl cluster-info`

## 🚀 Quick Start

### 1. Docker Images Oluştur

**Linux/Mac:**
```bash
bash k8s/build-images.sh
```

**Windows (PowerShell):**
```powershell
.\k8s\build-images.ps1
```

### 2. Kubernetes'e Dağıt

**Linux/Mac:**
```bash
bash k8s/deploy.sh
```

**Windows (PowerShell):**
```powershell
.\k8s\deploy.ps1
```

### 3. Deployment Kontrol Et

```bash
# Pod'ları görüntüle
kubectl get pods -n policyflow

# Services'i görüntüle
kubectl get svc -n policyflow

# Log'ları takip et
kubectl logs -n policyflow deployment/policy-service -f
```

## 📍 Erişim Noktaları

| Bileşen | URL | Açıklama |
|---------|-----|---------|
| **Frontend** | http://localhost:3001 | React Next.js uygulaması |
| **API Gateway** | http://localhost:3006 | Swagger UI + `/docs` |
| **RabbitMQ Management** | http://localhost:15672 | Username: `policyflow`, Password: `Hyper4123` |

### Internal Kubernetes DNS

Cluster içinde servisler şu DNS adreslerinden erişilir:

```
http://[service-name].policyflow.svc.cluster.local:3000
```

Örneğin:
- `http://customer-service.policyflow.svc.cluster.local:3000`
- `http://policy-service.policyflow.svc.cluster.local:3000`
- `http://kafka.policyflow.svc.cluster.local:9092`

## 📁 Dosya Yapısı

```
k8s/
├── configmaps/
│   ├── app-config.yaml          # Uygulama config'leri
│   ├── db-config.yaml           # Database config'leri
│   ├── kafka-config.yaml        # Kafka config'leri
│   ├── rabbitmq-config.yaml     # RabbitMQ config'leri
│   └── postgres-init.yaml       # PostgreSQL init script
│
├── secrets/
│   ├── db-credentials.yaml      # DB username/password
│   └── rabbitmq-credentials.yaml # RabbitMQ username/password
│
├── statefulsets/
│   ├── postgres.yaml            # PostgreSQL database
│   ├── rabbitmq.yaml            # RabbitMQ message broker
│   └── kafka.yaml               # Kafka event broker
│
├── deployments/
│   ├── services.yaml            # Customer, Product, Proposal, Integration services
│   ├── policy-service.yaml      # Policy service (migrations)
│   ├── analytics-service.yaml   # Analytics service (Kafka consumer)
│   ├── api-gateway.yaml         # API gateway
│   └── frontend.yaml            # Frontend
│
├── ingress/
│   └── ingress.yaml             # Nginx ingress routing
│
├── build-images.sh              # Docker image builder (bash)
├── build-images.ps1             # Docker image builder (PowerShell)
├── deploy.sh                    # Deployment script (bash)
├── deploy.ps1                   # Deployment script (PowerShell)
├── cleanup.sh                   # Cleanup script (bash)
├── cleanup.ps1                  # Cleanup script (PowerShell)
└── README.md                    # Bu dosya
```

## 🔄 Deployment İşlemi

Deploy script şu adımları otomatik olarak yapar:

1. ✅ `policyflow` namespace oluştur
2. ✅ ConfigMaps uygula
3. ✅ Secrets uygula
4. ✅ StatefulSets oluştur (PostgreSQL, RabbitMQ, Kafka)
5. ⏳ Databases'in ready olmasını bekle
6. ✅ Application Deployments oluştur
7. ⏳ Tüm servislerin ready olmasını bekle
8. ✅ Ingress kurallarını uygula
9. ✅ Tamamlandı! 🎉

## 📊 Monitoring & Debugging

### Pod'ları İzle

```bash
# Real-time pod monitoring
kubectl get pods -n policyflow -w

# Detaylı pod bilgisi
kubectl describe pod -n policyflow <pod-name>
```

### Log'ları Görüntüle

```bash
# Son 100 satır
kubectl logs -n policyflow deployment/policy-service --tail=100

# Real-time takip
kubectl logs -n policyflow deployment/policy-service -f

# Önceki container'ın log'ları (crash olmuşsa)
kubectl logs -n policyflow deployment/policy-service --previous
```

### Pod'da Komut Çalıştır

```bash
# Interactive shell
kubectl exec -it -n policyflow <pod-name> -- sh

# Tek komut
kubectl exec -n policyflow <pod-name> -- npx tsx src/scripts/run-migrations.ts
```

### Port Forwarding

```bash
# API Gateway'i localhost:3006'da erişilir hale getir
kubectl port-forward -n policyflow svc/api-gateway 3006:3000

# PostgreSQL'e bağlan
kubectl port-forward -n policyflow svc/postgres 5432:5432

# RabbitMQ management UI'ya bağlan
kubectl port-forward -n policyflow svc/rabbitmq 15672:15672
```

## 🧹 Cleanup

Tüm deployment'ı silmek için:

**Linux/Mac:**
```bash
bash k8s/cleanup.sh
```

**Windows (PowerShell):**
```powershell
.\k8s\cleanup.ps1
```

Bu komut:
- ✅ `policyflow` namespace'i siler
- ✅ Tüm pods, services, deployments siler
- ✅ Tüm PersistentVolumes siler (veri kaybı!)
- ✅ ConfigMaps ve Secrets siler

## 🔧 Troubleshooting

### Pods CrashLoopBackOff'ta

```bash
# Pod'un log'unu kontrol et
kubectl logs -n policyflow <pod-name>

# Pod'u açıkla (event'ler)
kubectl describe pod -n policyflow <pod-name>
```

Genellikle sebep:
- Database/broker bağlantı hatası → deployment'ı restart et: `kubectl rollout restart deployment/policy-service -n policyflow`
- Configuration hatası → ConfigMap/Secret kontrol et

### Database Migrations başarısız

```bash
# Policy-service'i restart et (migrations yeniden çalışır)
kubectl rollout restart deployment/policy-service -n policyflow

# Logs kontrol et
kubectl logs -n policyflow deployment/policy-service --tail=50
```

### Ingress/Frontend erişilemiyor

```bash
# Ingress durumunu kontrol et
kubectl get ingress -n policyflow
kubectl describe ingress -n policyflow policyflow-ingress

# Frontend service'i kontrol et
kubectl get svc frontend -n policyflow
```

### Services arasında network bağlantısı kesik

```bash
# Debug pod'u oluştur ve test et
kubectl run -it --rm debug --image=busybox:1.35 --restart=Never -n policyflow -- sh

# İçinde:
nc -zv postgres.policyflow.svc.cluster.local 5432
nc -zv rabbitmq.policyflow.svc.cluster.local 5672
nc -zv kafka.policyflow.svc.cluster.local 9092
```

## 📚 Kaynaklar

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [kubectl Cheat Sheet](https://kubernetes.io/docs/reference/kubectl/cheatsheet/)
- [Docker Desktop K8s](https://docs.docker.com/desktop/kubernetes/)

## 💡 İpuçları

- **Hızlı restart:** `kubectl rollout restart deployment/[name] -n policyflow`
- **Pod'da SHELL:** `kubectl exec -it -n policyflow pod/[name] -- sh`
- **Port forward:** `kubectl port-forward -n policyflow svc/[service] [host]:[container]`
- **Watch mode:** `kubectl get pods -n policyflow -w`
- **YAML export:** `kubectl get deployment -n policyflow [name] -o yaml > backup.yaml`

---

**Last Updated:** December 2, 2026
**PolicyFlow Version:** Kubernetes Ready
