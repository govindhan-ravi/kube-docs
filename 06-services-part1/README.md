# Chapter 6: Using Kubernetes Services, Part 1

## 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Understand why Services are necessary
- Explain how Services provide stable networking
- Create and deploy a containerized API
- Expose a Deployment using a Service

---

## 📚 The Problem: Pods Have Ephemeral IP Addresses

In Kubernetes, Pods come and go. Each Pod gets a unique IP address, but that IP changes when the Pod is replaced.

```
┌────────────────────────────────────────────────────────────────────────────┐
│  THE PROBLEM: Pod IPs Keep Changing!                                       │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  TIME 1: Frontend tries to connect to API pod                              │
│  ────────────────────────────────────────────                              │
│                                                                             │
│  ┌─────────────┐                    ┌─────────────┐                        │
│  │  Frontend   │ ──── 10.0.0.5 ───▶ │  API Pod    │                        │
│  │    Pod      │       works!       │ IP: 10.0.0.5│                        │
│  └─────────────┘                    └─────────────┘                        │
│                                                                             │
│                                                                             │
│  TIME 2: API pod died and was replaced                                     │
│  ──────────────────────────────────────                                    │
│                                                                             │
│  ┌─────────────┐                    ┌─────────────┐                        │
│  │  Frontend   │ ──── 10.0.0.5 ───▶ │     💀      │  ← Old pod dead!       │
│  │    Pod      │       FAILS!       │             │                        │
│  └─────────────┘                    └─────────────┘                        │
│                                                                             │
│                                     ┌─────────────┐                        │
│                                     │  API Pod    │  ← New pod has         │
│                                     │IP: 10.0.0.9 │    different IP!       │
│                                     └─────────────┘                        │
│                                                                             │
│  ❌ Frontend is still trying to connect to 10.0.0.5 - BROKEN!              │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

**Real-world problems:**
- Pods can restart (crash, OOM killed)
- Pods can move to different nodes
- Pods are replaced during rolling updates
- Scaling creates new pods with new IPs

---

## 🔧 The Solution: Kubernetes Services

A **Service** provides:
1. **Stable DNS name** - Never changes
2. **Stable IP address** (ClusterIP) - Never changes
3. **Load balancing** - Distributes traffic across pods
4. **Service discovery** - Pods find each other by name

```
┌────────────────────────────────────────────────────────────────────────────┐
│  THE SOLUTION: Services Provide Stable Endpoints                           │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────┐        ┌─────────────────┐        ┌─────────────┐        │
│  │  Frontend   │        │     SERVICE     │        │  API Pod 1  │        │
│  │    Pod      │ ─────▶ │     "api"       │ ─────▶ │ IP: 10.0.0.5│        │
│  │             │        │                 │        └─────────────┘        │
│  │ connect to  │        │  ClusterIP:     │                               │
│  │   "api"     │        │  10.96.123.45   │        ┌─────────────┐        │
│  │             │        │                 │ ─────▶ │  API Pod 2  │        │
│  └─────────────┘        │  DNS: api       │        │ IP: 10.0.0.6│        │
│                         │                 │        └─────────────┘        │
│                         │  Selector:      │                               │
│                         │   app: api      │        ┌─────────────┐        │
│                         │                 │ ─────▶ │  API Pod 3  │        │
│                         └─────────────────┘        │ IP: 10.0.0.7│        │
│                                                    └─────────────┘        │
│                                                                             │
│  ✅ Frontend connects to "api" (DNS name)                                  │
│  ✅ Service load-balances to healthy pods                                  │
│  ✅ Pods can come and go - service handles it!                             │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 🌐 How Services Work

### DNS Resolution

When you create a Service named `api`, Kubernetes automatically creates a DNS entry:

```
┌──────────────────────────────────────────────────────────────────────────┐
│  DNS Names for Services                                                  │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Service Name:  api                                                      │
│  Namespace:     default                                                  │
│                                                                          │
│  DNS Names (all resolve to the same ClusterIP):                         │
│  ─────────────────────────────────────────────                          │
│                                                                          │
│  1. api                           (within same namespace)               │
│  2. api.default                   (namespace qualified)                 │
│  3. api.default.svc               (svc suffix)                          │
│  4. api.default.svc.cluster.local (fully qualified)                     │
│                                                                          │
│  Example:                                                                │
│  fetch("http://api:80/data")       ← Works from any pod in namespace   │
│                                                                          │
└──────────────────────────────────────────────────────────────────────────┘
```

### How Traffic Flows

```
   1. Pod sends request to "api"
   ┌─────────────┐
   │  Frontend   │ ──▶ api:80
   │    Pod      │
   └─────────────┘
          │
          ▼
   2. DNS resolves "api" to ClusterIP 10.96.123.45
          │
          ▼
   3. kube-proxy intercepts and load balances
   ┌─────────────────────────────────────────────────────┐
   │                    KUBE-PROXY                       │
   │                                                     │
   │   10.96.123.45 ─┬─▶ 10.0.0.5  (pod 1)              │
   │                 ├─▶ 10.0.0.6  (pod 2)              │
   │                 └─▶ 10.0.0.7  (pod 3)              │
   │                                                     │
   │   (Using iptables or IPVS rules)                   │
   └─────────────────────────────────────────────────────┘
          │
          ▼
   4. Traffic reaches one of the backend pods
   ┌─────────────┐
   │  API Pod    │
   │ (10.0.0.6)  │
   └─────────────┘
```

---

## 🧪 Exercise: Build and Deploy the Randomreads API

Let's build a complete application with a backend API service!

### Project Overview

We'll build **Randomreads** - an app that recommends random books.

```
┌────────────────────────────────────────────────────────────────────────────┐
│                         RANDOMREADS APP                                     │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   ┌─────────────────────────────────────────────────────────────────────┐  │
│   │                      RANDOMREADS-API                                │  │
│   │                      (Node.js Express)                              │  │
│   │                                                                     │  │
│   │   GET /  →  Returns a random book recommendation as JSON           │  │
│   │                                                                     │  │
│   │   Example response:                                                 │  │
│   │   {                                                                 │  │
│   │     "title": "My Brilliant Friend",                                 │  │
│   │     "author": "Elena Ferrante"                                      │  │
│   │   }                                                                 │  │
│   │                                                                     │  │
│   └─────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└────────────────────────────────────────────────────────────────────────────┘
```

---

### Step 1: Understand the Project Structure

```
06-services-part1/
├── README.md                 (this file)
│
└── rr-api/                   (Randomreads API)
    ├── index.js              (Node.js application)
    ├── package.json          (Dependencies)
    └── Dockerfile            (Container image definition)
```

---

### Step 2: Review the API Code

**File: `rr-api/index.js`**
```javascript
const express = require('express');
const app = express();

app.use(express.static('public'));

// Book recommendations database
const bookstore = [
    { title: 'My Brilliant Friend', author: 'Elena Ferrante' },
    { title: 'Piranesi', author: 'Susanna Clarke' },
    { title: 'The Summer Book', author: 'Tove Jansson' },
    { title: 'Middlemarch', author: 'George Eliot' },
    { title: 'Song of Solomon', author: 'Toni Morrison' },
    { title: 'The Tale of Genji', author: 'Lady Murasaki' }
];

// Helper: Generate random integer
function getRandomInt(max) {
    return Math.floor(Math.random() * max);
}

// Helper: Get random book
function randomizeBook() {
    let range = bookstore.length;
    let rng = getRandomInt(range);
    return bookstore[rng];
}

// API endpoint - returns random book as JSON
app.get('/', (req, res) => {
    res.json(randomizeBook());
});

// Start server on port 80
app.listen(80, () => {
    console.log('The API server has started on port 80');
});
```

**File: `rr-api/package.json`**
```json
{
  "name": "rr-api",
  "version": "1.0.0",
  "description": "Randomreads API - Returns random book recommendations",
  "main": "index.js",
  "scripts": {
    "start": "node index.js"
  },
  "dependencies": {
    "express": "^4.18.2"
  }
}
```

**File: `rr-api/Dockerfile`**
```dockerfile
# Sets the base image
FROM node:18

# Establishes the working directory
WORKDIR /usr/src/app

# Copies package.json and installs modules
COPY package*.json ./
RUN npm install

# Copies project files and runs the app
COPY . .

CMD [ "node", "index.js" ]
```

---

### Step 3: Build the Docker Image (Optional)

If you want to build your own image:

```powershell
cd rr-api

# Build the image
docker build -t your-dockerhub-username/randomreads-api .

# Push to Docker Hub (need to be logged in)
docker login
docker push your-dockerhub-username/randomreads-api
```

**OR** use the pre-built image: `ericgregory/randomreads-api`

---

### Step 4: Start Minikube

```powershell
minikube start
```

---

### Step 5: Create the Deployment

```powershell
kubectl create deployment randomreads-api \
  --image=ericgregory/randomreads-api \
  --port=80 \
  --replicas=3
```

**What this does:**
- Creates a Deployment named `randomreads-api`
- Uses the pre-built Docker image
- Creates 3 replicas (pods)

### Step 6: Verify the Deployment

```powershell
kubectl get deployments
kubectl get pods
```

**Expected Output:**
```
NAME              READY   UP-TO-DATE   AVAILABLE   AGE
randomreads-api   3/3     3            3           30s

NAME                               READY   STATUS    RESTARTS   AGE
randomreads-api-6b7f675859-2hxvp   1/1     Running   0          30s
randomreads-api-6b7f675859-4kjn8   1/1     Running   0          30s
randomreads-api-6b7f675859-k9zwh   1/1     Running   0          30s
```

---

### Step 7: Create the Service

Now let's expose the Deployment with a Service:

```powershell
kubectl expose deployment randomreads-api \
  --type=NodePort \
  --port=80
```

**What this does:**
- Creates a Service named `randomreads-api`
- Type `NodePort` makes it accessible from outside the cluster
- Maps port 80

### Step 8: Verify the Service

```powershell
kubectl get services
```

**Expected Output:**
```
NAME              TYPE        CLUSTER-IP      EXTERNAL-IP   PORT(S)        AGE
kubernetes        ClusterIP   10.96.0.1       <none>        443/TCP        10m
randomreads-api   NodePort    10.107.184.53   <none>        80:31234/TCP   10s
```

Note the `80:31234` - port 80 inside cluster, port 31234 on the node.

### Step 9: Access the API

```powershell
minikube service randomreads-api
```

This opens your browser to the API! You'll see something like:
```json
{"title":"Piranesi","author":"Susanna Clarke"}
```

Refresh the page to see different book recommendations!

---

### Step 10: Test Load Balancing

The Service load-balances across all 3 pods. Let's prove it:

```powershell
# Port forward to the service
kubectl port-forward service/randomreads-api 8080:80
```

In another terminal, make multiple requests:
```powershell
# Linux/Mac
for i in {1..10}; do curl localhost:8080; echo; done

# Windows PowerShell
1..10 | ForEach-Object { Invoke-RestMethod -Uri "http://localhost:8080" }
```

Each request might go to a different pod!

---

### Step 11: View Service Details

```powershell
kubectl describe service randomreads-api
```

**Output:**
```
Name:                     randomreads-api
Namespace:                default
Labels:                   app=randomreads-api
Selector:                 app=randomreads-api
Type:                     NodePort
IP Family Policy:         SingleStack
IP Families:              IPv4
IP:                       10.107.184.53
Port:                     <unset>  80/TCP
TargetPort:               80/TCP
NodePort:                 <unset>  31234/TCP
Endpoints:                10.244.0.5:80,10.244.0.6:80,10.244.0.7:80
Session Affinity:         None
```

**Notice the Endpoints** - these are the actual pod IPs!

---

### Step 12: Clean Up

```powershell
kubectl delete service randomreads-api
kubectl delete deployment randomreads-api
minikube stop
```

---

## 📝 Service Manifest (YAML)

Here's the Service as a YAML file:

```yaml
# service.yml
apiVersion: v1
kind: Service
metadata:
  name: randomreads-api
  labels:
    app: randomreads-api
spec:
  type: NodePort
  ports:
    - port: 80              # Port the service listens on
      targetPort: 80        # Port on the pods
      protocol: TCP
  selector:
    app: randomreads-api    # Find pods with this label
```

Apply it:
```powershell
kubectl apply -f service.yml
```

---

## 🔑 Key Takeaways

| Concept | Summary |
|---------|---------|
| **Problem** | Pod IPs are ephemeral and change |
| **Solution** | Services provide stable endpoints |
| **DNS** | Services get DNS names (e.g., `api.default.svc`) |
| **Load Balancing** | Services distribute traffic across pods |
| **Selectors** | Services find pods by labels |
| **NodePort** | Makes services accessible from outside |

---

## ✅ Chapter Summary

In this chapter, you learned:
1. ✅ Why Services are necessary (ephemeral pod IPs)
2. ✅ How Services provide stable networking
3. ✅ DNS resolution for Services
4. ✅ Built and deployed a Node.js API
5. ✅ Exposed a Deployment with a NodePort Service
6. ✅ Tested load balancing across pods

---

## 📖 Next Chapter

In **Chapter 7**, we'll dive deeper into Service types (ClusterIP, NodePort, LoadBalancer, ExternalName) and build a web frontend that connects to our API.

➡️ [Go to Chapter 7: Using Kubernetes Services, Part 2](../07-services-part2/README.md)
