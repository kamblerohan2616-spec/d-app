#!/usr/bin/env bash
# ==============================================================================
# LET'S MEET — ONE-COMMAND DEPLOY / UPDATE SCRIPT
# Run this script anytime you push updates to GitHub
# ==============================================================================

set -e

APP_DIR="/root/Dating-app"   # Path where you cloned the repo
WWW_DIR="/var/www/letsmeet/dist"
BACKEND_DIR="/var/letsmeet"

echo "=========================================================="
echo "  Deploying Latest Let's Meet Application..."
echo "=========================================================="

cd "$APP_DIR"

# 1. Pull latest code from GitHub
echo "--> Pulling latest code from GitHub main branch..."
git pull origin main

# 2. Build Frontend
echo "--> Building React frontend..."
cd "$APP_DIR/amoria-frontend"
npm ci
npm run build

echo "--> Copying frontend build to $WWW_DIR..."
sudo rm -rf "$WWW_DIR"/*
sudo cp -r dist/* "$WWW_DIR"/

# 3. Build Backend JAR
echo "--> Building Spring Boot Backend JAR..."
cd "$APP_DIR/backend"
chmod +x ./mvnw
./mvnw clean package -DskipTests

echo "--> Copying backend JAR to $BACKEND_DIR..."
sudo cp target/lets-meet-backend-1.0.0-SNAPSHOT.jar "$BACKEND_DIR/lets-meet-backend.jar"

# 4. Restart services
echo "--> Restarting Let's Meet systemd service..."
sudo systemctl restart letsmeet.service
sudo systemctl reload nginx

echo "=========================================================="
echo "  Deployment Complete! System Status:"
echo "=========================================================="
sudo systemctl status letsmeet.service --no-pager
