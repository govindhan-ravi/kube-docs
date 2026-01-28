# Chapter 4: Quick Step-by-Step

## 🚀 Start Cluster
```bash
minikube start
```

---

## Method 1: Create Pod with kubectl

```bash
# Step 1: Create pod
kubectl run nginx --image=nginx

# Step 2: Check status
kubectl get pods

# Step 3: Port forward
kubectl port-forward pod/nginx 8080:80
# Open: http://localhost:8080

# Step 4: View logs
kubectl logs nginx

# Step 5: Execute inside pod
kubectl exec -it nginx -- /bin/bash
# Type 'exit' to leave

# Step 6: Delete pod
kubectl delete pod nginx
```

---

## Method 2: Create Pod with YAML

```bash
# Step 1: Create file pod.yml (already in this folder)

# Step 2: Apply it
kubectl apply -f pod.yml

# Step 3: Verify
kubectl get pods

# Step 4: Port forward
kubectl port-forward pod/nginx-2 8080:80

# Step 5: Clean up
kubectl delete -f pod.yml
```

---

## Useful Commands

```bash
kubectl get pods              # List pods
kubectl describe pod <name>   # Pod details
kubectl logs <name>           # Pod logs
kubectl explain pod           # Documentation
kubectl explain pod.spec      # Drill down
```
