# Chapter 3: The Anatomy of a Kubernetes Cluster

## 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Understand all core components of a Kubernetes cluster
- Explain how control plane and worker nodes work together
- Describe different cluster architectural patterns
- Explore your cluster's components using kubectl

---

## 📚 What is a Kubernetes Cluster?

A **Kubernetes cluster** is a set of machines (called **nodes**) that run containerized applications managed by Kubernetes.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         KUBERNETES CLUSTER                               │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │                      CONTROL PLANE                               │   │
│   │   (The "Brain" - Manages the cluster)                           │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                              │                                           │
│                              │ (communicates with)                       │
│                              ▼                                           │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │                     WORKER NODES                                 │   │
│   │   (The "Hands" - Run your applications)                         │   │
│   │                                                                  │   │
│   │   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐          │   │
│   │   │   Node 1    │   │   Node 2    │   │   Node 3    │          │   │
│   │   │ ┌───┐ ┌───┐ │   │ ┌───┐ ┌───┐ │   │ ┌───┐ ┌───┐ │          │   │
│   │   │ │Pod│ │Pod│ │   │ │Pod│ │Pod│ │   │ │Pod│ │Pod│ │          │   │
│   │   │ └───┘ └───┘ │   │ └───┘ └───┘ │   │ └───┘ └───┘ │          │   │
│   │   └─────────────┘   └─────────────┘   └─────────────┘          │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Two Types of Nodes

| Node Type | Role | Responsibility |
|-----------|------|----------------|
| **Control Plane** | Manager | Decides what runs where, monitors cluster health |
| **Worker Node** | Worker | Actually runs your containerized applications |

---

## 🧩 Components on EVERY Node

Every node (whether control plane or worker) has these components:

```
┌─────────────────────────────────────────────────────────────────┐
│                        EVERY NODE HAS:                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│   ┌────────────────────────────────────────────────────────┐   │
│   │  1️⃣  CONTAINER RUNTIME                                  │   │
│   │      (containerd, CRI-O, or Docker)                     │   │
│   │      Actually runs the containers                       │   │
│   └────────────────────────────────────────────────────────┘   │
│                              │                                  │
│                              ▼                                  │
│   ┌────────────────────────────────────────────────────────┐   │
│   │  2️⃣  KUBELET                                            │   │
│   │      Agent that talks to control plane                  │   │
│   │      Manages pods on this node                          │   │
│   │      Reports node status back to control plane          │   │
│   └────────────────────────────────────────────────────────┘   │
│                              │                                  │
│                              ▼                                  │
│   ┌────────────────────────────────────────────────────────┐   │
│   │  3️⃣  KUBE-PROXY                                         │   │
│   │      Manages network rules on the node                  │   │
│   │      Enables pod-to-pod communication                   │   │
│   │      Handles service load balancing                     │   │
│   └────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Detailed Explanation

| Component | What It Does | Analogy |
|-----------|--------------|---------|
| **Container Runtime** | Pulls images, starts/stops containers | The engine that runs containers |
| **kubelet** | Receives instructions, manages pods, reports status | Factory floor supervisor |
| **kube-proxy** | Configures networking, routes traffic | Network administrator |

---

## 🎛️ Control Plane Components

The control plane is the "brain" of the cluster. It has these components:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         CONTROL PLANE                                    │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │                      KUBE-API-SERVER                             │   │
│   │   • Front door to the cluster                                   │   │
│   │   • All requests go through here                                │   │
│   │   • RESTful API interface                                       │   │
│   │   • Authenticates and authorizes requests                       │   │
│   └───────────────────────────────┬─────────────────────────────────┘   │
│                                   │                                      │
│               ┌───────────────────┼───────────────────┐                  │
│               ▼                   ▼                   ▼                  │
│   ┌───────────────────┐ ┌─────────────────┐ ┌────────────────────┐      │
│   │   ETCD            │ │  KUBE-SCHEDULER │ │ CONTROLLER-MANAGER │      │
│   │                   │ │                 │ │                    │      │
│   │ • Key-value store │ │ • Watches for   │ │ • Monitors cluster │      │
│   │ • Cluster state   │ │   new pods      │ │   state            │      │
│   │ • Configuration   │ │ • Assigns pods  │ │ • Makes changes    │      │
│   │ • Source of truth │ │   to nodes      │ │   to match desired │      │
│   │                   │ │                 │ │   state            │      │
│   └───────────────────┘ └─────────────────┘ └────────────────────┘      │
│                                                                          │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │                  CLOUD-CONTROLLER-MANAGER (Optional)             │   │
│   │   • Only for cloud providers (AWS, Azure, GCP)                  │   │
│   │   • Manages cloud-specific resources (load balancers, etc.)     │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Control Plane Components Explained

#### 1. kube-apiserver (The Front Door)
```
YOU (kubectl) ──▶ API SERVER ──▶ Everything else
```
- **What:** REST API that exposes the Kubernetes API
- **Role:** All communication goes through this component
- **Example:** When you run `kubectl get pods`, it talks to the API server

#### 2. etcd (The Database)
```
┌─────────────────────────────────────┐
│              ETCD                   │
├─────────────────────────────────────┤
│  Key             │  Value           │
├───────────────────┼─────────────────┤
│  pod/nginx-abc   │  {spec...}       │
│  service/nginx   │  {spec...}       │
│  deploy/nginx    │  {spec...}       │
└─────────────────────────────────────┘
```
- **What:** Distributed key-value store
- **Role:** Stores ALL cluster state and configuration
- **Important:** Only the API server communicates with etcd directly

#### 3. kube-scheduler (The Matchmaker)
```
New Pod Created ──▶ SCHEDULER ──▶ "This pod should run on Node 2"
                        │
                        ├── Check resource requirements
                        ├── Check node capacity
                        ├── Check affinity/anti-affinity rules
                        └── Select best node
```
- **What:** Watches for unscheduled pods
- **Role:** Decides which node should run each pod

#### 4. kube-controller-manager (The Watchdog)
```
Desired State: 3 nginx pods
                 │
    ┌────────────┴────────────┐
    │   CONTROLLER-MANAGER    │
    │   "Only 2 pods running! │
    │    I need to create 1"  │
    └─────────────────────────┘
                 │
                 ▼
Actual State: 3 nginx pods ✅
```
- **What:** Runs controller loops
- **Role:** Ensures actual state matches desired state

**Types of Controllers:**
| Controller | What It Manages |
|------------|-----------------|
| Node Controller | Monitors node health |
| Replication Controller | Maintains correct number of pods |
| Endpoints Controller | Populates endpoints objects |
| Service Account Controller | Creates default accounts |

---

## 🏗️ Cluster Architectural Patterns

### Pattern 1: Single-Node Cluster (Minikube)

```
┌─────────────────────────────────────────┐
│            SINGLE NODE                  │
│      (Control Plane + Worker)           │
├─────────────────────────────────────────┤
│                                         │
│   Control Plane Components:             │
│   • API Server                          │
│   • Scheduler                           │
│   • Controller Manager                  │
│   • etcd                                │
│                                         │
│   + Worker Node Components:             │
│   • kubelet                             │
│   • kube-proxy                          │
│   • Container Runtime                   │
│                                         │
│   + Your Pods!                          │
│   ┌─────┐ ┌─────┐ ┌─────┐              │
│   │ Pod │ │ Pod │ │ Pod │              │
│   └─────┘ └─────┘ └─────┘              │
│                                         │
└─────────────────────────────────────────┘
```
**Use Case:** Learning, development, testing
**Our Minikube cluster uses this pattern!**

### Pattern 2: Single Control Plane + Multiple Workers

```
                    ┌───────────────────┐
                    │  CONTROL PLANE    │
                    │  (Single node)    │
                    └─────────┬─────────┘
                              │
            ┌─────────────────┼─────────────────┐
            ▼                 ▼                 ▼
┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐
│   WORKER NODE 1   │ │   WORKER NODE 2   │ │   WORKER NODE 3   │
│   ┌─────┐ ┌─────┐ │ │   ┌─────┐ ┌─────┐ │ │   ┌─────┐ ┌─────┐ │
│   │ Pod │ │ Pod │ │ │   │ Pod │ │ Pod │ │ │   │ Pod │ │ Pod │ │
│   └─────┘ └─────┘ │ │   └─────┘ └─────┘ │ │   └─────┘ └─────┘ │
└───────────────────┘ └───────────────────┘ └───────────────────┘
```
**Use Case:** Small production, staging
**Risk:** Single point of failure in control plane

### Pattern 3: High Availability (HA) Cluster

```
                        LOAD BALANCER
                             │
         ┌───────────────────┼───────────────────┐
         ▼                   ▼                   ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│ CONTROL PLANE 1 │ │ CONTROL PLANE 2 │ │ CONTROL PLANE 3 │
│   (Primary)     │ │   (Standby)     │ │   (Standby)     │
│                 │ │                 │ │                 │
│ • API Server    │ │ • API Server    │ │ • API Server    │
│ • Scheduler     │ │ • Scheduler     │ │ • Scheduler     │
│ • Controller    │ │ • Controller    │ │ • Controller    │
│ • etcd          │ │ • etcd          │ │ • etcd          │
└─────────────────┘ └─────────────────┘ └─────────────────┘
         │                   │                   │
         └───────────────────┴───────────────────┘
                             │
         ┌───────────────────┼───────────────────┐
         ▼                   ▼                   ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│   WORKER NODE   │ │   WORKER NODE   │ │   WORKER NODE   │
│   ┌───┐ ┌───┐   │ │   ┌───┐ ┌───┐   │ │   ┌───┐ ┌───┐   │
│   │Pod│ │Pod│   │ │   │Pod│ │Pod│   │ │   │Pod│ │Pod│   │
│   └───┘ └───┘   │ │   └───┘ └───┘   │ │   └───┘ └───┘   │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```
**Use Case:** Production workloads
**Benefit:** No single point of failure!

---

## 🧪 Step-by-Step Exercise: Explore Your Cluster

Let's explore the components we just learned about!

### Step 1: Start Minikube
```powershell
minikube start
```

### Step 2: View Your Nodes
```powershell
kubectl get nodes
```

**Expected Output:**
```
NAME       STATUS   ROLES           AGE   VERSION
minikube   Ready    control-plane   5m    v1.28.3
```

**Understanding the Output:**
| Column | Meaning |
|--------|---------|
| NAME | Node name (minikube) |
| STATUS | Ready means healthy |
| ROLES | control-plane = this node manages the cluster |
| AGE | How long the node has been running |
| VERSION | Kubernetes version |

### Step 3: Get Detailed Node Information
```powershell
kubectl describe node minikube
```

This shows A LOT of information. Let's understand key sections:

**Section 1: Basic Info**
```
Name:               minikube
Roles:              control-plane
Labels:             kubernetes.io/hostname=minikube
                    node-role.kubernetes.io/control-plane=
```

**Section 2: System Info**
```
System Info:
  Machine ID:                 xxxxx
  System UUID:                xxxxx
  OS Image:                   Ubuntu 22.04 LTS
  Operating System:           linux
  Architecture:               amd64
  Container Runtime Version:  containerd://1.6.24
  Kubelet Version:           v1.28.3
  Kube-Proxy Version:        v1.28.3
```

**Section 3: Capacity & Resources**
```
Capacity:
  cpu:                2
  memory:             4028120Ki
  pods:               110
```

### Step 4: View Control Plane Components
```powershell
kubectl get pods -n kube-system
```

**Expected Output:**
```
NAME                               READY   STATUS    RESTARTS   AGE
coredns-5dd5756b68-xxxxx           1/1     Running   0          10m
etcd-minikube                      1/1     Running   0          10m
kube-apiserver-minikube            1/1     Running   0          10m
kube-controller-manager-minikube   1/1     Running   0          10m
kube-proxy-xxxxx                   1/1     Running   0          10m
kube-scheduler-minikube            1/1     Running   0          10m
storage-provisioner                1/1     Running   0          10m
```

**Identify the Components:**
| Pod Name | Component |
|----------|-----------|
| `etcd-minikube` | Our key-value store |
| `kube-apiserver-minikube` | The API server |
| `kube-controller-manager-minikube` | The controller manager |
| `kube-scheduler-minikube` | The scheduler |
| `kube-proxy-xxxxx` | Network proxy |
| `coredns-xxxxx` | DNS service for the cluster |

### Step 5: Check Component Health
```powershell
kubectl get componentstatuses
```

Or the shorter version:
```powershell
kubectl get cs
```

**Note:** This command may be deprecated in newer versions. Use:
```powershell
kubectl get --raw='/readyz?verbose'
```

### Step 6: View Namespaces
```powershell
kubectl get namespaces
```

**Expected Output:**
```
NAME              STATUS   AGE
default           Active   15m
kube-node-lease   Active   15m
kube-public       Active   15m
kube-system       Active   15m
```

**Namespaces Explained:**
| Namespace | Purpose |
|-----------|---------|
| `default` | Where your apps go (unless specified) |
| `kube-system` | Kubernetes system components |
| `kube-public` | Publicly accessible data |
| `kube-node-lease` | Node heartbeat data |

### Step 7: Explore the API Server
```powershell
kubectl cluster-info
```

**Expected Output:**
```
Kubernetes control plane is running at https://127.0.0.1:xxxxx
CoreDNS is running at https://127.0.0.1:xxxxx/api/v1/namespaces/kube-system/services/kube-dns:dns/proxy
```

---

## 🗺️ How It All Works Together

Here's the flow when you deploy an application:

```
Step 1: You run a command
┌──────────────────────────────────────────────────────────────────────────┐
│  $ kubectl create deployment nginx --image=nginx                         │
└────────────────────────────────────────────────────────┬─────────────────┘
                                                          │
Step 2: Request goes to API Server                        ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  API SERVER receives request, validates, stores in etcd                  │
└────────────────────────────────────────────────────────┬─────────────────┘
                                                          │
Step 3: Scheduler assigns a node                          ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  SCHEDULER sees unscheduled pod, picks a node, updates etcd              │
└────────────────────────────────────────────────────────┬─────────────────┘
                                                          │
Step 4: Kubelet creates the pod                           ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  KUBELET on the node sees assigned pod, tells container runtime          │
│  to pull image and start container                                       │
└────────────────────────────────────────────────────────┬─────────────────┘
                                                          │
Step 5: Container is running!                             ▼
┌──────────────────────────────────────────────────────────────────────────┐
│  🎉 Your NGINX container is now running in a pod!                        │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 🔑 Key Takeaways

| Component | Location | Role |
|-----------|----------|------|
| **kube-apiserver** | Control Plane | Front door, all requests go here |
| **etcd** | Control Plane | Stores all cluster state |
| **kube-scheduler** | Control Plane | Assigns pods to nodes |
| **kube-controller-manager** | Control Plane | Maintains desired state |
| **kubelet** | Every Node | Manages pods on node |
| **kube-proxy** | Every Node | Handles networking |
| **Container Runtime** | Every Node | Runs containers |

---

## ✅ Chapter Summary

In this chapter, you learned:
1. ✅ What makes up a Kubernetes cluster
2. ✅ Components on every node (kubelet, kube-proxy, container runtime)
3. ✅ Control plane components (API server, etcd, scheduler, controller manager)
4. ✅ Different cluster architectures (single-node, HA)
5. ✅ How to explore your cluster with kubectl

---

## 📖 Next Chapter

In **Chapter 4**, we'll meet the Kubernetes API and learn about Pods - the fundamental building block of Kubernetes.

➡️ [Go to Chapter 4: Meet the Kubernetes API](../04-kubernetes-api/README.md)
