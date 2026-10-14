# ==============================================================================
# LET'S MEET — ONE-CLICK POWERSHELL BUILD & UPLOAD SCRIPT
# Usage: .\scripts\deploy-production.ps1
# ==============================================================================

$ServerIP = "187.126.125.36"
$ServerDest = "root@$($ServerIP):/var/www/amoria/"
$RootPath = (Get-Item -Path ".").FullName

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Let's Meet — Building Production Deployment Package...  " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Build Frontend
Write-Host "--> 1. Building Frontend (Vite)..." -ForegroundColor Yellow
npm --prefix "amoria-frontend" run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "Frontend build failed!" -ForegroundColor Red
    exit 1
}

# 2. Build Backend
Write-Host "--> 2. Building Backend JAR (Maven)..." -ForegroundColor Yellow
cd "$RootPath\backend"
& ".\mvnw.cmd" package -DskipTests
cd "$RootPath"
if ($LASTEXITCODE -ne 0) {
    Write-Host "Backend build failed!" -ForegroundColor Red
    exit 1
}

# 3. Create deploy.tar.gz bundle
Write-Host "--> 3. Creating deploy.tar.gz..." -ForegroundColor Yellow
Copy-Item "backend\target\lets-meet-backend-1.0.0-SNAPSHOT.jar" "backend\target\amoria-backend-1.0.0-SNAPSHOT.jar" -Force
Copy-Item "backend\target\lets-meet-backend-1.0.0-SNAPSHOT.jar" "backend\target\app.jar" -Force
tar -czvf deploy.tar.gz -C backend\target amoria-backend-1.0.0-SNAPSHOT.jar app.jar -C "$RootPath\amoria-frontend" dist

# 4. Upload via SCP
Write-Host "--> 4. Uploading to Hostinger VPS ($ServerIP)..." -ForegroundColor Yellow
Write-Host "Please enter your VPS root password when prompted:" -ForegroundColor Green
scp "$RootPath\deploy.tar.gz" $ServerDest

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "  Upload Complete! Now run this on Hostinger Console:    " -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "cd /var/www/amoria && tar -zxvf deploy.tar.gz && mkdir -p /var/www/amoria/frontend/dist /var/www/amoria/backend && cp -rf dist/* /var/www/amoria/frontend/dist/ && cp -rf dist/* /var/www/amoria/ && cp -f app.jar /var/www/amoria/backend/app.jar && cp -f amoria-backend-1.0.0-SNAPSHOT.jar /var/www/amoria/backend/ && systemctl restart amoria.service && systemctl reload nginx" -ForegroundColor White
