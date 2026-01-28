# Chapter 4: Meet the Kubernetes API

## 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Understand how the Kubernetes API works
- Explain what a Pod is and why it matters
- Create Pods using kubectl commands
- Create Pods using YAML manifest files
- Use kubectl explain to learn about resources

---

## 📚 Understanding the Kubernetes API

### What is the Kubernetes API?

Everything in Kubernetes is accessed through its **REST API**. When you run `kubectl get pods`, here's what actually happens:

```
┌────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│  You type:                                                                  │
│  $ kubectl get pods                                                         │
│          │                                                                  │
│          ▼                                                                  │
│  ┌─────────────┐                                                            │
│  │   kubectl   │ ──────▶ HTTP GET request ──────▶ ┌─────────────────────┐  │
│  │   (client)  │                                   │   KUBE-API-SERVER   │  │
│  └─────────────┘ ◀────── JSON response  ◀──────── │   (REST API)        │  │
│          │                                         └─────────────────────┘  │
│          ▼                                                                  │
│  Output:                                                                    │
│  NAME        READY   STATUS    RESTARTS   AGE                              │
│  nginx-xxx   1/1     Running   0          5m                               │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

### API Resources

In Kubernetes, everything is a **resource**. Resources are defined types that you can create, read, update, and delete.

```powershell
# See ALL available resource types
kubectl api-resources
```

**Common API Resources:**
| Resource | Short Name | Description |
|----------|------------|-------------|
| pods | po | Smallest deployable unit |
| services | svc | Network endpoint for pods |
| deployments | deploy | Manages ReplicaSets and Pods |
| configmaps | cm | Configuration storage |
| secrets | - | Sensitive data storage |
| namespaces | ns | Virtual clusters |
| nodes | no | Cluster machines |

### Resource Types vs Resource Instances

This is an important distinction:

```
┌────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│   RESOURCE TYPE (Abstract concept)    RESOURCE INSTANCES (Real objects)    │
│   ───────────────────────────────    ──────────────────────────────────    │
│                                                                             │
│   Pod (capital P)           ──▶      nginx-abc123                          │
│   (the idea of a Pod)                mysql-def456                          │
│                                      redis-ghi789                          │
│                                      (actual running pods)                 │
│                                                                             │
│   Deployment (capital D)    ──▶      web-frontend                          │
│   (the idea of a Deployment)         api-backend                           │
│                                      cache-layer                           │
│                                      (actual deployments)                  │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

**Convention:**
- **Capital letters** = Resource Type (Pod, Deployment, Service)
- **Lowercase** = Resource instance (my nginx pod, the api service)

---

## 🔷 The Pod: Kubernetes' Fundamental Unit

### What is a Pod?

> A **Pod** is the smallest deployable unit in Kubernetes. It's a group of one or more containers that share storage and network.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                               POD                                            │
│                        (IP: 10.244.0.5)                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌───────────────────────────────────────────────────────────────────┐    │
│   │                     SHARED RESOURCES                               │    │
│   │   • Network namespace (same IP, can use localhost)                │    │
│   │   • Storage volumes                                               │    │
│   │   • IPC namespace                                                 │    │
│   └───────────────────────────────────────────────────────────────────┘    │
│                                                                              │
│   ┌─────────────────────────┐       ┌─────────────────────────┐           │
│   │      CONTAINER 1        │       │      CONTAINER 2        │           │
│   │      (main app)         │       │      (sidecar)          │           │
│   ├─────────────────────────┤       ├─────────────────────────┤           │
│   │  • nginx                │       │  • log-collector        │           │
│   │  • Port 80              │       │  • Port 9000            │           │
│   │                         │       │                         │           │
│   └─────────────────────────┘       └─────────────────────────┘           │
│                                                                              │
│   Container 1 can reach Container 2 at localhost:9000                       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Why Pods (not just containers)?

| Without Pods | With Pods |
|--------------|-----------|
| Each container gets random IP | Pod gets stable IP |
| Containers can't share storage easily | Containers share volumes |
| No grouping for related containers | Sidecar pattern is easy |
| Networking between containers is complex | localhost works |

### Pod Lifecycle

```
┌────────┐    ┌─────────┐    ┌─────────┐    ┌───────────┐    ┌────────────┐
│Pending │───▶│Creating │───▶│ Running │───▶│Succeeded/ │───▶│  Deleted   │
│        │    │         │    │         │    │  Failed   │    │            │
└────────┘    └─────────┘    └─────────┘    └───────────┘    └────────────┘
     │             │              │               │
     │             │              │               │
   Waiting     Pulling         Active          Completed
   to be       image,         and              or
   scheduled   starting       serving          crashed
```

### How Many Containers Per Pod?

**Best Practice: One container per pod** (in most cases)

```
✅ GOOD: Single container pods

┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│    Pod 1    │  │    Pod 2    │  │    Pod 3    │
│  ┌───────┐  │  │  ┌───────┐  │  │  ┌───────┐  │
│  │ nginx │  │  │  │ mysql │  │  │  │ redis │  │
│  └───────┘  │  │  └───────┘  │  │  └───────┘  │
└─────────────┘  └─────────────┘  └─────────────┘

✅ ALSO GOOD: Tightly coupled containers (sidecar pattern)

┌─────────────────────────────────────┐
│              Pod                    │
│  ┌───────────┐  ┌───────────────┐  │
│  │    app    │  │  log-shipper  │  │
│  │  (main)   │  │   (sidecar)   │  │
│  └───────────┘  └───────────────┘  │
└─────────────────────────────────────┘

❌ BAD: Unrelated containers in same pod

┌─────────────────────────────────────┐
│              Pod                    │
│  ┌───────┐ ┌───────┐ ┌───────┐    │
│  │ nginx │ │ mysql │ │ redis │    │ ← Don't do this!
│  └───────┘ └───────┘ └───────┘    │
└─────────────────────────────────────┘
```

**When to use multiple containers:**
- Sidecar containers (logging, monitoring)
- Init containers (setup before main app)
- Adapter pattern (data transformation)

---

## 🧪 Exercise 1: Create a Pod Using kubectl

Let's create our first pod step by step!

### Step 1: Start Minikube
```powershell
minikube start
```

### Step 2: Create a Pod
```powershell
kubectl run nginx --image=nginx
```

**What this command does:**
- `kubectl run` = Create a pod
- `nginx` = Name of the pod
- `--image=nginx` = Use the nginx Docker image

**Expected Output:**
```
pod/nginx created
```

### Step 3: Verify the Pod is Running
```powershell
kubectl get pods
```

**Expected Output:**
```
NAME    READY   STATUS    RESTARTS   AGE
nginx   1/1     Running   0          30s
```

**Understanding the Output:**
| Column | Meaning |
|--------|---------|
| NAME | Pod name (nginx) |
| READY | Containers ready/total (1/1) |
| STATUS | Current state (Running = good!) |
| RESTARTS | How many times restarted |
| AGE | How long it's been running |

### Step 4: Get More Details
```powershell
kubectl describe pod nginx
```

**This shows (partial output):**
```
Name:             nginx
Namespace:        default
Node:             minikube/192.168.49.2
Start Time:       Tue, 28 Jan 2026 10:00:00 +0530
Status:           Running
IP:               10.244.0.5
Containers:
  nginx:
    Image:          nginx
    Port:           <none>
    State:          Running
      Started:      Tue, 28 Jan 2026 10:00:05 +0530
Events:
  Type    Reason     Message
  ----    ------     -------
  Normal  Scheduled  Successfully assigned default/nginx to minikube
  Normal  Pulling    Pulling image "nginx"
  Normal  Pulled     Successfully pulled image "nginx"
  Normal  Created    Created container nginx
  Normal  Started    Started container nginx
```

### Step 5: Access the Pod (Port Forward)
```powershell
kubectl port-forward pod/nginx 8080:80
```

**What this does:**
- Forwards your local port 8080 to the pod's port 80
- Now open http://localhost:8080 in your browser!

**Press Ctrl+C to stop port forwarding**

### Step 6: View Pod Logs
```powershell
kubectl logs nginx
```

### Step 7: Execute Command Inside Pod
```powershell
kubectl exec -it nginx -- /bin/bash
```

Now you're INSIDE the container! Try:
```bash
hostname
cat /etc/nginx/nginx.conf
exit
```

### Step 8: Delete the Pod
```powershell
kubectl delete pod nginx
```

**Expected Output:**
```
pod "nginx" deleted
```

---

## 🧪 Exercise 2: Create a Pod Using YAML Manifest

Real-world Kubernetes uses YAML files to define resources. Let's learn!

### What is a YAML Manifest?

A manifest is a file that describes a Kubernetes resource. Every manifest has 4 required parts:

```yaml
apiVersion: v1        # 1. API version
kind: Pod             # 2. Type of resource
metadata:             # 3. Information about the resource
  name: my-pod
spec:                 # 4. Desired state/configuration
  containers:
    - name: my-container
      image: nginx
```

### Step 1: Create the YAML File

Create a file called `pod.yml` in this chapter's folder:

```yaml
# Pod Manifest - Creates a simple NGINX pod
# Save this as: pod.yml

apiVersion: v1
kind: Pod
metadata:
  name: nginx-yaml
  labels:
    app: webserver
    environment: development
    tier: frontend
spec:
  containers:
    - name: nginx-container
      image: nginx:1.25
      ports:
        - containerPort: 80
          protocol: TCP
      resources:
        requests:
          memory: "64Mi"
          cpu: "250m"
        limits:
          memory: "128Mi"
          cpu: "500m"
```

### Understanding Each Field

```yaml
apiVersion: v1                    # API version (v1 for Pod)
kind: Pod                         # Resource type
metadata:                         # Information about this pod
  name: nginx-yaml                # Pod name (required)
  labels:                         # Key-value pairs for organization
    app: webserver                # Custom label
    environment: development      # Custom label
    tier: frontend                # Custom label
spec:                             # Desired state
  containers:                     # List of containers
    - name: nginx-container       # Container name
      image: nginx:1.25           # Docker image (with version!)
      ports:                      # Exposed ports
        - containerPort: 80       # Container listens on port 80
          protocol: TCP           # TCP or UDP
      resources:                  # Resource constraints
        requests:                 # Minimum resources needed
          memory: "64Mi"          # 64 Mebibytes of RAM
          cpu: "250m"             # 0.25 CPU cores (250 millicores)
        limits:                   # Maximum resources allowed
          memory: "128Mi"         # 128 Mebibytes of RAM
          cpu: "500m"             # 0.5 CPU cores
```

### Step 2: Apply the Manifest
```powershell
kubectl apply -f pod.yml
```

**Expected Output:**
```
pod/nginx-yaml created
```

### Step 3: Verify the Pod
```powershell
kubectl get pods
```

**Expected Output:**
```
NAME         READY   STATUS    RESTARTS   AGE
nginx-yaml   1/1     Running   0          10s
```

### Step 4: Check Labels
```powershell
kubectl get pods --show-labels
```

**Expected Output:**
```
NAME         READY   STATUS    RESTARTS   AGE   LABELS
nginx-yaml   1/1     Running   0          30s   app=webserver,environment=development,tier=frontend
```

### Step 5: Filter by Label
```powershell
kubectl get pods -l app=webserver
kubectl get pods -l environment=development
kubectl get pods -l tier=frontend
```

### Step 6: Port Forward and Test
```powershell
kubectl port-forward pod/nginx-yaml 8080:80
```

Open http://localhost:8080 - you should see NGINX!

### Step 7: Clean Up
```powershell
kubectl delete -f pod.yml
```

Or delete by name:
```powershell
kubectl delete pod nginx-yaml
```

---

## 🔍 Using kubectl explain

The `kubectl explain` command is your built-in documentation!

### Step 1: Explain a Resource
```powershell
kubectl explain pod
```

**Output:**
```
KIND:     Pod
VERSION:  v1

DESCRIPTION:
     Pod is a collection of containers that can run on a host.
     This resource is created by clients and scheduled onto hosts.

FIELDS:
   apiVersion   <string>
   kind         <string>
   metadata     <Object>
   spec         <Object>
   status       <Object>
```

### Step 2: Drill Down Into Fields
```powershell
kubectl explain pod.spec
kubectl explain pod.spec.containers
kubectl explain pod.spec.containers.ports
kubectl explain pod.spec.containers.resources
```

### Step 3: Get Full Documentation
```powershell
kubectl explain pod --recursive
```

This shows ALL possible fields! (Very long output)

---

## 📝 YAML Basics Quick Reference

```yaml
# This is a comment

# Key-value pair
name: nginx

# Nested object
metadata:
  name: my-pod
  namespace: default

# List (array)
containers:
  - name: container1
    image: nginx
  - name: container2
    image: redis

# Multi-line string
description: |
  This is a multi-line
  description that preserves
  line breaks.

# Inline list
ports: [80, 443, 8080]

# Boolean values
enabled: true
disabled: false

# Numbers
replicas: 3
cpu: 0.5
```

---

## 📝 Complete Pod YAML Template

Here's a comprehensive template you can reference:

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: complete-pod-example
  namespace: default
  labels:
    app: myapp
    version: v1
  annotations:
    description: "A complete pod example"
spec:
  restartPolicy: Always      # Always, OnFailure, Never
  
  containers:
    - name: main-container
      image: nginx:1.25
      
      # Port configuration
      ports:
        - containerPort: 80
          protocol: TCP
          name: http
      
      # Environment variables
      env:
        - name: MY_ENV_VAR
          value: "hello"
        - name: POD_NAME
          valueFrom:
            fieldRef:
              fieldPath: metadata.name
      
      # Resource limits
      resources:
        requests:
          memory: "64Mi"
          cpu: "250m"
        limits:
          memory: "128Mi"
          cpu: "500m"
      
      # Liveness probe (is container healthy?)
      livenessProbe:
        httpGet:
          path: /
          port: 80
        initialDelaySeconds: 10
        periodSeconds: 5
      
      # Readiness probe (is container ready for traffic?)
      readinessProbe:
        httpGet:
          path: /
          port: 80
        initialDelaySeconds: 5
        periodSeconds: 3
```

---

## 🔑 Key Takeaways

| Concept | Summary |
|---------|---------|
| **Kubernetes API** | REST API that controls everything |
| **Resource Type** | A kind of object (Pod, Service, etc.) |
| **Resource Instance** | An actual running object |
| **Pod** | Smallest deployable unit, contains 1+ containers |
| **YAML Manifest** | File describing desired state |
| **Labels** | Key-value pairs for organization |
| **kubectl explain** | Built-in documentation |

---

## ✅ Chapter Summary

In this chapter, you learned:
1. ✅ How the Kubernetes API works
2. ✅ What a Pod is and why it's important
3. ✅ Created pods using `kubectl run`
4. ✅ Created pods using YAML manifests
5. ✅ Used labels to organize resources
6. ✅ Used `kubectl explain` for documentation

---

## 📖 Next Chapter

In **Chapter 5**, we'll learn about Deployments - a higher-level abstraction that manages Pods and enables scaling, rolling updates, and more.

➡️ [Go to Chapter 5: Managing Workloads with Deployments](../05-deployments/README.md)
