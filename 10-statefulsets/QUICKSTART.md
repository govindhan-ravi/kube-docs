# Chapter 10: Quick Step-by-Step

## 🚀 Start Cluster
```bash
minikube start
```

---

## Deploy MySQL StatefulSet

```bash
# Step 1: Create Secret
kubectl create secret generic mysqlpwd \
  --from-literal=password=octoberfest

# Step 2: Apply StatefulSet
kubectl apply -f manifests/todo-mysql.yml

# Step 3: Watch pods start in order
kubectl get pods -w
# Notice: mysql-0 starts first, then mysql-1, etc.
# Press Ctrl+C when ready

# Step 4: Verify StatefulSet
kubectl get statefulset
```

---

## Deploy MySQL with Operator (Advanced)

```bash
# Step 1: Install MySQL Operator CRDs
kubectl apply -f https://raw.githubusercontent.com/mysql/mysql-operator/trunk/deploy/deploy-crds.yaml

# Step 2: Deploy MySQL Operator
kubectl apply -f https://raw.githubusercontent.com/mysql/mysql-operator/trunk/deploy/deploy-operator.yaml

# Step 3: Wait for operator
kubectl get deployment mysql-operator --namespace mysql-operator

# Step 4: Deploy InnoDBCluster
kubectl apply -f manifests/inno.yml

# Step 5: Watch cluster start
kubectl get innodbcluster --watch
# Wait until STATUS shows "ONLINE"

# Step 6: Connect to primary
kubectl exec -it -c mysql todo-mysql-0 -- /bin/bash

mysql -u root -p
# Password: octoberfest
```

---

## Test Replication

```bash
# On mysql-0 (primary):
CREATE DATABASE testdb;
USE testdb;
CREATE TABLE users (id INT, name VARCHAR(50));
INSERT INTO users VALUES (1, 'Alice');

# Connect to mysql-1 (replica):
kubectl exec -it -c mysql todo-mysql-1 -- /bin/bash
mysql -u root -p
USE testdb;
SELECT * FROM users;
# Data is replicated! ✅
```

---

## Clean Up

```bash
kubectl delete -f manifests/inno.yml
kubectl delete -f manifests/todo-mysql.yml
kubectl delete secret mysqlpwd
minikube stop
```

---

## StatefulSet vs Deployment

| Feature | Deployment | StatefulSet |
|---------|------------|-------------|
| Pod Names | Random (nginx-abc123) | Ordered (mysql-0, mysql-1) |
| Startup | Parallel | Sequential |
| Storage | Shared | Unique per pod |
| Use Case | Stateless apps | Databases |
