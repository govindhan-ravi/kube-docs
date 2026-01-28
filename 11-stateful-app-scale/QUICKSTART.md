# Chapter 11: Quick Step-by-Step

## 🚀 Start Cluster
```bash
minikube start
```

---

## Deploy Complete Todo App

```bash
# Step 1: Install MySQL Operator
kubectl apply -f https://raw.githubusercontent.com/mysql/mysql-operator/trunk/deploy/deploy-crds.yaml
kubectl apply -f https://raw.githubusercontent.com/mysql/mysql-operator/trunk/deploy/deploy-operator.yaml

# Step 2: Wait for operator
kubectl get deployment mysql-operator -n mysql-operator

# Step 3: Deploy MySQL
kubectl apply -f manifests/todo-mysql.yml
kubectl get innodbcluster --watch
# Wait for ONLINE status

# Step 4: Setup database table
kubectl exec -it -c mysql todo-mysql-0 -- /bin/bash
mysql -u root -p
# Password: octoberfest

CREATE DATABASE IF NOT EXISTS todo_db;
USE todo_db;
CREATE TABLE IF NOT EXISTS Todo (
    task_id int NOT NULL AUTO_INCREMENT,
    task VARCHAR(255) NOT NULL,
    status VARCHAR(255),
    PRIMARY KEY (task_id)
);
exit
exit

# Step 5: Deploy API and Web
kubectl apply -f manifests/todo-app.yml

# Step 6: Start tunnel
minikube tunnel

# Step 7: Get URL (in another terminal)
minikube service todo-web --url
# Open URL in browser!
```

---

## Horizontal Pod Autoscaler

```bash
# Create HPA
kubectl autoscale deployment todo-api \
  --min=2 \
  --max=5 \
  --cpu-percent=80

# Check HPA
kubectl get hpa

# Watch scaling
kubectl get hpa -w
```

---

## Clean Up

```bash
kubectl delete -f manifests/todo-app.yml
kubectl delete -f manifests/todo-mysql.yml
minikube stop
```

---

## Architecture

```
Internet → LoadBalancer → todo-web (frontend)
                              ↓
                          ClusterIP → todo-api (backend)
                              ↓
                          ClusterIP → todo-mysql (database)
```
