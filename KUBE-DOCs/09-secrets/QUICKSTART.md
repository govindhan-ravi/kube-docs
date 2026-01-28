# Chapter 9: Quick Step-by-Step

## 🚀 Start Cluster
```bash
minikube start
```

---

## Create and Use Secrets

```bash
# Step 1: Create a Secret
kubectl create secret generic mysqlpwd \
  --from-literal=password=octoberfest

# Step 2: Verify Secret
kubectl get secrets
kubectl describe secret mysqlpwd

# Step 3: View Secret (base64 encoded)
kubectl get secret mysqlpwd -o yaml

# Step 4: Decode the value
echo 'b2N0b2JlcmZlc3Q=' | base64 --decode
# Output: octoberfest
```

---

## Deploy MySQL with Secret

```bash
# Step 5: Apply complete MySQL setup
kubectl apply -f manifests/todo-mysql.yml

# Step 6: Wait for pod
kubectl get pods -w
# Press Ctrl+C when ready

# Step 7: Connect to MySQL
kubectl exec -it todo-mysql-0 -- /bin/bash

mysql -u root -p
# Password: octoberfest (from Secret!)
exit
exit
```

---

## Deploy App with Volume-Mounted Secret

```bash
# Step 8: Deploy dbcheck app
kubectl apply -f manifests/5min-dbcheck.yml

# Step 9: Check logs
kubectl logs -f 5min-dbcheck-<pod-id>
```

---

## Clean Up

```bash
kubectl delete -f manifests/5min-dbcheck.yml
kubectl delete -f manifests/todo-mysql.yml
kubectl delete secret mysqlpwd
minikube stop
```

---

## Key Commands

```bash
kubectl get secrets                     # List secrets
kubectl describe secret <name>          # Secret details (no value)
kubectl get secret <name> -o yaml       # See base64 value
kubectl create secret generic <name> --from-literal=key=value
```

---

## Using Secret in YAML

### As Environment Variable:
```yaml
env:
  - name: MYSQL_ROOT_PASSWORD
    valueFrom:
      secretKeyRef:
        name: mysqlpwd
        key: password
```

### As Volume Mount:
```yaml
volumeMounts:
  - name: secrets
    mountPath: "/app/secrets"
volumes:
  - name: secrets
    secret:
      secretName: mysqlpwd
```
