# Chapter 2: Quick Step-by-Step Setup

## 🐧 UBUNTU: Install Everything

```bash
# 1. Update system
sudo apt update && sudo apt upgrade -y

# 2. Install Docker
sudo apt install -y apt-transport-https ca-certificates curl software-properties-common gnupg lsb-release
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
sudo usermod -aG docker $USER
newgrp docker

# 3. Verify Docker
docker --version

# 4. Install Minikube
curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
sudo install minikube-linux-amd64 /usr/local/bin/minikube
minikube version

# 5. Install kubectl
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
kubectl version --client

# 6. Start Minikube
minikube start --driver=docker

# 7. Verify cluster
minikube status
kubectl get nodes
```

---

## 🪟 WINDOWS: Install Lens

1. Download: https://k8slens.dev/
2. Run installer
3. Create account
4. Connect to cluster

---

## 🧪 Quick Test

```bash
# Deploy nginx
kubectl create deployment nginx-test --image=nginx --port=80

# Expose it
kubectl expose deployment nginx-test --type=NodePort --port=80

# Access it
minikube service nginx-test

# Clean up
kubectl delete service nginx-test
kubectl delete deployment nginx-test
```

---

## Essential Commands

```bash
minikube start          # Start cluster
minikube stop           # Stop cluster
minikube status         # Check status
minikube dashboard      # Open web UI
kubectl get nodes       # List nodes
kubectl get pods        # List pods
```
