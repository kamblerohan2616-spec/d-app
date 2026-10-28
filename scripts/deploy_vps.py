import os
import sys
import time
import paramiko

SERVER_IP = os.environ.get("VPS_IP", "187.126.125.36")
SERVER_USER = os.environ.get("VPS_USER", "root")
SERVER_PASS = os.environ.get("VPS_PASS", "Amoria@Server2026")
LOCAL_ARCHIVE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "deploy.tar.gz")
REMOTE_DEST = "/var/www/amoria/deploy.tar.gz"

if not os.path.exists(LOCAL_ARCHIVE):
    print(f"Error: {LOCAL_ARCHIVE} does not exist!")
    sys.exit(1)

file_size = os.path.getsize(LOCAL_ARCHIVE)
print(f"--> Found {LOCAL_ARCHIVE} ({file_size / (1024*1024):.2f} MB)")

print(f"--> Connecting to {SERVER_USER}@{SERVER_IP}...")
ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER_IP, port=22, username=SERVER_USER, password=SERVER_PASS, timeout=30)
print("--> SSH Connected successfully!")

# SFTP upload
print(f"--> Uploading deploy.tar.gz via SFTP to {REMOTE_DEST}...")
sftp = ssh.open_sftp()

last_percent = [-1]
start_time = time.time()

def progress_callback(transferred, total):
    percent = int((transferred / total) * 100)
    if percent % 10 == 0 and percent != last_percent[0]:
        last_percent[0] = percent
        elapsed = time.time() - start_time
        speed = (transferred / (1024 * 1024)) / max(elapsed, 0.1)
        print(f"    Upload progress: {percent}% ({transferred / (1024*1024):.1f}/{total / (1024*1024):.1f} MB) at {speed:.2f} MB/s")

sftp.put(LOCAL_ARCHIVE, REMOTE_DEST, callback=progress_callback)
sftp.close()
print("--> SFTP Upload Complete!")

# Remote extraction and reload
remote_cmd = (
    "cd /var/www/amoria && "
    "tar -zxvf deploy.tar.gz && "
    "mkdir -p /var/www/amoria/frontend/dist /var/www/amoria/backend /var/letsmeet/uploads/photos && "
    "cp -rf dist/* /var/www/amoria/frontend/dist/ && "
    "cp -rf dist/* /var/www/amoria/ && "
    "cp -f app.jar /var/www/amoria/backend/app.jar && "
    "cp -f amoria-backend-1.0.0-SNAPSHOT.jar /var/www/amoria/backend/ && "
    "chown -R www-data:www-data /var/letsmeet/uploads && "
    "chmod -R 775 /var/letsmeet/uploads && "
    "chmod -R 777 /var/letsmeet/uploads/photos && "
    "systemctl restart amoria.service && "
    "systemctl reload nginx && "
    "sleep 3 && "
    "systemctl status amoria.service --no-pager | head -n 15 && "
    "systemctl status nginx --no-pager | head -n 10"
)

print("--> Executing remote extraction, deployment, and service reload...")
stdin, stdout, stderr = ssh.exec_command(remote_cmd, get_pty=True)
exit_status = stdout.channel.recv_exit_status()
out = stdout.read().decode('utf-8', errors='replace')
err = stderr.read().decode('utf-8', errors='replace')

print("\n--- Remote Output ---")
print(out)
if err:
    print("\n--- Remote Errors ---")
    print(err)

if exit_status == 0:
    print("\n--> DEPLOYMENT SUCCESSFUL! Live at https://letsmeet.tech")
else:
    print(f"\n--> Deployment exited with code {exit_status}")

ssh.close()
