#!/usr/bin/env bash
# ==============================================================================
# LET'S MEET — HOSTINGER VPS AUTOMATED SETUP SCRIPT
# OS Target: Ubuntu 22.04 LTS / 24.04 LTS / Debian 12 (Hostinger KVM VPS)
# ==============================================================================

set -e

echo "=========================================================="
echo "  Starting Let's Meet VPS Setup on Hostinger..."
echo "=========================================================="

# 1. Update system packages
sudo apt update && sudo apt upgrade -y

# 2. Install OpenJDK 17 (Java runtime for Spring Boot)
echo "--> Installing OpenJDK 17..."
sudo apt install -y openjdk-17-jdk git curl ufw

# 3. Install MySQL Server
echo "--> Installing MySQL Server..."
sudo apt install -y mysql-server

# 4. Install Nginx & Certbot (SSL)
echo "--> Installing Nginx & Certbot..."
sudo apt install -y nginx certbot python3-certbot-nginx

# 5. Install Node.js 20 LTS (for building React frontend)
echo "--> Installing Node.js 20 LTS..."
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# 6. Create production directories
echo "--> Creating production directories..."
sudo mkdir -p /var/letsmeet/uploads/photos
sudo mkdir -p /var/www/letsmeet/dist
sudo mkdir -p /etc/letsmeet
sudo chmod -R 755 /var/letsmeet
sudo chmod -R 755 /var/www/letsmeet

# 7. Configure firewall (UFW)
echo "--> Configuring Firewall..."
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw --force enable

echo "=========================================================="
echo "  Core Dependencies Installed Successfully!"
echo "  Java version: $(java -version 2>&1 | head -n 1)"
echo "  Node version: $(node -v)"
echo "  Nginx status: $(systemctl is-active nginx)"
echo "  MySQL status: $(systemctl is-active mysql)"
echo "=========================================================="
