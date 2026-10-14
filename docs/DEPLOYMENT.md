# ==============================================================================
# LET'S MEET — HOSTINGER VPS PRODUCTION DEPLOYMENT GUIDE
# Server IP: 187.126.125.36
# Domain: https://letsmeet.tech
# Server Paths:
#   Frontend Nginx Root: /var/www/amoria/frontend/dist/
#   Backend JAR:         /var/www/amoria/backend/app.jar
#   Systemd Service:     amoria.service
# ==============================================================================

## Standard 3-Step Deployment Workflow

### 1. Build and Package (Local PowerShell)
Run from project root `c:\Dating app\Dating-app-main`:
```powershell
# Build frontend
npm --prefix "amoria-frontend" run build

# Build backend JAR
cd backend
.\mvnw.cmd package -DskipTests
cd ..

# Prepare JAR copies and pack deploy.tar.gz
Copy-Item "backend\target\lets-meet-backend-1.0.0-SNAPSHOT.jar" "backend\target\amoria-backend-1.0.0-SNAPSHOT.jar" -Force
Copy-Item "backend\target\lets-meet-backend-1.0.0-SNAPSHOT.jar" "backend\target\app.jar" -Force
tar -czvf deploy.tar.gz -C backend\target amoria-backend-1.0.0-SNAPSHOT.jar app.jar -C "..\..\amoria-frontend" dist
```

### 2. Upload to Hostinger VPS (Local PowerShell)
```powershell
scp "c:\Dating app\Dating-app-main\deploy.tar.gz" root@187.126.125.36:/var/www/amoria/
```
*(Enter VPS root password when prompted)*

### 3. Extract and Reload (Hostinger Web Console)
Paste this single command on the Hostinger VPS terminal:
```bash
cd /var/www/amoria && tar -zxvf deploy.tar.gz && mkdir -p /var/www/amoria/frontend/dist /var/www/amoria/backend && cp -rf dist/* /var/www/amoria/frontend/dist/ && cp -rf dist/* /var/www/amoria/ && cp -f app.jar /var/www/amoria/backend/app.jar && cp -f amoria-backend-1.0.0-SNAPSHOT.jar /var/www/amoria/backend/ && systemctl restart amoria.service && systemctl reload nginx
```
