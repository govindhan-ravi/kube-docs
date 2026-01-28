# Chapter 8: Persistent Data and Storage

## 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Understand why data persistence matters in Kubernetes
- Explain PersistentVolumes, PersistentVolumeClaims, and StorageClasses
- Configure persistent storage for a database
- Verify that data survives pod restarts

---

## 📚 The Problem: Containers Are Ephemeral

By default, when a container is deleted, all its data is lost.

```
┌───────────────────────────────────────────────────────────────────────────┐
│  THE PROBLEM: Data Doesn't Survive Pod Restart                            │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  1. MySQL pod running with data                                           │
│     ┌─────────────────────────────────┐                                   │
│     │          MySQL Pod              │                                   │
│     │  ┌───────────────────────┐      │                                   │
│     │  │    Database: mydb     │      │                                   │
│     │  │    Table: users       │      │                                   │
│     │  │    1000 rows of data  │      │  ← Data stored in container      │
│     │  └───────────────────────┘      │                                   │
│     └─────────────────────────────────┘                                   │
│                                                                            │
│  2. Pod crashes or gets replaced                                          │
│     ┌─────────────────────────────────┐                                   │
│     │         💀 Pod Deleted          │                                   │
│     └─────────────────────────────────┘                                   │
│                                                                            │
│  3. New pod starts fresh                                                  │
│     ┌─────────────────────────────────┐                                   │
│     │         New MySQL Pod           │                                   │
│     │  ┌───────────────────────┐      │                                   │
│     │  │    Database: empty    │      │                                   │
│     │  │    No tables!         │      │  ← ALL DATA LOST! 😱             │
│     │  │    No data!           │      │                                   │
│     │  └───────────────────────┘      │                                   │
│     └─────────────────────────────────┘                                   │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 🔧 The Solution: Persistent Volumes

Kubernetes provides a storage abstraction that allows data to persist across pod restarts.

```
┌───────────────────────────────────────────────────────────────────────────┐
│  THE SOLUTION: Data Stored Externally                                     │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐ │
│  │                    PERSISTENT VOLUME                                 │ │
│  │                    (External Storage)                                 │ │
│  │                                                                       │ │
│  │  ┌───────────────────────────────────────────────────────────────┐  │ │
│  │  │  /var/lib/mysql/                                               │  │ │
│  │  │  ├── mydb/                                                     │  │ │
│  │  │  │   ├── users.ibd                                             │  │ │
│  │  │  │   └── ...                                                   │  │ │
│  │  │  └── ...                                                       │  │ │
│  │  └───────────────────────────────────────────────────────────────┘  │ │
│  │                                                                       │ │
│  │  ✅ Data persists even when pods are deleted!                        │ │
│  │                                                                       │ │
│  └──────────────────────────────────────────────────────────────────────┘ │
│                          │                                                 │
│                          ▼ mounted into                                    │
│  ┌──────────────────────────────────────────────────────────────────────┐ │
│  │                        POD                                            │ │
│  │  ┌────────────────────────────────────────────────────────────────┐ │ │
│  │  │  MySQL Container                                                │ │ │
│  │  │  Volume mounted at: /var/lib/mysql                             │ │ │
│  │  │                                                                 │ │ │
│  │  │  Container writes here → actually writes to Persistent Volume  │ │ │
│  │  └────────────────────────────────────────────────────────────────┘ │ │
│  └──────────────────────────────────────────────────────────────────────┘ │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 📊 The Persistence Pyramid

Different volume types offer different levels of durability:

```
                    ┌─────────────────────────┐
                    │   Cloud Provider        │  MOST DURABLE
                    │   Storage               │  ✓ Survives pod death
                    │   (AWS EBS, Azure Disk) │  ✓ Survives node failure
                    │   (GCE Persistent Disk) │  ✓ Replicated storage
                    └───────────┬─────────────┘
                                │
                    ┌───────────┴─────────────┐
                    │   Node-Mounted          │  DURABLE
                    │   Volumes               │  ✓ Survives pod death
                    │   (hostPath)            │  ✗ Lost if node fails
                    └───────────┬─────────────┘
                                │
                    ┌───────────┴─────────────┐
                    │   Pod-Level             │  EPHEMERAL
                    │   Volumes               │  ✓ Survives container restart
                    │   (emptyDir)            │  ✗ Lost when pod dies
                    └─────────────────────────┘  LEAST DURABLE
```

---

## 🏗️ Storage Architecture

Kubernetes storage involves three key resources:

```
┌───────────────────────────────────────────────────────────────────────────┐
│                     KUBERNETES STORAGE ARCHITECTURE                        │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  1. STORAGECLASS (SC)                                                      │
│     Defines HOW to provision storage                                       │
│     ┌───────────────────────────────────────────────────────────────────┐ │
│     │  StorageClass: "sc-local"                                         │ │
│     │  Provisioner: k8s.io/minikube-hostpath                           │ │
│     │  Reclaim Policy: Delete                                           │ │
│     └───────────────────────────────────────────────────────────────────┘ │
│                              │                                             │
│                              │ creates                                     │
│                              ▼                                             │
│  2. PERSISTENTVOLUME (PV)                                                  │
│     Actual storage resource in the cluster                                 │
│     ┌───────────────────────────────────────────────────────────────────┐ │
│     │  PersistentVolume: "pvc-abc123..."                                │ │
│     │  Capacity: 1Gi                                                     │ │
│     │  Access Mode: ReadWriteOnce                                        │ │
│     │  Status: Bound                                                     │ │
│     └───────────────────────────────────────────────────────────────────┘ │
│                              ▲                                             │
│                              │ binds to                                    │
│                              │                                             │
│  3. PERSISTENTVOLUMECLAIM (PVC)                                            │
│     A REQUEST for storage by a pod                                         │
│     ┌───────────────────────────────────────────────────────────────────┐ │
│     │  PersistentVolumeClaim: "tododb-claim"                            │ │
│     │  Request: 1Gi of storage                                           │ │
│     │  Access Mode: ReadWriteOnce                                        │ │
│     │  StorageClass: "sc-local"                                          │ │
│     └───────────────────────────────────────────────────────────────────┘ │
│                              ▲                                             │
│                              │ uses                                        │
│                              │                                             │
│  4. POD                                                                    │
│     ┌───────────────────────────────────────────────────────────────────┐ │
│     │  Pod: "todo-mysql"                                                 │ │
│     │  Volume: "todo-volume" from PVC "tododb-claim"                    │ │
│     │  Mount: /var/lib/mysql                                             │ │
│     └───────────────────────────────────────────────────────────────────┘ │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 📝 Understanding Each Resource

### StorageClass (SC)

The "recipe" for creating storage:

```yaml
# sc.yml - StorageClass for Minikube

apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: sc-local
provisioner: k8s.io/minikube-hostpath    # Who creates the storage
parameters: {}                            # Vendor-specific options
reclaimPolicy: Delete                     # What happens when PVC is deleted
volumeBindingMode: Immediate              # When to create the PV
allowVolumeExpansion: false               # Can we resize later?
```

**Reclaim Policies:**
| Policy | Behavior |
|--------|----------|
| `Delete` | PV is deleted when PVC is deleted (default for dynamic) |
| `Retain` | PV is kept but marked unavailable |
| `Recycle` | (Deprecated) Data is scrubbed, PV reused |

### PersistentVolumeClaim (PVC)

A "request" for storage:

```yaml
# pvc.yml - Request for 1Gi of storage

apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: tododb-claim
spec:
  storageClassName: sc-local              # Which StorageClass to use
  accessModes:
    - ReadWriteOnce                       # Access mode
  resources:
    requests:
      storage: 1Gi                        # How much storage we need
```

**Access Modes:**
| Mode | Short | Description |
|------|-------|-------------|
| `ReadWriteOnce` | RWO | Single node read/write (most common) |
| `ReadOnlyMany` | ROX | Multiple nodes read-only |
| `ReadWriteMany` | RWX | Multiple nodes read/write |
| `ReadWriteOncePod` | RWOP | Single pod read/write (K8s 1.22+) |

### PersistentVolume (PV)

The actual storage - usually created automatically by StorageClass:

```yaml
# PV is usually created automatically, but here's what it looks like:

apiVersion: v1
kind: PersistentVolume
metadata:
  name: pvc-abc123-def456
spec:
  capacity:
    storage: 1Gi
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Delete
  storageClassName: sc-local
  hostPath:                               # Minikube-specific
    path: /data/pvc-abc123-def456
```

---

## 🧪 Exercise: Deploy MySQL with Persistent Storage

Let's deploy a MySQL database with persistent storage!

### Step 1: Start Minikube
```powershell
minikube start
```

### Step 2: Create the StorageClass
```powershell
kubectl apply -f sc.yml
```

**Verify:**
```powershell
kubectl get storageclass
```

**Output:**
```
NAME                 PROVISIONER                RECLAIMPOLICY   AGE
sc-local             k8s.io/minikube-hostpath   Delete          10s
standard (default)   k8s.io/minikube-hostpath   Delete          5d
```

### Step 3: Create the PersistentVolumeClaim
```powershell
kubectl apply -f pvc.yml
```

**Verify:**
```powershell
kubectl get pvc
kubectl get pv
```

**Output:**
```
NAME           STATUS   VOLUME                                     CAPACITY   ACCESSMODES
tododb-claim   Bound    pvc-abc123-def456-ghi789                   1Gi        RWO

NAME                                       CAPACITY   ACCESSMODES   RECLAIMPOLICY   STATUS
pvc-abc123-def456-ghi789                   1Gi        RWO           Delete          Bound
```

Notice: PVC is "Bound" to a PV that was automatically created!

### Step 4: Deploy MySQL
```powershell
kubectl apply -f todo-mysql.yml
```

**Verify:**
```powershell
kubectl get pods
```

**Output:**
```
NAME                          READY   STATUS    RESTARTS   AGE
todo-mysql-6b7f675859-2hxvp   1/1     Running   0          30s
```

### Step 5: Connect to MySQL and Create Data
```powershell
# Get the pod name
kubectl get pods

# Connect to the pod
kubectl exec -it todo-mysql-6b7f675859-2hxvp -- /bin/bash
```

Inside the pod:
```bash
# Connect to MySQL
mysql -u root -p
# Enter password: octoberfest

# Use the database
USE todo_db;

# Create a test table
CREATE TABLE IF NOT EXISTS test_table (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

# Insert some data
INSERT INTO test_table (name) VALUES ('First Entry');
INSERT INTO test_table (name) VALUES ('Second Entry');
INSERT INTO test_table (name) VALUES ('Third Entry');

# Verify data
SELECT * FROM test_table;
```

**Output:**
```
+----+--------------+---------------------+
| id | name         | created_at          |
+----+--------------+---------------------+
|  1 | First Entry  | 2026-01-28 10:30:00 |
|  2 | Second Entry | 2026-01-28 10:30:05 |
|  3 | Third Entry  | 2026-01-28 10:30:10 |
+----+--------------+---------------------+
```

```bash
# Exit MySQL and the pod
exit
exit
```

### Step 6: Test Persistence - Delete the Pod!

```powershell
# Get the pod name
kubectl get pods

# Delete the pod (simulating a crash)
kubectl delete pod todo-mysql-6b7f675859-2hxvp

# Watch the new pod get created
kubectl get pods -w
```

A NEW pod is automatically created by the Deployment!

### Step 7: Verify Data Survived

```powershell
# Get the NEW pod name
kubectl get pods

# Connect to the NEW pod
kubectl exec -it todo-mysql-NEW-POD-ID -- /bin/bash

# Check if data survived
mysql -u root -p
USE todo_db;
SELECT * FROM test_table;
```

**Output:**
```
+----+--------------+---------------------+
| id | name         | created_at          |
+----+--------------+---------------------+
|  1 | First Entry  | 2026-01-28 10:30:00 |
|  2 | Second Entry | 2026-01-28 10:30:05 |
|  3 | Third Entry  | 2026-01-28 10:30:10 |
+----+--------------+---------------------+
```

🎉 **DATA SURVIVED!** The pod was replaced, but the data persists!

### Step 8: Clean Up
```powershell
kubectl delete -f todo-mysql.yml
kubectl delete -f pvc.yml
kubectl delete -f sc.yml
minikube stop
```

---

## 📝 Complete YAML Files

**File: `sc.yml`**
```yaml
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: sc-local
provisioner: k8s.io/minikube-hostpath
parameters: {}
reclaimPolicy: Delete
volumeBindingMode: Immediate
allowVolumeExpansion: false
```

**File: `pvc.yml`**
```yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: tododb-claim
spec:
  storageClassName: sc-local
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
```

**File: `todo-mysql.yml`**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: todo-mysql
  labels:
    app: todo-mysql
spec:
  replicas: 1
  selector:
    matchLabels:
      app: todo-mysql
  template:
    metadata:
      labels:
        app: todo-mysql
    spec:
      volumes:
        - name: todo-volume
          persistentVolumeClaim:
            claimName: tododb-claim       # Reference to PVC
      containers:
        - name: todo-mysql
          image: mysql:8
          ports:
            - containerPort: 3306
          env:
            - name: MYSQL_ROOT_PASSWORD
              value: "octoberfest"        # ⚠️ NOT secure! Use Secrets instead
            - name: MYSQL_DATABASE
              value: "todo_db"
          volumeMounts:
            - mountPath: "/var/lib/mysql" # Where MySQL stores data
              name: todo-volume           # Reference to volume above
```

---

## ⚠️ Should You Run Databases on Kubernetes?

| Pros | Cons |
|------|------|
| ✅ Unified management | ❌ Added complexity |
| ✅ Same deployment workflow | ❌ Stateful != ephemeral mindset |
| ✅ Portable across clouds | ❌ Performance considerations |
| ✅ Native K8s features | ❌ Backup/recovery complexity |

**Recommendations:**
1. **Small/Dev**: Run databases in K8s (like we did here)
2. **Production**: Consider managed databases (RDS, Cloud SQL)
3. **Hybrid**: Use K8s for app, managed service for database

---

## 🔑 Key Takeaways

| Concept | Summary |
|---------|---------|
| **Problem** | Container data is ephemeral |
| **Solution** | Use PersistentVolumes for durable storage |
| **StorageClass** | Template for creating storage |
| **PVC** | Request for storage by a pod |
| **PV** | Actual storage resource |
| **Dynamic Provisioning** | SC automatically creates PVs for PVCs |

---

## ✅ Chapter Summary

In this chapter, you learned:
1. ✅ Why persistent storage matters
2. ✅ The three storage resources (SC, PV, PVC)
3. ✅ Access modes and reclaim policies
4. ✅ Deployed MySQL with persistent storage
5. ✅ Verified data survives pod deletion

---

## 📖 Next Chapter

In **Chapter 9**, we'll learn about Kubernetes Secrets - how to securely manage sensitive data like passwords and API keys.

➡️ [Go to Chapter 9: Secrets with Environment Variables and Volume Mounts](../09-secrets/README.md)
