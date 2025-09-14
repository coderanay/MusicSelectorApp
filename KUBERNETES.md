# 🚢 Kubernetes Deployment Guide

Complete guide to deploy Spotify Music Selector to Kubernetes.

## 🔧 Prerequisites

1. **Docker** installed and running
2. **kubectl** configured with your cluster
3. **Container Registry** access (Docker Hub, AWS ECR, GCR, etc.)
4. **Kubernetes cluster** with NGINX Ingress Controller
5. **cert-manager** (optional, for SSL certificates)

## 🚀 Quick Deployment

### 1. Build and Push Docker Image

```bash
# Build the image
docker build -t spotify-music-selector:latest .

# Tag for your registry
docker tag spotify-music-selector:latest your-registry.com/spotify-music-selector:latest

# Push to registry
docker push your-registry.com/spotify-music-selector:latest
```

### 2. Configure Secrets

Create your Spotify credentials secret:

```bash
kubectl create secret generic spotify-credentials \
  --from-literal=spotify-client-id=your_actual_client_id \
  --from-literal=spotify-client-secret=your_actual_client_secret \
  --namespace=spotify-music-selector
```

### 3. Update Configuration

Edit the following files with your values:

- `k8s/deployment.yaml`: Update image name
- `k8s/ingress.yaml`: Update domain name
- `k8s/configmap.yaml`: Update app URL

### 4. Deploy All Resources

```bash
# Apply all manifests
kubectl apply -f k8s/

# Or use the deployment script
./deploy.sh
```

## 📁 File Structure

```
k8s/
├── namespace.yaml          # Namespace definition
├── secret.yaml            # Spotify API credentials (template)
├── configmap.yaml         # Application configuration
├── deployment.yaml        # Main application deployment
├── service.yaml           # Service to expose pods
├── ingress.yaml           # Ingress for external access
├── hpa.yaml              # Horizontal Pod Autoscaler
└── networkpolicy.yaml    # Network security policies
```

## 🔒 Security Features

- **Non-root containers**: Runs as user 1001
- **Resource limits**: CPU and memory constraints
- **Network policies**: Restricted network access
- **Secret management**: Credentials stored as Kubernetes secrets
- **Health checks**: Liveness and readiness probes
- **Security context**: Minimal privileges

## 📊 Monitoring & Scaling

### Horizontal Pod Autoscaler

- **Min replicas**: 3
- **Max replicas**: 10
- **CPU threshold**: 70%
- **Memory threshold**: 80%

### Health Checks

- **Liveness probe**: HTTP GET / (port 3000)
- **Readiness probe**: HTTP GET / (port 3000)

## 🌐 External Access

### Ingress Configuration

- **Controller**: NGINX Ingress
- **SSL**: Automatic via cert-manager
- **Domain**: Update in `ingress.yaml`

### DNS Configuration

Point your domain to the ingress controller's external IP:

```bash
# Get ingress IP
kubectl get ingress -n spotify-music-selector
```

## 🔧 Useful Commands

### Check Deployment Status

```bash
kubectl get all -n spotify-music-selector
```

### View Logs

```bash
kubectl logs -f deployment/spotify-music-selector -n spotify-music-selector
```

### Scale Manually

```bash
kubectl scale deployment spotify-music-selector --replicas=5 -n spotify-music-selector
```

### Update Image

```bash
kubectl set image deployment/spotify-music-selector \
  spotify-music-selector=your-registry.com/spotify-music-selector:new-tag \
  -n spotify-music-selector
```

### Delete Everything

```bash
kubectl delete namespace spotify-music-selector
```

## 🐛 Troubleshooting

### Common Issues

1. **Image Pull Errors**

   ```bash
   kubectl describe pods -n spotify-music-selector
   ```

2. **Secret Not Found**

   ```bash
   kubectl get secrets -n spotify-music-selector
   ```

3. **Ingress Not Working**

   ```bash
   kubectl describe ingress -n spotify-music-selector
   ```

4. **Pod Crashes**
   ```bash
   kubectl logs -n spotify-music-selector [pod-name]
   ```

## 🔄 CI/CD Integration

### GitHub Actions Example

```yaml
name: Deploy to K8s
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Build and push
        run: |
          docker build -t ${{ secrets.REGISTRY }}/spotify-music-selector:${{ github.sha }} .
          docker push ${{ secrets.REGISTRY }}/spotify-music-selector:${{ github.sha }}
      - name: Deploy to K8s
        run: |
          kubectl set image deployment/spotify-music-selector \
            spotify-music-selector=${{ secrets.REGISTRY }}/spotify-music-selector:${{ github.sha }} \
            -n spotify-music-selector
```

## 🎵 Production Checklist

- [ ] Update domain in `ingress.yaml`
- [ ] Set up SSL certificates
- [ ] Configure monitoring (Prometheus/Grafana)
- [ ] Set up log aggregation (ELK stack)
- [ ] Configure backup strategy
- [ ] Set up alerts
- [ ] Performance testing
- [ ] Security scanning

Your Spotify Music Selector is now ready for production Kubernetes deployment! 🚀
