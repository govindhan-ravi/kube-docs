# Chapter 3: Quick Step-by-Step

## 🚀 Start Cluster
```bash
minikube start
```

## 📋 Step 1: View Nodes
```bash
kubectl get nodes
```

## 📋 Step 2: Describe Node
```bash
kubectl describe node minikube
```

## 📋 Step 3: View Control Plane Components
```bash
kubectl get pods -n kube-system
```

## 📋 Step 4: Check Namespaces
```bash
kubectl get namespaces
```

## 📋 Step 5: Cluster Info
```bash
kubectl cluster-info
```

---

## Key Components Cheat Sheet

| Component | Location | Role |
|-----------|----------|------|
| kube-apiserver | Control Plane | API gateway |
| etcd | Control Plane | State storage |
| kube-scheduler | Control Plane | Pod placement |
| controller-manager | Control Plane | State maintenance |
| kubelet | Every Node | Pod management |
| kube-proxy | Every Node | Networking |
