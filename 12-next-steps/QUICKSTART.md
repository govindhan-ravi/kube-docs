# Chapter 12: Quick Reference

## 📌 This Chapter is Theory/Resources Only

No commands to run! Read `README.md` for full content.

---

## Certification Paths

| Certification | Focus | Audience |
|---------------|-------|----------|
| **CKA** | Cluster Administration | Operators |
| **CKAD** | Application Development | Developers |
| **CKS** | Security | Security Engineers |

---

## Next Tools to Learn

```bash
# Helm - Package Manager
helm install myrelease bitnami/mysql

# Kustomize - Configuration Management
kubectl apply -k ./overlays/production

# ArgoCD - GitOps
argocd app create myapp --repo https://github.com/...
```

---

## Essential Commands Cheat Sheet

```bash
# Cluster Management
kubectl cluster-info
kubectl get nodes
kubectl describe node <name>

# Workloads
kubectl get pods
kubectl get deployments
kubectl get statefulsets
kubectl get daemonsets

# Networking
kubectl get services
kubectl get ingress
kubectl get endpoints

# Storage
kubectl get pv
kubectl get pvc
kubectl get sc

# Config
kubectl get secrets
kubectl get configmaps

# Debugging
kubectl logs <pod>
kubectl exec -it <pod> -- /bin/bash
kubectl describe <resource> <name>
kubectl get events

# Cleanup
kubectl delete <resource> <name>
kubectl delete -f <file>.yml
```

---

## Resources

- **Docs**: https://kubernetes.io/docs/
- **Tutorials**: https://kubernetes.io/docs/tutorials/
- **Slack**: https://slack.k8s.io/
- **Lens**: https://k8slens.dev/
