# Chapter 7: Quick Step-by-Step

## 🚀 Start Cluster
```bash
minikube start
```

---

## Deploy Complete Microservices App

```bash
# Step 1: Deploy API (Backend - ClusterIP)
kubectl create deployment randomreads-api \
  --image=ericgregory/randomreads-api \
  --port=80 \
  --replicas=3

kubectl expose deployment randomreads-api \
  --type=ClusterIP \
  --port=80

# Step 2: Deploy Web (Frontend - LoadBalancer)
kubectl create deployment randomreads-web \
  --image=ericgregory/randomreads-web \
  --port=80 \
  --replicas=3

kubectl expose deployment randomreads-web \
  --type=LoadBalancer \
  --port=80

# Step 3: Start tunnel (for LoadBalancer on Minikube)
minikube tunnel

# Step 4: Access the app (in another terminal)
minikube service randomreads-web --url
# Open URL in browser

# Step 5: View all resources
kubectl get all
```

---

## Using YAML Files

```bash
kubectl apply -f manifests/api-service.yml
kubectl apply -f manifests/web-service.yml
```

---

## Clean Up

```bash
kubectl delete service randomreads-api randomreads-web
kubectl delete deployment randomreads-api randomreads-web
minikube stop
```

---

## Service Types Cheat Sheet

| Type | Accessibility | Command |
|------|--------------|---------|
| ClusterIP | Internal only | `--type=ClusterIP` |
| NodePort | Via node IP:port | `--type=NodePort` |
| LoadBalancer | External IP | `--type=LoadBalancer` |
