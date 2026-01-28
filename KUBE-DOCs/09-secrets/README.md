# Chapter 9: Secrets with Environment Variables and Volume Mounts

## 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Understand Kubernetes Secrets and their limitations
- Create Secrets using kubectl and YAML
- Use Secrets as environment variables
- Mount Secrets as volume files
- Understand Secret security considerations

---

## 📚 The Problem: Hardcoded Passwords

In Chapter 8, we hardcoded the MySQL password:

```yaml
# ❌ BAD: Password in plain text!
env:
  - name: MYSQL_ROOT_PASSWORD
    value: "octoberfest"      # Anyone can see this!
```

**Problems:**
- Passwords visible in YAML files
- Secrets committed to Git
- No access control
- Can't rotate credentials easily

---

## 🔧 The Solution: Kubernetes Secrets

**Secrets** are Kubernetes objects that store sensitive data:

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         KUBERNETES SECRETS                                 │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐ │
│  │                        SECRET                                        │ │
│  │                        Name: mysqlpwd                                │ │
│  │                                                                      │ │
│  │  ┌────────────────────────────────────────────────────────────────┐ │ │
│  │  │  Data:                                                          │ │ │
│  │  │    password: b2N0b2JlcmZlc3Q=  (base64 encoded)                │ │ │
│  │  │                                                                 │ │ │
│  │  │  Decoded: octoberfest                                           │ │ │
│  │  └────────────────────────────────────────────────────────────────┘ │ │
│  │                                                                      │ │
│  └──────────────────────────────────────────────────────────────────────┘ │
│                    │                               │                       │
│                    │                               │                       │
│      ┌─────────────┴───────────┐    ┌─────────────┴───────────┐          │
│      ▼                         │    ▼                         │          │
│  Option 1: Environment Var    │    Option 2: Volume Mount     │          │
│  ┌────────────────────────────┐    ┌────────────────────────────┐        │
│  │ Pod                        │    │ Pod                        │        │
│  │ env:                       │    │ volumeMounts:              │        │
│  │   MYSQL_ROOT_PASSWORD=     │    │   /secrets/password        │        │
│  │   octoberfest              │    │                            │        │
│  └────────────────────────────┘    └────────────────────────────┘        │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## ⚠️ Important Security Warning

> **Secrets are NOT encrypted by default!**
>
> Base64 encoding ≠ encryption. Anyone with cluster access can decode them.

```powershell
# Base64 is NOT secure!
echo 'b2N0b2JlcmZlc3Q=' | base64 --decode
# Output: octoberfest
```

**For production:**
- Enable Secret encryption at rest
- Use external secret managers (HashiCorp Vault, AWS Secrets Manager)
- Use RBAC to control access
- Consider SealedSecrets or ExternalSecrets operators

---

## 🔐 Secret Types

| Type | Use Case |
|------|----------|
| `Opaque` | Generic key-value pairs (default) |
| `kubernetes.io/service-account-token` | Service account credentials |
| `kubernetes.io/dockercfg` | Docker registry auth (~/.dockercfg) |
| `kubernetes.io/dockerconfigjson` | Docker registry auth (~/.docker/config.json) |
| `kubernetes.io/basic-auth` | Username/password pairs |
| `kubernetes.io/ssh-auth` | SSH private keys |
| `kubernetes.io/tls` | TLS certificates |

---

## 🧪 Exercise 1: Create a Secret with kubectl

### Step 1: Start Minikube
```powershell
minikube start
```

### Step 2: Create a Secret
```powershell
kubectl create secret generic mysqlpwd \
  --from-literal=password=octoberfest
```

**What this does:**
- Creates a Secret named `mysqlpwd`
- Type is `Opaque` (generic)
- Contains key `password` with value `octoberfest`

### Step 3: Verify the Secret
```powershell
kubectl get secrets
```

**Output:**
```
NAME       TYPE     DATA   AGE
mysqlpwd   Opaque   1      10s
```

### Step 4: View Secret Details
```powershell
kubectl describe secret mysqlpwd
```

**Output:**
```
Name:         mysqlpwd
Namespace:    default
Type:         Opaque

Data
====
password:  11 bytes
```

Notice: The actual value is NOT shown for security!

### Step 5: View the Secret YAML
```powershell
kubectl get secret mysqlpwd -o yaml
```

**Output:**
```yaml
apiVersion: v1
kind: Secret
metadata:
  name: mysqlpwd
  namespace: default
type: Opaque
data:
  password: b2N0b2JlcmZlc3Q=    # Base64 encoded!
```

### Step 6: Decode the Secret (Manual)
```powershell
# Get just the encoded value
kubectl get secret mysqlpwd -o jsonpath='{.data.password}'

# Decode it (Bash/Linux/Mac)
echo 'b2N0b2JlcmZlc3Q=' | base64 --decode

# Decode it (PowerShell)
[System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String("b2N0b2JlcmZlc3Q="))
```

---

## 🧪 Exercise 2: Create a Secret with YAML

### Step 1: Encode Your Value
```powershell
# Bash/Linux/Mac
echo -n 'octoberfest' | base64
# Output: b2N0b2JlcmZlc3Q=

# PowerShell
[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("octoberfest"))
# Output: b2N0b2JlcmZlc3Q=
```

### Step 2: Create Secret YAML
```yaml
# secret.yml
apiVersion: v1
kind: Secret
metadata:
  name: mysqlpwd
type: Opaque
data:
  password: b2N0b2JlcmZlc3Q=    # Base64 encoded value
```

### Step 3: Apply the Secret
```powershell
kubectl apply -f secret.yml
```

---

## 📝 Using Secrets in Pods

### Method 1: Environment Variables

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: todo-mysql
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
      containers:
        - name: todo-mysql
          image: mysql:8
          env:
            # 👇 Reference the Secret!
            - name: MYSQL_ROOT_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: mysqlpwd      # Secret name
                  key: password       # Key within the Secret
            - name: MYSQL_DATABASE
              value: "todo_db"
```

**How it works:**
- Container environment variable `MYSQL_ROOT_PASSWORD` 
- Gets its value from Secret `mysqlpwd`, key `password`
- Value is automatically decoded (not base64)

### Method 2: Volume Mounts

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: my-app
spec:
  replicas: 1
  selector:
    matchLabels:
      app: my-app
  template:
    metadata:
      labels:
        app: my-app
    spec:
      containers:
        - name: my-app
          image: my-image
          volumeMounts:
            # 👇 Mount the secret as a file
            - name: secrets
              mountPath: "/app/secrets"
              readOnly: true
      volumes:
        # 👇 Define the secret volume
        - name: secrets
          secret:
            secretName: mysqlpwd
            defaultMode: 0400      # Read-only for owner
```

**Result:**
- File `/app/secrets/password` is created in the container
- File contains the decoded value: `octoberfest`
- File permissions: read-only (0400)

---

## 🧪 Exercise 3: Deploy MySQL with Secrets

### Step 1: Create the Secret (if not exists)
```powershell
kubectl create secret generic mysqlpwd \
  --from-literal=password=octoberfest
```

### Step 2: Apply the Complete Deployment

**File: `manifests/todo-mysql.yml`**
```yaml
---
# StorageClass
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: sc-local
provisioner: k8s.io/minikube-hostpath
reclaimPolicy: Delete
volumeBindingMode: Immediate

---
# Headless Service for StatefulSet
apiVersion: v1
kind: Service
metadata:
  name: todo-mysql
  labels:
    app: todo-mysql
spec:
  type: ClusterIP
  selector:
    app: todo-mysql
  ports:
    - port: 3306
      protocol: TCP
  clusterIP: "None"

---
# StatefulSet
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: todo-mysql
spec:
  selector:
    matchLabels:
      app: todo-mysql
  serviceName: todo-mysql
  replicas: 1
  template:
    metadata:
      labels:
        app: todo-mysql
    spec:
      terminationGracePeriodSeconds: 10
      containers:
        - name: todo-mysql
          image: mysql:8
          ports:
            - containerPort: 3306
              name: mysql
          env:
            # 👇 Password from Secret!
            - name: MYSQL_ROOT_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: mysqlpwd
                  key: password
            - name: MYSQL_DATABASE
              value: "todo_db"
          volumeMounts:
            - mountPath: /var/lib/mysql
              name: todo-volume
  volumeClaimTemplates:
    - metadata:
        name: todo-volume
      spec:
        storageClassName: sc-local
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi
```

### Step 3: Apply
```powershell
kubectl apply -f manifests/todo-mysql.yml
```

### Step 4: Verify
```powershell
kubectl get pods
kubectl get statefulset
```

### Step 5: Connect and Test
```powershell
kubectl exec -it todo-mysql-0 -- /bin/bash

mysql -u root -p
# Enter password: octoberfest (from Secret!)
```

---

## 🧪 Exercise 4: Mount Secrets as Files

Let's create an app that reads secrets from a mounted file.

**File: `5min-dbcheck/index.js`**
```javascript
var mysql = require('mysql2');
var fs = require('fs');

// Read password from mounted Secret volume
const MYSQLPWD = fs.readFileSync("secrets/password", 'utf8');

var con = mysql.createConnection({
    host: "todo-mysql",
    user: "root",
    password: `${MYSQLPWD}`
});

// Check connection every 5 minutes
var minutes = 5;
var interval = minutes * 60 * 1000;

setInterval(function() {
    console.log("Performing 5 minute check...");
    con.connect(function(err) {
        if (err) throw err;
        console.log("Connected!");
    });
}, interval);
```

**File: `manifests/5min-dbcheck.yml`**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: 5min-dbcheck
  labels:
    app: 5min-dbcheck
spec:
  replicas: 1
  selector:
    matchLabels:
      app: 5min-dbcheck
  template:
    metadata:
      labels:
        app: 5min-dbcheck
    spec:
      containers:
        - name: 5min-dbcheck
          image: ericgregory/5min-dbcheck:latest
          volumeMounts:
            # 👇 Mount secrets as files
            - name: secrets
              mountPath: "/usr/src/app/secrets"
      volumes:
        # 👇 Volume from Secret
        - name: secrets
          secret:
            secretName: mysqlpwd
            defaultMode: 0400    # File permissions
```

**Apply:**
```powershell
kubectl apply -f manifests/5min-dbcheck.yml
```

---

## 📊 Environment Variables vs Volume Mounts

| Aspect | Environment Variables | Volume Mounts |
|--------|----------------------|---------------|
| **Updates** | Pod restart required | Updates automatically |
| **Access** | Direct variable access | Read file from disk |
| **Size** | Small values only | Larger files OK |
| **Structure** | Flat key-value | Can have subdirectories |
| **Security** | Visible in pod spec | Hidden in filesystem |

---

## 🧹 Clean Up
```powershell
kubectl delete -f manifests/5min-dbcheck.yml
kubectl delete -f manifests/todo-mysql.yml
kubectl delete secret mysqlpwd
minikube stop
```

---

## 🔑 Key Takeaways

| Concept | Summary |
|---------|---------|
| **Secrets** | Store sensitive data (passwords, keys, tokens) |
| **Base64** | Encoding, NOT encryption |
| **secretKeyRef** | Reference secret in environment variables |
| **Volume mount** | Mount secrets as files |
| **Production** | Use proper secret management tools |

---

## ✅ Chapter Summary

In this chapter, you learned:
1. ✅ Why Secrets are needed (no hardcoded passwords)
2. ✅ Created Secrets with kubectl and YAML
3. ✅ Used Secrets as environment variables
4. ✅ Mounted Secrets as volume files
5. ✅ Understood Secret security limitations

---

## 📖 Next Chapter

In **Chapter 10**, we'll learn about StatefulSets, Custom Resources, and Operators - advanced patterns for running stateful applications.

➡️ [Go to Chapter 10: StatefulSets, Custom Resources, and Operators](../10-statefulsets/README.md)
