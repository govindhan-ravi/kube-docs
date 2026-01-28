# Chapter 11: A Stateful Web App at Scale

## 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Deploy a complete 3-tier application (Web + API + Database)
- Understand microservices architecture on Kubernetes
- Use Horizontal Pod Autoscaler (HPA)
- Understand Ingress for routing

---

## 📚 Application Architecture

We're deploying the **Todo App** - a complete task management application:

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         TODO APPLICATION ARCHITECTURE                      │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   INTERNET / USERS                                                         │
│         │                                                                  │
│         │ HTTP requests                                                    │
│         ▼                                                                  │
│   ┌─────────────────────────────────────────────────────────────────────┐ │
│   │                         LOAD BALANCER                                │ │
│   │                   (Service: LoadBalancer)                           │ │
│   └───────────────────────────────┬─────────────────────────────────────┘ │
│                                   │                                        │
│                                   ▼                                        │
│   ┌─────────────────────────────────────────────────────────────────────┐ │
│   │  TIER 1: TODO-WEB (Frontend)                                        │ │
│   │  ─────────────────────────────                                      │ │
│   │  • Node.js + Express + Handlebars                                   │ │
│   │  • Renders HTML pages                                               │ │
│   │  • 3 replicas (scalable)                                            │ │
│   │  • Service: LoadBalancer                                            │ │
│   │                                                                      │ │
│   │  ┌─────────┐  ┌─────────┐  ┌─────────┐                             │ │
│   │  │ web-0   │  │ web-1   │  │ web-2   │                             │ │
│   │  └─────────┘  └─────────┘  └─────────┘                             │ │
│   └───────────────────────────────┬─────────────────────────────────────┘ │
│                                   │                                        │
│                                   │ HTTP to "todo-api"                    │
│                                   ▼                                        │
│   ┌─────────────────────────────────────────────────────────────────────┐ │
│   │  TIER 2: TODO-API (Backend)                                         │ │
│   │  ──────────────────────────                                         │ │
│   │  • Node.js + Express                                                │ │
│   │  • REST API endpoints                                               │ │
│   │  • 2-5 replicas (auto-scaled)                                       │ │
│   │  • Service: ClusterIP (internal only)                               │ │
│   │                                                                      │ │
│   │  ┌─────────┐  ┌─────────┐                                          │ │
│   │  │ api-0   │  │ api-1   │  ... (HPA scales up to 5)                │ │
│   │  └─────────┘  └─────────┘                                          │ │
│   └───────────────────────────────┬─────────────────────────────────────┘ │
│                                   │                                        │
│                                   │ MySQL protocol to "todo-mysql"        │
│                                   ▼                                        │
│   ┌─────────────────────────────────────────────────────────────────────┐ │
│   │  TIER 3: TODO-MYSQL (Database)                                      │ │
│   │  ─────────────────────────────                                      │ │
│   │  • MySQL 8 with InnoDB                                              │ │
│   │  • StatefulSet (3 nodes)                                            │ │
│   │  • Primary + Replicas                                               │ │
│   │  • Persistent Storage                                               │ │
│   │  • Service: ClusterIP (headless)                                    │ │
│   │                                                                      │ │
│   │  ┌─────────┐  ┌─────────┐  ┌─────────┐                             │ │
│   │  │mysql-0  │  │mysql-1  │  │mysql-2  │                             │ │
│   │  │PRIMARY  │  │REPLICA  │  │REPLICA  │                             │ │
│   │  └─────────┘  └─────────┘  └─────────┘                             │ │
│   └─────────────────────────────────────────────────────────────────────┘ │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
11-stateful-app-scale/
├── README.md
├── QUICKSTART.md
├── manifests/
│   ├── todo-mysql.yml      # MySQL InnoDBCluster
│   └── todo-app.yml        # API + Web Deployments & Services
├── todo-api/
│   ├── index.js
│   ├── package.json
│   ├── Dockerfile
│   └── models/
│       └── taskModel.js
└── todo-web/
    ├── index.js
    ├── package.json
    ├── Dockerfile
    ├── views/
    │   ├── index.handlebars
    │   └── layouts/
    │       └── main.handlebars
    └── public/
        └── styles/
            └── index.css
```

---

## 🧪 Exercise: Deploy the Complete Todo App

### Step 1: Start Minikube
```bash
minikube start
```

### Step 2: Install MySQL Operator
```bash
# Install CRDs
kubectl apply -f https://raw.githubusercontent.com/mysql/mysql-operator/trunk/deploy/deploy-crds.yaml

# Install Operator
kubectl apply -f https://raw.githubusercontent.com/mysql/mysql-operator/trunk/deploy/deploy-operator.yaml

# Verify
kubectl get deployment mysql-operator -n mysql-operator
```

### Step 3: Deploy MySQL Database
```bash
kubectl apply -f manifests/todo-mysql.yml

# Watch until ONLINE
kubectl get innodbcluster --watch
```

### Step 4: Setup Database Schema
```bash
kubectl exec -it -c mysql todo-mysql-0 -- /bin/bash

mysql -u root -p
# Password: octoberfest

CREATE DATABASE IF NOT EXISTS todo_db;
USE todo_db;

CREATE TABLE IF NOT EXISTS Todo (
    task_id INT NOT NULL AUTO_INCREMENT,
    task VARCHAR(255) NOT NULL,
    status VARCHAR(255),
    PRIMARY KEY (task_id)
);

INSERT INTO Todo (task, status) VALUES ('Learn Kubernetes', 'ongoing');
INSERT INTO Todo (task, status) VALUES ('Deploy Todo App', 'ongoing');

SELECT * FROM Todo;
exit
exit
```

### Step 5: Deploy API and Web
```bash
kubectl apply -f manifests/todo-app.yml

# Verify
kubectl get deployments
kubectl get pods
kubectl get services
```

### Step 6: Start Minikube Tunnel
```bash
minikube tunnel
```

### Step 7: Access the Application
In a new terminal:
```bash
minikube service todo-web --url
```

Open the URL in your browser! 🎉

### Step 8: Use the App
- Add new tasks
- Mark tasks as completed
- Delete tasks
- Refresh to see data persisted!

---

## 📈 Horizontal Pod Autoscaler (HPA)

HPA automatically scales pods based on CPU or memory usage:

```
┌───────────────────────────────────────────────────────────────────────────┐
│  Horizontal Pod Autoscaler                                                │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   LOW LOAD (CPU: 20%)                   HIGH LOAD (CPU: 85%)              │
│   ─────────────────                     ──────────────────                │
│                                                                            │
│   ┌─────────┐  ┌─────────┐              ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐  │
│   │  api-1  │  │  api-2  │    ──────▶   │api-1│ │api-2│ │api-3│ │api-4│  │
│   └─────────┘  └─────────┘              └─────┘ └─────┘ └─────┘ └─────┘  │
│                                                                            │
│   HPA sees CPU < 80%                    HPA sees CPU > 80%                │
│   → Maintains 2 pods                    → Scales to 4 pods                │
│                                                                            │
│                                                                            │
│   Configuration:                                                           │
│   • minReplicas: 2                                                        │
│   • maxReplicas: 5                                                        │
│   • targetCPUUtilization: 80%                                             │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

### Create HPA
```bash
kubectl autoscale deployment todo-api \
  --min=2 \
  --max=5 \
  --cpu-percent=80
```

### HPA YAML
```yaml
apiVersion: autoscaling/v1
kind: HorizontalPodAutoscaler
metadata:
  name: todo-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: todo-api
  minReplicas: 2
  maxReplicas: 5
  targetCPUUtilizationPercentage: 80
```

### Monitor HPA
```bash
kubectl get hpa
kubectl get hpa -w
kubectl describe hpa todo-api
```

---

## 🌐 Ingress (Advanced)

Ingress provides HTTP routing, SSL, and more:

```
┌───────────────────────────────────────────────────────────────────────────┐
│  Ingress Routing                                                          │
├───────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   EXTERNAL REQUESTS                                                        │
│         │                                                                  │
│       ──┴──                                                               │
│      /     \                                                              │
│     /       \                                                             │
│    ▼         ▼                                                            │
│   /api/*    /                                                             │
│     │        │                                                            │
│     ▼        ▼                                                            │
│  todo-api  todo-web                                                       │
│  service   service                                                        │
│                                                                            │
│   Benefits:                                                                │
│   • Single entry point                                                    │
│   • Path-based routing                                                    │
│   • SSL termination                                                       │
│   • Host-based routing                                                    │
│                                                                            │
└───────────────────────────────────────────────────────────────────────────┘
```

### Enable Ingress on Minikube
```bash
minikube addons enable ingress
```

### Ingress YAML
```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: todo-ingress
spec:
  rules:
    - host: todo.local
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: todo-api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: todo-web
                port:
                  number: 80
```

---

## 📝 Complete YAML Files

### manifests/todo-mysql.yml
```yaml
---
apiVersion: v1
kind: Secret
metadata:
  name: mysqlpwd
data:
  rootHost: JQ==
  rootPassword: b2N0b2JlcmZlc3Q=
  rootUser: cm9vdA==

---
apiVersion: mysql.oracle.com/v2
kind: InnoDBCluster
metadata:
  name: todo-mysql
spec:
  secretName: mysqlpwd
  instances: 3
  router:
    instances: 1
  tlsUseSelfSigned: true
```

### manifests/todo-app.yml
```yaml
---
# API Service (ClusterIP - internal)
apiVersion: v1
kind: Service
metadata:
  name: todo-api
spec:
  type: ClusterIP
  selector:
    app: todo-api
  ports:
    - port: 80
      targetPort: 80

---
# API Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: todo-api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: todo-api
  template:
    metadata:
      labels:
        app: todo-api
    spec:
      containers:
        - name: todo-api
          image: ericgregory/todo-api:latest
          ports:
            - containerPort: 80
          volumeMounts:
            - name: secrets
              mountPath: "/usr/src/app/secrets"
      volumes:
        - name: secrets
          secret:
            secretName: mysqlpwd
            defaultMode: 0400

---
# Web Service (LoadBalancer - external)
apiVersion: v1
kind: Service
metadata:
  name: todo-web
spec:
  type: LoadBalancer
  selector:
    app: todo-web
  ports:
    - port: 80
      targetPort: 80

---
# Web Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: todo-web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: todo-web
  template:
    metadata:
      labels:
        app: todo-web
    spec:
      containers:
        - name: todo-web
          image: ericgregory/todo-web:latest
          ports:
            - containerPort: 80
```

---

## 🧹 Clean Up

```bash
kubectl delete -f manifests/todo-app.yml
kubectl delete -f manifests/todo-mysql.yml
minikube stop
```

---

## 🔑 Key Takeaways

| Concept | Summary |
|---------|---------|
| **3-Tier Architecture** | Web → API → Database |
| **ClusterIP** | Internal services (API, Database) |
| **LoadBalancer** | External access (Web) |
| **StatefulSet** | Database with replication |
| **HPA** | Auto-scale based on load |
| **Ingress** | HTTP routing and SSL |

---

## ✅ Chapter Summary

In this chapter, you:
1. ✅ Deployed a complete 3-tier application
2. ✅ Connected frontend → backend → database
3. ✅ Used correct service types for each tier
4. ✅ Learned about Horizontal Pod Autoscaler
5. ✅ Understood Ingress for production routing

---

## 📖 Next Chapter

In **Chapter 12**, we'll explore next steps for your Kubernetes journey - certifications, advanced topics, and resources.

➡️ [Go to Chapter 12: Taking Your Next Steps with Kubernetes](../12-next-steps/README.md)
