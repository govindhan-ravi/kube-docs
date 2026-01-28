# Chapter 5: Quick Step-by-Step

## 🚀 Start Cluster
```bash
minikube start
```

---

## Method 1: Create Deployment with kubectl

```bash
# Step 1: Create deployment
kubectl create deployment nginx-deploy --image=nginx --port=80

# Step 2: Verify
kubectl get deployments
kubectl get pods

# Step 3: Scale up
kubectl scale deployment nginx-deploy --replicas=5

# Step 4: Watch pods
kubectl get pods -w
# Press Ctrl+C to stop

# Step 5: Scale down
kubectl scale deployment nginx-deploy --replicas=2

# Step 6: Test self-healing (delete a pod)
kubectl get pods
kubectl delete pod <pod-name>
kubectl get pods
# New pod automatically created!

# Step 7: Clean up
kubectl delete deployment nginx-deploy
```

---

## Method 2: Create Deployment with YAML

```bash
# Step 1: Apply file
kubectl apply -f deployment.yml

# Step 2: Verify
kubectl get deployments
kubectl get pods

# Step 3: Scale using edit
kubectl edit deployment nginx-deployment
# Change replicas value, save and exit

# Step 4: Clean up
kubectl delete -f deployment.yml
```

---

## Useful Commands

```bash
kubectl get deployments            # List deployments
kubectl get rs                     # List replicasets
kubectl get pods --show-labels     # Show pod labels
kubectl get pods -l app=nginx      # Filter by label
kubectl describe deployment <name> # Details
kubectl scale deployment <name> --replicas=N
```
