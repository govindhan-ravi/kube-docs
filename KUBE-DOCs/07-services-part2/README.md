# Chapter 7: Using Kubernetes Services, Part 2

## 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Understand all four Service types
- Choose the right Service type for your use case
- Connect frontend to backend services within a cluster
- Deploy a complete microservices application

---

## 📚 The Four Service Types

Kubernetes offers four types of Services, each for different use cases:

```
┌───────────────────────────────────────────────────────────────────────────────┐
│                        SERVICE TYPES OVERVIEW                                  │
├───────────────────────────────────────────────────────────────────────────────┤
│                                                                                │
│   ClusterIP       NodePort         LoadBalancer      ExternalName             │
│   (Internal)      (Development)    (Production)      (External DNS)           │
│                                                                                │
│   ┌─────────┐     ┌─────────┐      ┌─────────┐       ┌─────────┐             │
│   │Cluster  │     │  Node   │      │  Cloud  │       │ External│             │
│   │   IP    │     │  Ports  │      │   LB    │       │   DNS   │             │
│   └────┬────┘     └────┬────┘      └────┬────┘       └────┬────┘             │
│        │               │                 │                 │                  │
│   Internal        Dev/Test          Production        Connect to             │
│   apps only       access            external          external               │
│                                     access            services               │
│                                                                                │
└───────────────────────────────────────────────────────────────────────────────┘
```

---

## 1️⃣ ClusterIP (Default)

**Internal-only access** - Used for services that only need to communicate within the cluster.

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         ClusterIP SERVICE                                  │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   OUTSIDE CLUSTER                                                          │
│   ─────────────                                                            │
│                                                                            │
│        ❌ Cannot access!                                                   │
│                                                                            │
│   ═══════════════════════════════════════════════════════════════════════ │
│                                                                            │
│   INSIDE CLUSTER                                                           │
│   ──────────────                                                           │
│                                                                            │
│   ┌─────────────┐      ┌───────────────────┐      ┌─────────────┐        │
│   │  Frontend   │      │     ClusterIP     │      │   Backend   │        │
│   │    Pod      │ ───▶ │  api-service      │ ───▶ │    Pods     │        │
│   └─────────────┘      │  10.96.100.50     │      └─────────────┘        │
│                        └───────────────────┘                              │
│                                                                            │
│   ✅ Works perfectly!                                                     │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

**Use Cases:**
- Backend APIs that don't need external access
- Databases (MySQL, PostgreSQL, Redis)
- Internal microservices
- ANY service that only other pods need to access

**YAML Example:**
```yaml
apiVersion: v1
kind: Service
metadata:
  name: api-service
spec:
  type: ClusterIP        # Default if not specified
  selector:
    app: api
  ports:
    - port: 80
      targetPort: 80
```

---

## 2️⃣ NodePort

**Development/Testing access** - Exposes service on each node's IP at a static port.

```
┌───────────────────────────────────────────────────────────────────────────┐
│                          NodePort SERVICE                                  │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   OUTSIDE CLUSTER                                                          │
│   ─────────────                                                            │
│                                                                            │
│   Browser/Client                                                           │
│        │                                                                   │
│        │  http://<NodeIP>:30080                                           │
│        │                                                                   │
│        ▼                                                                   │
│   ┌────────────────────────────────────────────────────────────────────┐  │
│   │                           NODE                                      │  │
│   │                                                                     │  │
│   │   Port 30080 ──▶ ┌─────────────────┐ ──▶ ┌─────────────┐          │  │
│   │   (NodePort)     │   NodePort      │     │    Pod      │          │  │
│   │                  │   Service       │     │  Port 80    │          │  │
│   │                  │   Port 80       │     └─────────────┘          │  │
│   │                  └─────────────────┘                              │  │
│   │                                                                     │  │
│   └────────────────────────────────────────────────────────────────────┘  │
│                                                                            │
│   ✅ Accessible via NodeIP:NodePort                                       │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

**NodePort Range:** 30000-32767 (configurable)

**Use Cases:**
- Development and testing
- Quick demos
- When you control the network/firewall
- NOT recommended for production!

**YAML Example:**
```yaml
apiVersion: v1
kind: Service
metadata:
  name: web-service
spec:
  type: NodePort
  selector:
    app: web
  ports:
    - port: 80               # ClusterIP port
      targetPort: 80         # Pod port
      nodePort: 30080        # External port (optional, auto-assigned if not set)
```

---

## 3️⃣ LoadBalancer

**Production external access** - Uses cloud provider's load balancer.

```
┌───────────────────────────────────────────────────────────────────────────┐
│                        LoadBalancer SERVICE                                │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   INTERNET                                                                 │
│   ────────                                                                 │
│                                                                            │
│   Users/Browsers                                                           │
│        │                                                                   │
│        │  http://my-app.external-ip.com                                   │
│        │                                                                   │
│        ▼                                                                   │
│   ┌─────────────────────────────────────────────────────────────────────┐ │
│   │                    CLOUD LOAD BALANCER                               │ │
│   │                    (AWS ELB, GCP GLB, Azure LB)                     │ │
│   │                                                                      │ │
│   │   External IP: 203.0.113.50                                         │ │
│   └─────────────────────────────────────────────────────────────────────┘ │
│        │                                                                   │
│        │  Distributes traffic across nodes                                │
│        │                                                                   │
│        ▼                                                                   │
│   ┌───────────────────────────────────────────────────────────────────┐   │
│   │                      KUBERNETES CLUSTER                            │   │
│   │                                                                    │   │
│   │   ┌──────────┐    ┌──────────┐    ┌──────────┐                   │   │
│   │   │  Node 1  │    │  Node 2  │    │  Node 3  │                   │   │
│   │   │  Pod A   │    │  Pod B   │    │  Pod C   │                   │   │
│   │   └──────────┘    └──────────┘    └──────────┘                   │   │
│   │                                                                    │   │
│   └───────────────────────────────────────────────────────────────────┘   │
│                                                                            │
│   ✅ Real external IP address                                             │
│   ✅ SSL termination                                                      │
│   ✅ Cloud-native load balancing                                          │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

**Use Cases:**
- Production web applications
- Public APIs
- Any service that needs internet access

**YAML Example:**
```yaml
apiVersion: v1
kind: Service
metadata:
  name: web-public
spec:
  type: LoadBalancer
  selector:
    app: web
  ports:
    - port: 80
      targetPort: 80
```

**Note for Minikube:**
Minikube can simulate LoadBalancer with:
```powershell
minikube tunnel
```

---

## 4️⃣ ExternalName

**Connect to external services** - Maps a service to an external DNS name.

```
┌───────────────────────────────────────────────────────────────────────────┐
│                       ExternalName SERVICE                                 │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   INSIDE CLUSTER                                                           │
│   ──────────────                                                           │
│                                                                            │
│   ┌─────────────┐      ┌───────────────────┐      Resolves to:            │
│   │    Pod      │      │   ExternalName    │      my-database.company.com │
│   │             │ ───▶ │   Service         │ ───▶                         │
│   │  Connects   │      │   "database"      │      ┌───────────────────┐   │
│   │  to         │      │                   │      │  External RDS     │   │
│   │  "database" │      │                   │      │  Database         │   │
│   └─────────────┘      └───────────────────┘      └───────────────────┘   │
│                                                                            │
│   Pod code: connect("database:5432")                                      │
│   Actually connects to: my-database.company.com:5432                      │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

**Use Cases:**
- External databases (AWS RDS, Cloud SQL)
- Third-party APIs
- Services in other clusters

**YAML Example:**
```yaml
apiVersion: v1
kind: Service
metadata:
  name: database
spec:
  type: ExternalName
  externalName: my-database.us-east-1.rds.amazonaws.com
```

---

## 📊 Service Type Comparison

| Type | Accessibility | Use Case | External IP? |
|------|---------------|----------|--------------|
| **ClusterIP** | Internal only | Backend services | No |
| **NodePort** | Via node IP:port | Dev/test | No (uses node IP) |
| **LoadBalancer** | External IP | Production | Yes |
| **ExternalName** | DNS mapping | External services | N/A |

---

## 🧪 Exercise: Connect Frontend to API

Let's deploy a complete Randomreads app with frontend and backend!

### Architecture

```
┌───────────────────────────────────────────────────────────────────────────┐
│                        RANDOMREADS COMPLETE APP                            │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   EXTERNAL USERS                                                           │
│        │                                                                   │
│        │ HTTP                                                              │
│        ▼                                                                   │
│   ┌────────────────────────────────────────────────────────────────────┐  │
│   │                    RANDOMREADS-WEB                                  │  │
│   │                    Service: LoadBalancer                            │  │
│   │                    ┌─────────────────────────────────────────────┐  │  │
│   │                    │   Frontend Pods (Node.js + Handlebars)      │  │  │
│   │                    │   Renders HTML pages                         │  │  │
│   │                    └─────────────────────────────────────────────┘  │  │
│   └────────────────────────────────────────────────────────────────────┘  │
│        │                                                                   │
│        │ Internal HTTP (to "randomreads-api")                             │
│        ▼                                                                   │
│   ┌────────────────────────────────────────────────────────────────────┐  │
│   │                    RANDOMREADS-API                                  │  │
│   │                    Service: ClusterIP (internal only!)             │  │
│   │                    ┌─────────────────────────────────────────────┐  │  │
│   │                    │   API Pods (Node.js + Express)               │  │  │
│   │                    │   Returns JSON data                          │  │  │
│   │                    └─────────────────────────────────────────────┘  │  │
│   └────────────────────────────────────────────────────────────────────┘  │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

---

### Step 1: Start Minikube
```powershell
minikube start
```

---

### Step 2: Deploy the API (Backend)

**Create the Deployment:**
```powershell
kubectl create deployment randomreads-api \
  --image=ericgregory/randomreads-api \
  --port=80 \
  --replicas=3
```

**Create ClusterIP Service:**
```powershell
kubectl apply -f manifests/api-service.yml
```

Or create via command:
```powershell
kubectl expose deployment randomreads-api \
  --type=ClusterIP \
  --port=80
```

**Verify:**
```powershell
kubectl get deployment randomreads-api
kubectl get service randomreads-api
```

---

### Step 3: Deploy the Web Frontend

**Create the Deployment:**
```powershell
kubectl create deployment randomreads-web \
  --image=ericgregory/randomreads-web \
  --port=80 \
  --replicas=3
```

**Create LoadBalancer Service:**
```powershell
kubectl apply -f manifests/web-service.yml
```

Or create via command:
```powershell
kubectl expose deployment randomreads-web \
  --type=LoadBalancer \
  --port=80
```

---

### Step 4: Access the App

**Start the tunnel (for LoadBalancer on Minikube):**
```powershell
minikube tunnel
```

In another terminal:
```powershell
minikube service randomreads-web --url
```

Open the URL in your browser! You should see a nice web page with book recommendations.

---

### Step 5: Understand How It Works

The frontend code (`rr-web/index.js`) connects to the API using the SERVICE NAME:

```javascript
// This is the key line!
const ENDPOINT = 'randomreads-api';  // Service name, not IP!

// When making requests:
fetch(`http://${ENDPOINT}/`)
    .then(response => response.json())
    .then(data => /* render the page */)
```

**What happens:**
1. Frontend pod makes request to `http://randomreads-api/`
2. Kubernetes DNS resolves `randomreads-api` to the ClusterIP
3. kube-proxy routes the request to one of the API pods
4. API pod returns JSON data
5. Frontend renders the page

---

### Step 6: View All Resources
```powershell
kubectl get all
```

**Output:**
```
NAME                                    READY   STATUS    RESTARTS   AGE
pod/randomreads-api-xxxxxxxxxx-xxxxx    1/1     Running   0          5m
pod/randomreads-api-xxxxxxxxxx-xxxxx    1/1     Running   0          5m
pod/randomreads-api-xxxxxxxxxx-xxxxx    1/1     Running   0          5m
pod/randomreads-web-xxxxxxxxxx-xxxxx    1/1     Running   0          3m
pod/randomreads-web-xxxxxxxxxx-xxxxx    1/1     Running   0          3m
pod/randomreads-web-xxxxxxxxxx-xxxxx    1/1     Running   0          3m

NAME                      TYPE           CLUSTER-IP       EXTERNAL-IP   PORT(S)
service/kubernetes        ClusterIP      10.96.0.1        <none>        443/TCP
service/randomreads-api   ClusterIP      10.96.100.50     <none>        80/TCP
service/randomreads-web   LoadBalancer   10.96.200.100    127.0.0.1     80:31234/TCP

NAME                              READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/randomreads-api   3/3     3            3           5m
deployment.apps/randomreads-web   3/3     3            3           3m
```

---

### Step 7: Clean Up
```powershell
kubectl delete service randomreads-api randomreads-web
kubectl delete deployment randomreads-api randomreads-web
minikube stop
```

---

## 📝 Complete Service Manifests

**File: `manifests/api-service.yml`**
```yaml
apiVersion: v1
kind: Service
metadata:
  name: randomreads-api
  labels:
    app: randomreads-api
    tier: backend
spec:
  type: ClusterIP          # Internal only!
  selector:
    app: randomreads-api
  ports:
    - port: 80
      targetPort: 80
      protocol: TCP
```

**File: `manifests/web-service.yml`**
```yaml
apiVersion: v1
kind: Service
metadata:
  name: randomreads-web
  labels:
    app: randomreads-web
    tier: frontend
spec:
  type: LoadBalancer       # External access!
  selector:
    app: randomreads-web
  ports:
    - port: 80
      targetPort: 80
      protocol: TCP
```

---

## 🔑 Key Takeaways

| Service Type | When to Use |
|--------------|-------------|
| **ClusterIP** | Internal services (APIs, databases) |
| **NodePort** | Development/testing only |
| **LoadBalancer** | Production external access |
| **ExternalName** | Connect to external services |

| Concept | Summary |
|---------|---------|
| **Service Discovery** | Use service names, not IPs |
| **Internal vs External** | ClusterIP for internal, LoadBalancer for external |
| **Labels/Selectors** | Services find pods by labels |

---

## ✅ Chapter Summary

In this chapter, you learned:
1. ✅ All four Service types and their use cases
2. ✅ ClusterIP for internal services
3. ✅ NodePort for dev/testing
4. ✅ LoadBalancer for production
5. ✅ Connected frontend to backend using service names
6. ✅ Deployed a complete microservices application

---

## 📖 Next Chapter

In **Chapter 8**, we'll learn about persistent data and storage - how to store data that survives pod restarts.

➡️ [Go to Chapter 8: Persistent Data and Storage](../08-persistent-storage/README.md)
