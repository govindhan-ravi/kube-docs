# Chapter 2: Setting Up a Kubernetes Learning Environment

## 🎯 Learning Objectives
By the end of this chapter, you will be able to:
- Install and start a local Kubernetes cluster with Minikube on Ubuntu
- Install kubectl for Kubernetes management
- Access your cluster using kubectl, the web dashboard, and Lens (Windows)
- Deploy your first application on Kubernetes

---

## 📚 Understanding Local Kubernetes Options

| Tool | Description | Best For |
|------|-------------|----------|
| **Minikube** ⭐ | Official local K8s, runs in VM or container | Learning (we use this!) |
| **Docker Desktop** | Built-in K8s with Docker | Docker users |
| **kind** | K8s in Docker containers | CI/CD testing |
| **k3s/k3d** | Lightweight K8s distribution | Edge/IoT devices |
| **MicroK8s** | Canonical's minimal K8s | Ubuntu users |

---

## 🔧 Prerequisites Check

### System Requirements
| Requirement | Minimum |
|-------------|---------|
| CPU | 2 cores |
| RAM | 2 GB free |
| Disk Space | 20 GB free |
| Internet | Required for downloading images |

---

# 🐧 UBUNTU INSTALLATION (Minikube & kubectl)

## Step 1: Update Your System

```bash
sudo apt update && sudo apt upgrade -y
```

---

## Step 2: Install Docker on Ubuntu

Docker is required as the container runtime for Minikube.

### Step 2.1: Remove old Docker versions (if any)
```bash
sudo apt remove docker docker-engine docker.io containerd runc
```

### Step 2.2: Install prerequisites
```bash
sudo apt install -y apt-transport-https ca-certificates curl software-properties-common gnupg lsb-release
```

### Step 2.3: Add Docker's official GPG key
```bash
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
```

### Step 2.4: Add Docker repository
```bash
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
```

### Step 2.5: Install Docker
```bash
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
```

### Step 2.6: Add your user to docker group (avoid sudo for docker commands)
```bash
sudo usermod -aG docker $USER
newgrp docker
```

### Step 2.7: Verify Docker installation
```bash
docker --version
docker run hello-world
```

**Expected Output:**
```
Docker version 24.0.x, build xxxxxxx
Hello from Docker!
This message shows that your installation appears to be working correctly.
```

---

## Step 3: Install Minikube on Ubuntu

### Step 3.1: Download Minikube binary
```bash
curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
```

### Step 3.2: Install Minikube
```bash
sudo install minikube-linux-amd64 /usr/local/bin/minikube
```

### Step 3.3: Verify installation
```bash
minikube version
```

**Expected Output:**
```
minikube version: v1.32.0
commit: 8220a6eb95f0a4d75f7f2d7b14cef975f050512d
```

---

## Step 4: Install kubectl on Ubuntu

kubectl is the command-line tool for Kubernetes.

### Step 4.1: Download kubectl
```bash
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
```

### Step 4.2: Install kubectl
```bash
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
```

### Step 4.3: Verify installation
```bash
kubectl version --client
```

**Expected Output:**
```
Client Version: v1.29.0
Kustomize Version: v5.0.4-0.20230601165947-6ce0bf390ce3
```

---

## Step 5: Start Minikube Cluster

### Step 5.1: Start Minikube with Docker driver
```bash
minikube start --driver=docker
```

**Expected Output:**
```
😄  minikube v1.32.0 on Ubuntu 22.04
✨  Using the docker driver based on user configuration
👍  Starting control plane node minikube in cluster minikube
🚜  Pulling base image ...
🔥  Creating docker container (CPUs=2, Memory=4000MB) ...
🐳  Preparing Kubernetes v1.28.3 on Docker 24.0.7 ...
    ▪ Generating certificates and keys ...
    ▪ Booting up control plane ...
    ▪ Configuring RBAC rules ...
🔗  Configuring bridge CNI (Container Networking Interface) ...
🔎  Verifying Kubernetes components...
    ▪ Using image gcr.io/k8s-minikube/storage-provisioner:v5
🌟  Enabled addons: storage-provisioner, default-storageclass
🏄  Done! kubectl is now configured to use "minikube" cluster and "default" namespace by default
```

### Step 5.2: Verify cluster is running
```bash
minikube status
```

**Expected Output:**
```
minikube
type: Control Plane
host: Running
kubelet: Running
apiserver: Running
kubeconfig: Configured
```

### Step 5.3: Test kubectl connection
```bash
kubectl get nodes
```

**Expected Output:**
```
NAME       STATUS   ROLES           AGE   VERSION
minikube   Ready    control-plane   2m    v1.28.3
```

🎉 **Congratulations!** Your Kubernetes cluster is running on Ubuntu!

---

## Step 6: Access Kubernetes Dashboard (Ubuntu)

### Start the dashboard:
```bash
minikube dashboard
```

This opens a web browser with the Kubernetes dashboard GUI.
Press `Ctrl+C` to stop.

---

# 🪟 WINDOWS INSTALLATION (Lens Desktop)

## Step 7: Install Lens Desktop on Windows

Lens is a powerful Kubernetes IDE for managing clusters visually.

### Step 7.1: Download Lens
Go to: https://k8slens.dev/

Or direct download link:
```
https://api.k8slens.dev/binaries/Lens%20Setup%202024.1.230024-latest.exe
```

### Step 7.2: Run the Installer
1. Double-click the downloaded `.exe` file
2. Follow the installation wizard
3. Launch Lens Desktop

### Step 7.3: Create a Lens Account
1. Click "Sign in" or "Create Account"
2. Enter your email and create a password
3. Verify your email

### Step 7.4: Connect to Your Minikube Cluster

**Option A: If Minikube is on the same Windows machine**
1. Open Lens
2. Click "Catalog" in the left sidebar
3. Your Minikube cluster should appear automatically
4. Click on it to connect

**Option B: If Minikube is on Ubuntu (remote server)**
1. On Ubuntu, copy the kubeconfig:
   ```bash
   cat ~/.kube/config
   ```
2. On Windows, create file: `C:\Users\<YourName>\.kube\config`
3. Paste the kubeconfig content
4. You may need to update the server IP to your Ubuntu machine's IP

### Lens Features:
- 📊 Visual cluster overview
- 📝 Built-in terminal
- 📋 Log viewing
- 🔌 Port forwarding
- ✏️ Resource editing
- 📈 Metrics and monitoring

---

# 🪟 WINDOWS: Install Other Useful Tools

## Install VS Code with Kubernetes Extension

### Step 1: Download VS Code
```
https://code.visualstudio.com/download
```

### Step 2: Install Kubernetes Extension
1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Search for "Kubernetes"
4. Install "Kubernetes" by Microsoft

---

## Install kubectl on Windows (Optional - for remote management)

If you want to run kubectl directly from Windows:

### Method 1: Using Chocolatey
```powershell
# Install Chocolatey first if needed
Set-ExecutionPolicy Bypass -Scope Process -Force
iex ((New-Object System.Net.WebClient).DownloadString('https://chocolatey.org/install.ps1'))

# Install kubectl
choco install kubernetes-cli
```

### Method 2: Direct Download
```powershell
# Download kubectl
curl.exe -LO "https://dl.k8s.io/release/v1.29.0/bin/windows/amd64/kubectl.exe"

# Move to a directory in your PATH
Move-Item kubectl.exe C:\Windows\System32\
```

### Verify
```powershell
kubectl version --client
```

---

# 🧪 Exercise: Deploy Your First Application

On your Ubuntu machine where Minikube is running:

### Step 1: Create a Deployment
```bash
kubectl create deployment nginx-test --image=nginx --port=80
```

### Step 2: Verify the Deployment
```bash
kubectl get deployments
kubectl get pods
```

**Expected Output:**
```
NAME         READY   UP-TO-DATE   AVAILABLE   AGE
nginx-test   1/1     1            1           30s

NAME                          READY   STATUS    RESTARTS   AGE
nginx-test-5c4f7f8b9d-x2hj5   1/1     Running   0          30s
```

### Step 3: Expose as a Service
```bash
kubectl expose deployment nginx-test --type=NodePort --port=80
```

### Step 4: Access the Application
```bash
minikube service nginx-test
```

This opens NGINX in your browser!

### Step 5: View in Lens (Windows)
If connected to your cluster, you'll see:
- The nginx-test Deployment
- The nginx-test Pod
- The nginx-test Service

### Step 6: Clean Up
```bash
kubectl delete service nginx-test
kubectl delete deployment nginx-test
```

---

# 📋 Quick Reference Commands

## Minikube Commands (Ubuntu)
```bash
minikube start              # Start the cluster
minikube stop               # Stop the cluster
minikube status             # Check cluster status
minikube delete             # Delete the cluster completely
minikube dashboard          # Open web dashboard
minikube ip                 # Get cluster IP
minikube ssh                # SSH into the node
```

## kubectl Commands
```bash
# View Resources
kubectl get nodes                    # List nodes
kubectl get pods                     # List pods
kubectl get services                 # List services
kubectl get deployments              # List deployments
kubectl get all                      # List all resources

# Detailed Information
kubectl describe node <name>         # Node details
kubectl describe pod <name>          # Pod details

# Create & Delete
kubectl create deployment <name> --image=<image>
kubectl delete deployment <name>

# Debugging
kubectl logs <pod-name>              # View pod logs
kubectl exec -it <pod-name> -- /bin/bash  # Shell into pod
```

---

# ⚠️ Troubleshooting

## Issue: "Cannot connect to the Docker daemon"
```bash
# Make sure Docker is running
sudo systemctl start docker

# Check Docker status
sudo systemctl status docker
```

## Issue: Permission denied for Docker
```bash
# Add user to docker group
sudo usermod -aG docker $USER

# Log out and log back in, or run:
newgrp docker
```

## Issue: Minikube won't start
```bash
# Delete and restart
minikube delete
minikube start --driver=docker
```

## Issue: Not enough memory
```bash
# Start with less memory
minikube start --memory=2048 --driver=docker
```

---

# 🔑 Key Takeaways

| Tool | Platform | Purpose |
|------|----------|---------|
| **Minikube** | Ubuntu | Local Kubernetes cluster |
| **kubectl** | Ubuntu | Kubernetes CLI |
| **Lens** | Windows | GUI for cluster management |
| **VS Code** | Windows | Code editor with K8s extension |

---

## ✅ Chapter Summary

In this chapter, you:
1. ✅ Installed Docker on Ubuntu
2. ✅ Installed Minikube on Ubuntu
3. ✅ Installed kubectl on Ubuntu
4. ✅ Started a local Kubernetes cluster
5. ✅ Installed Lens Desktop on Windows
6. ✅ Deployed your first application

---

## 📖 Next Chapter

In **Chapter 3**, we'll explore the anatomy of a Kubernetes cluster - understanding the control plane, worker nodes, and all the components.

➡️ [Go to Chapter 3: The Anatomy of a Kubernetes Cluster](../03-cluster-anatomy/README.md)
