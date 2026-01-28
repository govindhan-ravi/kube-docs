# Chapter 8: Quick Step-by-Step

## 🚀 Start Cluster
```bash
minikube start
```

---

## Deploy MySQL with Persistent Storage

```bash
# Step 1: Create StorageClass
kubectl apply -f sc.yml
kubectl get storageclass

# Step 2: Create PersistentVolumeClaim
kubectl apply -f pvc.yml
kubectl get pvc
kubectl get pv

# Step 3: Deploy MySQL
kubectl apply -f todo-mysql.yml
kubectl get pods

# Step 4: Wait for pod to be ready
kubectl get pods -w
# Press Ctrl+C when STATUS is Running

# Step 5: Connect to MySQL
kubectl exec -it <pod-name> -- /bin/bash

# Inside the pod:
mysql -u root -p
# Password: octoberfest

# Create test data:
USE todo_db;
CREATE TABLE test (id INT, name VARCHAR(50));
INSERT INTO test VALUES (1, 'Hello');
SELECT * FROM test;
exit
exit
```

---

## Test Persistence

```bash
# Step 6: Delete the pod
kubectl get pods
kubectl delete pod <pod-name>

# Step 7: New pod is created, connect again
kubectl get pods
kubectl exec -it <new-pod-name> -- /bin/bash

mysql -u root -p
USE todo_db;
SELECT * FROM test;
# Data is still there! ✅
exit
exit
```

---

## Clean Up

```bash
kubectl delete -f todo-mysql.yml
kubectl delete -f pvc.yml
kubectl delete -f sc.yml
minikube stop
```

---

## Key Commands

```bash
kubectl get storageclass     # List StorageClasses
kubectl get sc               # Short form
kubectl get pvc              # List PersistentVolumeClaims
kubectl get pv               # List PersistentVolumes
```
