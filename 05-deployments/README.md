# Chapter 5: Managing Workloads with Deployments

## 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Understand why we need Deployments instead of raw Pods
- Create and manage Deployments
- Scale applications up and down
- Understand ReplicaSets
- Use labels and selectors effectively

---

## 📚 Why Do We Need Deployments?

### The Problem with Raw Pods

In the last chapter, we created individual Pods. But in production, this has problems:

```
┌────────────────────────────────────────────────────────────────────────────┐
│  PROBLEM: Raw Pods Don't Self-Heal                                         │
│                                                                             │
│  1. You create a pod                                                        │
│     $ kubectl run nginx --image=nginx                                       │
│     ┌─────────────┐                                                         │
│     │   nginx     │  ← Running happily                                      │
│     └─────────────┘                                                         │
│                                                                             │
│  2. Pod crashes or node fails                                               │
│     ┌─────────────┐                                                         │
│     │   nginx     │  ← 💀 DEAD!                                             │
│     └─────────────┘                                                         │
│                                                                             │
│  3. Now what?                                                               │
│     ❌ Pod stays dead                                                       │
│     ❌ No automatic restart                                                 │
│     ❌ You have to manually recreate it                                     │
│     ❌ In production with 100s of pods? NIGHTMARE!                          │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

### The Solution: Deployments

A **Deployment** is a higher-level abstraction that:
- Manages Pods for you
- Automatically replaces failed Pods
- Allows easy scaling
- Enables rolling updates
- Keeps track of revision history

```
┌────────────────────────────────────────────────────────────────────────────┐
│  SOLUTION: Deployments Self-Heal                                            │
│                                                                             │
│  1. You create a Deployment (not a raw pod)                                │
│     $ kubectl create deployment nginx --image=nginx                         │
│                                                                             │
│  2. Deployment creates and manages pods                                     │
│     DEPLOYMENT                                                              │
│     ┌─────────────────────────────────────────────┐                        │
│     │  "I want 3 nginx pods running"              │                        │
│     │                                             │                        │
│     │  ┌───────┐  ┌───────┐  ┌───────┐          │                        │
│     │  │nginx-1│  │nginx-2│  │nginx-3│          │                        │
│     │  └───────┘  └───────┘  └───────┘          │                        │
│     └─────────────────────────────────────────────┘                        │
│                                                                             │
│  3. If a pod dies, Deployment notices and creates a new one                │
│     ┌───────┐  ┌───────┐  ┌───────┐                                       │
│     │nginx-1│  │nginx-2│  │  💀   │  ← Pod died                           │
│     └───────┘  └───────┘  └───────┘                                       │
│                      │                                                      │
│                      ▼                                                      │
│     ┌───────┐  ┌───────┐  ┌───────┐                                       │
│     │nginx-1│  │nginx-2│  │nginx-4│  ← New pod automatically created!     │
│     └───────┘  └───────┘  └───────┘                                       │
│                                                                             │
│  ✅ Self-healing!                                                          │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 How Deployments Work

A Deployment creates and manages a **ReplicaSet**, which in turn manages **Pods**.

```
┌───────────────────────────────────────────────────────────────────────────┐
│                                                                            │
│   ┌────────────────────────────────────────────────────────────────────┐  │
│   │                         DEPLOYMENT                                  │  │
│   │   Name: nginx-deployment                                           │  │
│   │   Desired Replicas: 3                                              │  │
│   │   Strategy: RollingUpdate                                          │  │
│   └────────────────────────────────────────────────────────────────────┘  │
│                              │                                             │
│                              │ creates & manages                           │
│                              ▼                                             │
│   ┌────────────────────────────────────────────────────────────────────┐  │
│   │                         REPLICASET                                  │  │
│   │   Name: nginx-deployment-abc123                                    │  │
│   │   Current Replicas: 3                                              │  │
│   │   Ready Replicas: 3                                                │  │
│   └────────────────────────────────────────────────────────────────────┘  │
│                              │                                             │
│                              │ creates & manages                           │
│                              ▼                                             │
│   ┌───────────────────────────────────────────────────────────────────┐   │
│   │                          PODS                                      │   │
│   │                                                                    │   │
│   │  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐    │   │
│   │  │ nginx-abc123-1  │ │ nginx-abc123-2  │ │ nginx-abc123-3  │    │   │
│   │  │                 │ │                 │ │                 │    │   │
│   │  │  ┌───────────┐  │ │  ┌───────────┐  │ │  ┌───────────┐  │    │   │
│   │  │  │   nginx   │  │ │  │   nginx   │  │ │  │   nginx   │  │    │   │
│   │  │  │ container │  │ │  │ container │  │ │  │ container │  │    │   │
│   │  │  └───────────┘  │ │  └───────────┘  │ │  └───────────┘  │    │   │
│   │  └─────────────────┘ └─────────────────┘ └─────────────────┘    │   │
│   └───────────────────────────────────────────────────────────────────┘   │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

### Why ReplicaSet in the Middle?

| Component | Responsibility |
|-----------|----------------|
| **Deployment** | High-level management (updates, rollbacks, strategy) |
| **ReplicaSet** | Maintains correct number of pod replicas |
| **Pods** | Actually run your containers |

**You typically only interact with Deployments.** The ReplicaSet is managed automatically.

---

## 🧪 Exercise 1: Create a Deployment Using kubectl

### Step 1: Start Minikube
```powershell
minikube start
```

### Step 2: Create a Deployment
```powershell
kubectl create deployment nginx-deploy --image=nginx --port=80
```

**Expected Output:**
```
deployment.apps/nginx-deploy created
```

### Step 3: Verify the Deployment
```powershell
kubectl get deployments
```

**Expected Output:**
```
NAME           READY   UP-TO-DATE   AVAILABLE   AGE
nginx-deploy   1/1     1            1           30s
```

| Column | Meaning |
|--------|---------|
| NAME | Deployment name |
| READY | Pods ready/desired |
| UP-TO-DATE | Pods with latest config |
| AVAILABLE | Pods available to serve |
| AGE | How long it's been running |

### Step 4: See the ReplicaSet
```powershell
kubectl get replicaset
```

Or the short form:
```powershell
kubectl get rs
```

**Expected Output:**
```
NAME                     DESIRED   CURRENT   READY   AGE
nginx-deploy-7c79c4bf97  1         1         1       1m
```

### Step 5: See the Pods
```powershell
kubectl get pods
```

**Expected Output:**
```
NAME                           READY   STATUS    RESTARTS   AGE
nginx-deploy-7c79c4bf97-x2hj5  1/1     Running   0          1m
```

Notice the naming pattern: `deployment-replicaset-pod`

### Step 6: Scale Up the Deployment
```powershell
kubectl scale deployment nginx-deploy --replicas=5
```

**Expected Output:**
```
deployment.apps/nginx-deploy scaled
```

### Step 7: Watch the Pods Scale
```powershell
kubectl get pods -w
```

You'll see new pods being created! Press Ctrl+C to stop watching.

```
NAME                           READY   STATUS              RESTARTS   AGE
nginx-deploy-7c79c4bf97-x2hj5  1/1     Running             0          2m
nginx-deploy-7c79c4bf97-abc12  0/1     ContainerCreating   0          5s
nginx-deploy-7c79c4bf97-def34  0/1     ContainerCreating   0          5s
nginx-deploy-7c79c4bf97-ghi56  0/1     ContainerCreating   0          5s
nginx-deploy-7c79c4bf97-jkl78  0/1     ContainerCreating   0          5s
nginx-deploy-7c79c4bf97-abc12  1/1     Running             0          10s
nginx-deploy-7c79c4bf97-def34  1/1     Running             0          12s
...
```

### Step 8: Scale Down
```powershell
kubectl scale deployment nginx-deploy --replicas=2
```

### Step 9: Test Self-Healing

Delete a pod manually:
```powershell
# Get the pod name first
kubectl get pods

# Delete one pod (use your actual pod name)
kubectl delete pod nginx-deploy-7c79c4bf97-x2hj5
```

Now watch what happens:
```powershell
kubectl get pods
```

A new pod was automatically created! 🎉

### Step 10: Clean Up
```powershell
kubectl delete deployment nginx-deploy
```

---

## 🧪 Exercise 2: Create a Deployment Using YAML

### Step 1: Generate a Template
```powershell
kubectl create deployment nginx --image=nginx --port=80 --replicas=3 -o yaml --dry-run=client > deployment.yml
```

This creates a template file without actually creating the deployment!

### Step 2: Review and Edit the YAML

Here's a complete, well-commented deployment manifest:

```yaml
# deployment.yml - NGINX Deployment with 5 replicas

apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
  labels:
    app: nginx
    tier: frontend
    environment: development
spec:
  # Number of pod replicas to maintain
  replicas: 5
  
  # How to find pods that belong to this deployment
  selector:
    matchLabels:
      app: nginx
  
  # Pod template - describes the pods to create
  template:
    metadata:
      labels:
        app: nginx       # Must match selector.matchLabels!
    spec:
      containers:
        - name: nginx
          image: nginx:1.25
          ports:
            - containerPort: 80
          resources:
            requests:
              memory: "64Mi"
              cpu: "100m"
            limits:
              memory: "128Mi"
              cpu: "200m"
```

### Understanding the YAML Structure

```
DEPLOYMENT
│
├── metadata         (info about the deployment)
│   ├── name
│   └── labels
│
└── spec             (desired state)
    ├── replicas     (how many pods)
    ├── selector     (how to find pods)
    │   └── matchLabels
    │
    └── template     (POD TEMPLATE)
        ├── metadata
        │   └── labels    ← Must match selector!
        └── spec
            └── containers
                ├── name
                ├── image
                ├── ports
                └── resources
```

### Step 3: Apply the Deployment
```powershell
kubectl apply -f deployment.yml
```

**Expected Output:**
```
deployment.apps/nginx-deployment created
```

### Step 4: Verify
```powershell
kubectl get deployments
kubectl get pods
```

**Expected Output:**
```
NAME               READY   UP-TO-DATE   AVAILABLE   AGE
nginx-deployment   5/5     5            5           30s

NAME                                READY   STATUS    RESTARTS   AGE
nginx-deployment-6b7f675859-2hxvp   1/1     Running   0          30s
nginx-deployment-6b7f675859-4kjn8   1/1     Running   0          30s
nginx-deployment-6b7f675859-7wrnm   1/1     Running   0          30s
nginx-deployment-6b7f675859-k9zwh   1/1     Running   0          30s
nginx-deployment-6b7f675859-qlxfm   1/1     Running   0          30s
```

---

## 🏷️ Labels and Selectors Deep Dive

Labels are crucial for Kubernetes to work. They're how Deployments find their Pods!

### What Are Labels?

Labels are key-value pairs attached to objects:

```yaml
labels:
  app: nginx           # What application is this?
  tier: frontend       # What tier? (frontend/backend/database)
  environment: prod    # What environment? (dev/staging/prod)
  version: v1.2.3      # What version?
  team: platform       # What team owns this?
```

### What Are Selectors?

Selectors find objects by their labels:

```yaml
# In a Deployment
selector:
  matchLabels:
    app: nginx         # "Find all pods with app=nginx"
```

### How They Work Together

```
DEPLOYMENT                              PODS
┌─────────────────────────┐            ┌─────────────────────────┐
│ selector:               │            │ labels:                 │
│   matchLabels:          │ ─────────▶ │   app: nginx    ✓ MATCH │
│     app: nginx          │            │   tier: frontend        │
└─────────────────────────┘            └─────────────────────────┘
                                       
                                       ┌─────────────────────────┐
                          ─────────X─▶ │ labels:                 │
                                       │   app: redis    ✗ NO    │
                                       │   tier: backend         │
                                       └─────────────────────────┘
```

### Using Labels with kubectl

```powershell
# Show labels for all pods
kubectl get pods --show-labels

# Filter pods by label
kubectl get pods -l app=nginx
kubectl get pods -l tier=frontend
kubectl get pods -l environment=development

# Multiple labels (AND logic)
kubectl get pods -l app=nginx,tier=frontend

# Not equal
kubectl get pods -l 'app!=redis'

# In set
kubectl get pods -l 'environment in (production, staging)'
```

---

## 📋 Deployment Commands Reference

### Creating
```powershell
# Create from command line
kubectl create deployment NAME --image=IMAGE

# Create from YAML
kubectl apply -f deployment.yml
```

### Viewing
```powershell
# List deployments
kubectl get deployments
kubectl get deploy              # Short form

# Detailed view
kubectl describe deployment NAME

# See YAML of existing deployment
kubectl get deployment NAME -o yaml
```

### Scaling
```powershell
# Scale to specific number
kubectl scale deployment NAME --replicas=5

# Scale using edit
kubectl edit deployment NAME
# (Change replicas value in editor)
```

### Updating
```powershell
# Update image
kubectl set image deployment/NAME container=IMAGE:TAG

# Edit directly
kubectl edit deployment NAME
```

### Deleting
```powershell
# Delete by name
kubectl delete deployment NAME

# Delete from file
kubectl delete -f deployment.yml
```

---

## 🔑 Key Takeaways

| Concept | Summary |
|---------|---------|
| **Deployment** | Manages ReplicaSets and Pods |
| **ReplicaSet** | Maintains desired number of pods |
| **Self-healing** | Deployments automatically replace failed pods |
| **Scaling** | Easy with `kubectl scale` |
| **Labels** | Key-value pairs for organization |
| **Selectors** | Find objects by labels |

---

## ✅ Chapter Summary

In this chapter, you learned:
1. ✅ Why we use Deployments instead of raw Pods
2. ✅ How Deployments, ReplicaSets, and Pods relate
3. ✅ Creating Deployments with kubectl and YAML
4. ✅ Scaling applications up and down
5. ✅ How labels and selectors work
6. ✅ Testing self-healing capabilities

---

## 📖 Next Chapter

In **Chapter 6**, we'll learn about Services - how to expose our Deployments to network traffic, both within the cluster and from the outside world.

➡️ [Go to Chapter 6: Using Kubernetes Services, Part 1](../06-services-part1/README.md)
