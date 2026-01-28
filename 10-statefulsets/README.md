# Chapter 10: StatefulSets, Custom Resources, and Operators

## 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Understand the difference between Deployments and StatefulSets
- Deploy stateful applications with StatefulSets
- Understand Custom Resource Definitions (CRDs)
- Use Operators to manage complex applications

---

## 📚 The Problem: Deployments Don't Work for Databases

Deployments treat all pods as **identical and interchangeable**. But databases need:

```
┌───────────────────────────────────────────────────────────────────────────┐
│  DEPLOYMENT: All Pods Are Identical                                       │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                      │
│   │ nginx-abc12 │  │ nginx-def34 │  │ nginx-ghi56 │                      │
│   │             │  │             │  │             │                      │
│   │  Identical! │  │  Identical! │  │  Identical! │                      │
│   └─────────────┘  └─────────────┘  └─────────────┘                      │
│                                                                            │
│   ✅ Great for stateless apps (web servers)                               │
│   ❌ Bad for databases (need unique identity)                             │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────┐
│  STATEFULSET: Each Pod Has Unique Identity                                │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                      │
│   │   mysql-0   │  │   mysql-1   │  │   mysql-2   │                      │
│   │   PRIMARY   │  │   REPLICA   │  │   REPLICA   │                      │
│   │   (unique)  │  │   (unique)  │  │   (unique)  │                      │
│   └─────────────┘  └─────────────┘  └─────────────┘                      │
│                                                                            │
│   ✅ Stable network identity (mysql-0.mysql.default.svc)                  │
│   ✅ Ordered startup (0 first, then 1, then 2)                            │
│   ✅ Unique storage per pod                                               │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 🔧 StatefulSet vs Deployment

| Feature | Deployment | StatefulSet |
|---------|------------|-------------|
| **Pod Names** | Random suffix (nginx-abc123) | Ordinal index (mysql-0, mysql-1) |
| **Pod Identity** | Interchangeable | Unique and stable |
| **Startup Order** | Parallel (all at once) | Sequential (0, then 1, then 2) |
| **Shutdown Order** | Parallel | Reverse sequential (2, then 1, then 0) |
| **Storage** | Shared PVC | Unique PVC per pod |
| **DNS** | Random | Predictable (pod-0.service.namespace) |
| **Use Case** | Stateless apps | Databases, Kafka, Zookeeper |

---

## 🌐 StatefulSet Networking

Each pod gets a **predictable DNS name**:

```
┌───────────────────────────────────────────────────────────────────────────┐
│  StatefulSet DNS Names                                                     │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   StatefulSet: todo-mysql                                                  │
│   Headless Service: todo-mysql                                             │
│   Namespace: default                                                       │
│                                                                            │
│   Pod DNS Names:                                                           │
│   ─────────────                                                            │
│   • todo-mysql-0.todo-mysql.default.svc.cluster.local                     │
│   • todo-mysql-1.todo-mysql.default.svc.cluster.local                     │
│   • todo-mysql-2.todo-mysql.default.svc.cluster.local                     │
│                                                                            │
│   You can connect to specific pods:                                        │
│   mysql -h todo-mysql-0.todo-mysql  # Connect to primary                  │
│   mysql -h todo-mysql-1.todo-mysql  # Connect to replica 1                │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 📦 StatefulSet Storage

Each pod gets its own PersistentVolumeClaim:

```
┌───────────────────────────────────────────────────────────────────────────┐
│  StatefulSet Storage (volumeClaimTemplates)                               │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   StatefulSet creates unique PVC for each pod:                            │
│                                                                            │
│   ┌─────────────┐     ┌─────────────────────┐     ┌─────────────┐        │
│   │  mysql-0    │ ──▶ │ data-todo-mysql-0   │ ──▶ │    PV-0     │        │
│   └─────────────┘     │ (PVC)               │     └─────────────┘        │
│                       └─────────────────────┘                             │
│                                                                            │
│   ┌─────────────┐     ┌─────────────────────┐     ┌─────────────┐        │
│   │  mysql-1    │ ──▶ │ data-todo-mysql-1   │ ──▶ │    PV-1     │        │
│   └─────────────┘     │ (PVC)               │     └─────────────┘        │
│                       └─────────────────────┘                             │
│                                                                            │
│   ┌─────────────┐     ┌─────────────────────┐     ┌─────────────┐        │
│   │  mysql-2    │ ──▶ │ data-todo-mysql-2   │ ──▶ │    PV-2     │        │
│   └─────────────┘     │ (PVC)               │     └─────────────┘        │
│                       └─────────────────────┘                             │
│                                                                            │
│   ✅ Each pod has its own isolated storage                                │
│   ✅ Data persists even if pod is replaced                                │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 📝 StatefulSet YAML Anatomy

```yaml
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: todo-mysql
spec:
  # 1. Service name for DNS
  serviceName: todo-mysql      # Required! Links to headless service
  
  # 2. Number of pods
  replicas: 3
  
  # 3. Pod selector
  selector:
    matchLabels:
      app: todo-mysql
  
  # 4. Pod template
  template:
    metadata:
      labels:
        app: todo-mysql
    spec:
      containers:
        - name: mysql
          image: mysql:8
          ports:
            - containerPort: 3306
          volumeMounts:
            - name: data
              mountPath: /var/lib/mysql
  
  # 5. Volume Claim Templates (unique PVC per pod)
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        storageClassName: sc-local
        resources:
          requests:
            storage: 1Gi
```

### Headless Service (Required for StatefulSet)

```yaml
apiVersion: v1
kind: Service
metadata:
  name: todo-mysql
spec:
  clusterIP: None        # <-- Headless! No load balancing
  selector:
    app: todo-mysql
  ports:
    - port: 3306
```

---

## 🧪 Exercise 1: Deploy MySQL StatefulSet

### Step 1: Start Minikube
```bash
minikube start
```

### Step 2: Create Secret
```bash
kubectl create secret generic mysqlpwd \
  --from-literal=password=octoberfest
```

### Step 3: Apply StatefulSet
```bash
kubectl apply -f manifests/todo-mysql.yml
```

### Step 4: Watch Ordered Startup
```bash
kubectl get pods -w
```

**Notice the order:** mysql-0 starts first, then mysql-1, then mysql-2!

### Step 5: Verify StatefulSet
```bash
kubectl get statefulset
kubectl get pods
kubectl get pvc
```

### Step 6: Connect to Primary
```bash
kubectl exec -it todo-mysql-0 -- /bin/bash
mysql -u root -p
# Password: octoberfest
```

---

## 🔌 Custom Resources and Operators

### What is a Custom Resource Definition (CRD)?

CRDs let you **extend the Kubernetes API** with new resource types:

```
┌───────────────────────────────────────────────────────────────────────────┐
│  Built-in Resources vs Custom Resources                                   │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   BUILT-IN RESOURCES (come with Kubernetes):                              │
│   • Pod                                                                    │
│   • Deployment                                                             │
│   • Service                                                                │
│   • StatefulSet                                                            │
│                                                                            │
│   CUSTOM RESOURCES (you define them):                                      │
│   • InnoDBCluster        (MySQL clusters)                                  │
│   • PostgresCluster      (PostgreSQL clusters)                             │
│   • Certificate          (TLS certificates)                                 │
│   • Anything you want!                                                     │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

### What is an Operator?

An **Operator** is a controller that manages a custom resource:

```
┌───────────────────────────────────────────────────────────────────────────┐
│  How Operators Work                                                        │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   1. You create a Custom Resource:                                         │
│      kind: InnoDBCluster                                                   │
│      spec:                                                                 │
│        instances: 3                                                        │
│                                                                            │
│   2. Operator watches for InnoDBCluster resources                          │
│                                                                            │
│   3. Operator automatically creates:                                       │
│      • StatefulSet with 3 MySQL pods                                       │
│      • Headless Service for DNS                                            │
│      • ConfigMaps for configuration                                        │
│      • Secrets for credentials                                             │
│      • Sets up replication between nodes                                   │
│                                                                            │
│   4. Operator continuously monitors and maintains:                         │
│      • Handles failover if primary dies                                    │
│      • Manages backups                                                     │
│      • Performs version upgrades                                           │
│                                                                            │
│   Like having a DBA running 24/7! 🤖                                       │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 🧪 Exercise 2: Deploy MySQL with Operator

### Step 1: Install MySQL Operator CRDs
```bash
kubectl apply -f https://raw.githubusercontent.com/mysql/mysql-operator/trunk/deploy/deploy-crds.yaml
```

### Step 2: Deploy MySQL Operator
```bash
kubectl apply -f https://raw.githubusercontent.com/mysql/mysql-operator/trunk/deploy/deploy-operator.yaml
```

### Step 3: Verify Operator
```bash
kubectl get deployment mysql-operator --namespace mysql-operator
```

### Step 4: Create InnoDBCluster
```bash
kubectl apply -f manifests/inno.yml
```

**File: `manifests/inno.yml`**
```yaml
---
apiVersion: v1
kind: Secret
metadata:
  name: mysqlpwd
data:
  rootHost: JQ==                    # %
  rootPassword: b2N0b2JlcmZlc3Q=    # octoberfest
  rootUser: cm9vdA==                # root

---
apiVersion: mysql.oracle.com/v2
kind: InnoDBCluster
metadata:
  name: todo-mysql
spec:
  secretName: mysqlpwd
  instances: 3                       # 3 MySQL replicas
  router:
    instances: 1                     # MySQL Router for load balancing
  tlsUseSelfSigned: true
```

### Step 5: Watch Cluster Start
```bash
kubectl get innodbcluster --watch
```

Wait until STATUS shows "ONLINE" (may take a few minutes)

### Step 6: Connect to Primary
```bash
kubectl exec -it -c mysql todo-mysql-0 -- /bin/bash
mysql -u root -p
# Password: octoberfest
```

### Step 7: Test Replication
```sql
-- On primary (todo-mysql-0)
CREATE DATABASE testdb;
USE testdb;
CREATE TABLE users (id INT, name VARCHAR(50));
INSERT INTO users VALUES (1, 'Alice'), (2, 'Bob');
```

```bash
# Connect to replica
kubectl exec -it -c mysql todo-mysql-1 -- /bin/bash
mysql -u root -p

# Check if data replicated
USE testdb;
SELECT * FROM users;
# Data should be there!
```

---

## 🔑 Key Takeaways

| Concept | Summary |
|---------|---------|
| **StatefulSet** | For apps needing stable identity & storage |
| **Headless Service** | Required for StatefulSet DNS |
| **volumeClaimTemplates** | Creates unique PVC per pod |
| **Ordered Operations** | Pods start/stop in order |
| **CRD** | Custom Resource Definition (extend API) |
| **Operator** | Controller for custom resources |

---

## ✅ Chapter Summary

In this chapter, you learned:
1. ✅ Difference between Deployment and StatefulSet
2. ✅ StatefulSet features (identity, ordering, storage)
3. ✅ Deployed MySQL with StatefulSet
4. ✅ What CRDs and Operators are
5. ✅ Used MySQL Operator to deploy a cluster

---

## 📖 Next Chapter

In **Chapter 11**, we'll deploy a complete stateful web application at scale with all components working together.

➡️ [Go to Chapter 11: A Stateful Web App at Scale](../11-stateful-app-scale/README.md)
