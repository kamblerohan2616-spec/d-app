# ==============================================================================
# LET'S MEET -- ONE-CLICK POWERSHELL BUILD AND UPLOAD SCRIPT
# Usage: .\scripts\deploy-production.ps1
# ==============================================================================

$ServerIP = "187.126.125.36"
$ServerDest = "root@$($ServerIP):/var/www/amoria/"
$RootPath = (Get-Item -Path ".").FullName

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Let's Meet - Building Production Deployment Package...  " -ForegroundColor Cyan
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
$Staging = "$RootPath\deploy_staging"
New-Item -ItemType Directory -Force -Path $Staging | Out-Null
Copy-Item "$RootPath\backend\target\lets-meet-backend-1.0.0-SNAPSHOT.jar" "$Staging\app.jar" -Force
Copy-Item "$RootPath\backend\target\lets-meet-backend-1.0.0-SNAPSHOT.jar" "$Staging\amoria-backend-1.0.0-SNAPSHOT.jar" -Force
Copy-Item "$RootPath\amoria-frontend\dist" "$Staging\dist" -Recurse -Force
tar -czvf deploy.tar.gz -C $Staging .
Remove-Item -Recurse -Force $Staging

# 4. Upload via SCP
Write-Host "--> 4. Uploading to Hostinger VPS ($ServerIP)..." -ForegroundColor Yellow
Write-Host "Please enter your VPS root password when prompted:" -ForegroundColor Green
scp "$RootPath\deploy.tar.gz" $ServerDest

# 5. Extract and Restart on VPS via SSH
Write-Host "--> 5. Reloading application on Hostinger VPS..." -ForegroundColor Yellow
Write-Host "Please enter your VPS root password one more time to reload services:" -ForegroundColor Green
$RemoteCmd = 'cd /var/www/amoria ; tar -zxvf deploy.tar.gz ; mkdir -p /var/www/amoria/frontend/dist /var/www/amoria/backend /var/letsmeet/uploads/photos ; cp -rf dist/* /var/www/amoria/frontend/dist/ ; cp -rf dist/* /var/www/amoria/ ; cp -f app.jar /var/www/amoria/backend/app.jar ; cp -f amoria-backend-1.0.0-SNAPSHOT.jar /var/www/amoria/backend/ ; chown -R www-data:www-data /var/letsmeet/uploads ; chmod -R 775 /var/letsmeet/uploads ; chmod -R 777 /var/letsmeet/uploads/photos ; systemctl restart amoria.service ; systemctl reload nginx'
ssh "root@$ServerIP" $RemoteCmd

Write-Host "==========================================================" -ForegroundColor Green
Write-Host "  DEPLOYMENT COMPLETE! Live at https://letsmeet.tech       " -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Green
