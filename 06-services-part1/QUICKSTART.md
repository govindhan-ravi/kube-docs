# Chapter 6: Quick Step-by-Step

## 🚀 Start Cluster
```bash
minikube start
```

---

## Deploy Randomreads API

```bash
# Step 1: Create deployment
kubectl create deployment randomreads-api \
  --image=ericgregory/randomreads-api \
  --port=80 \
  --replicas=3

# Step 2: Verify deployment
kubectl get deployments
kubectl get pods

# Step 3: Expose as NodePort service
kubectl expose deployment randomreads-api \
  --type=NodePort \
  --port=80

# Step 4: Verify service
kubectl get services

# Step 5: Access the API
minikube service randomreads-api
# Browser opens with random book!

# Step 6: Test port forwarding
kubectl port-forward service/randomreads-api 8080:80
# Open: http://localhost:8080

# Step 7: View service details
kubectl describe service randomreads-api
```

---

## Clean Up

```bash
kubectl delete service randomreads-api
kubectl delete deployment randomreads-api
minikube stop
```

---

## Useful Commands

```bash
kubectl get services             # List services
kubectl get svc                  # Short form
kubectl describe svc <name>      # Service details
kubectl port-forward svc/<name> 8080:80  # Forward port
minikube service <name>          # Open in browser
```
