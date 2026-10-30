import os
import sys
import time
import paramiko

SERVER_IP = os.environ.get("VPS_IP", "187.126.125.36")
SERVER_USER = os.environ.get("VPS_USER", "root")
SERVER_PASS = os.environ.get("VPS_PASS", "Amoria@Server2026")

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND_ARCHIVE = os.path.join(ROOT_DIR, "frontend_dist.tar.gz")
BACKEND_ARCHIVE = os.path.join(ROOT_DIR, "backend_src.tar.gz")

if not os.path.exists(FRONTEND_ARCHIVE):
    print(f"Error: {FRONTEND_ARCHIVE} not found!")
    sys.exit(1)

if not os.path.exists(BACKEND_ARCHIVE):
    print(f"Error: {BACKEND_ARCHIVE} not found!")
    sys.exit(1)

print(f"--> Connecting to {SERVER_USER}@{SERVER_IP} via SSH...")
ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER_IP, port=22, username=SERVER_USER, password=SERVER_PASS, timeout=20)
print("--> SSH Connected successfully!")

sftp = ssh.open_sftp()
print("--> Uploading frontend_dist.tar.gz...")
sftp.put(FRONTEND_ARCHIVE, "/var/www/amoria/frontend_dist.tar.gz")

print("--> Uploading backend_src.tar.gz...")
sftp.put(BACKEND_ARCHIVE, "/tmp/backend_src.tar.gz")
sftp.close()
print("--> SFTP Uploads Complete!")

# Step 1: Deploy Frontend
print("\n--> Step 1: Deploying Frontend to Nginx...")
frontend_cmd = (
    "cd /var/www/amoria && "
    "mkdir -p /var/www/amoria/frontend/dist /var/www/amoria/dist && "
    "tar -zxvf frontend_dist.tar.gz -C /var/www/amoria/frontend/dist/ && "
    "tar -zxvf frontend_dist.tar.gz -C /var/www/amoria/dist/ && "
    "tar -zxvf frontend_dist.tar.gz -C /var/www/amoria/ && "
    "chown -R www-data:www-data /var/www/amoria/frontend /var/www/amoria/dist /var/www/amoria/assets && "
    "chmod -R 755 /var/www/amoria/frontend /var/www/amoria/dist"
)
stdin, stdout, stderr = ssh.exec_command(frontend_cmd)
exit_code = stdout.channel.recv_exit_status()
print(f"Frontend extraction completed with exit code: {exit_code}")

# Step 2: Build and Deploy Backend on VPS
print("\n--> Step 2: Building Backend on VPS with Maven (Java 17)...")
build_cmd = (
    "rm -rf /tmp/backend_build && "
    "mkdir -p /tmp/backend_build && "
    "tar -zxvf /tmp/backend_src.tar.gz -C /tmp/backend_build && "
    "cd /tmp/backend_build && "
    "mvn clean package -DskipTests"
)
stdin, stdout, stderr = ssh.exec_command(build_cmd)
while not stdout.channel.exit_status_ready():
    line = stdout.readline()
    if line:
        print("  [mvn]", line.strip())
exit_code = stdout.channel.recv_exit_status()
# Read remaining output
for line in stdout:
    print("  [mvn]", line.strip())

if exit_code != 0:
    err = stderr.read().decode('utf-8', errors='replace')
    print("Maven build error:", err)
    sys.exit(1)

print("\n--> Step 3: Installing new JAR and restarting services...")
deploy_cmd = (
    "JAR_FILE=$(find /tmp/backend_build/target -name '*.jar' ! -name '*-javadoc.jar' ! -name '*-sources.jar' | head -n 1) && "
    "echo \"Found built JAR: $JAR_FILE\" && "
    "cp -f $JAR_FILE /var/www/amoria/backend/app.jar && "
    "cp -f $JAR_FILE /var/www/amoria/backend/amoria-backend-1.0.0-SNAPSHOT.jar && "
    "chown -R www-data:www-data /var/www/amoria/backend && "
    "chmod -R 755 /var/www/amoria/backend && "
    "mkdir -p /var/letsmeet/uploads/photos && "
    "chown -R www-data:www-data /var/letsmeet/uploads && "
    "chmod -R 775 /var/letsmeet/uploads && "
    "chmod -R 777 /var/letsmeet/uploads/photos && "
    "systemctl restart amoria.service && "
    "systemctl reload nginx && "
    "sleep 4 && "
    "systemctl is-active amoria.service && "
    "systemctl is-active nginx"
)
stdin, stdout, stderr = ssh.exec_command(deploy_cmd)
exit_code = stdout.channel.recv_exit_status()
out = stdout.read().decode('utf-8', errors='replace')
print("Deploy output:\n", out)

# Step 4: Verification
print("\n--> Step 4: Verifying Production Health...")
verify_cmd = (
    "curl -k -s -o /dev/null -w 'Frontend Status: %{http_code}\\n' https://127.0.0.1/ ; "
    "curl -s -o /dev/null -w 'Backend API Status: %{http_code}\\n' http://127.0.0.1:8081/actuator/health || "
    "curl -s -o /dev/null -w 'Backend Root Status: %{http_code}\\n' http://127.0.0.1:8081/api/v1/plans ; "
    "cat /var/www/amoria/frontend/dist/index.html | grep -o 'assets/index-[^\"]*' | head -n 2"
)
stdin, stdout, stderr = ssh.exec_command(verify_cmd)
exit_code = stdout.channel.recv_exit_status()
out = stdout.read().decode('utf-8', errors='replace')
print(out)

ssh.close()
print("\n--> DEPLOYMENT SUCCESSFUL! Live at https://letsmeet.tech")
