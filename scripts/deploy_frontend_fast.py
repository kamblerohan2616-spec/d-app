import os
import sys
import paramiko

SERVER_IP = os.environ.get("VPS_IP", "187.126.125.36")
SERVER_USER = os.environ.get("VPS_USER", "root")
SERVER_PASS = os.environ.get("VPS_PASS", "Amoria@Server2026")
LOCAL_ARCHIVE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "frontend_dist.tar.gz")
REMOTE_DEST = "/var/www/amoria/frontend_dist.tar.gz"

if not os.path.exists(LOCAL_ARCHIVE):
    print(f"Error: {LOCAL_ARCHIVE} does not exist!")
    sys.exit(1)

file_size = os.path.getsize(LOCAL_ARCHIVE)
print(f"--> Found {LOCAL_ARCHIVE} ({file_size / 1024:.1f} KB)")

print(f"--> Connecting to {SERVER_USER}@{SERVER_IP}...")
ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(SERVER_IP, port=22, username=SERVER_USER, password=SERVER_PASS, timeout=15)
print("--> SSH Connected successfully!")

# SFTP upload
print(f"--> Uploading frontend_dist.tar.gz via SFTP to {REMOTE_DEST}...")
sftp = ssh.open_sftp()
sftp.put(LOCAL_ARCHIVE, REMOTE_DEST)
sftp.close()
print("--> SFTP Upload Complete!")

# Remote extraction and reload
remote_cmd = (
    "cd /var/www/amoria && "
    "mkdir -p /var/www/amoria/frontend/dist /var/www/amoria/dist && "
    "tar -zxvf frontend_dist.tar.gz -C /var/www/amoria/frontend/dist/ && "
    "tar -zxvf frontend_dist.tar.gz -C /var/www/amoria/dist/ && "
    "tar -zxvf frontend_dist.tar.gz -C /var/www/amoria/ && "
    "chown -R www-data:www-data /var/www/amoria/frontend /var/www/amoria/dist /var/www/amoria/assets && "
    "chmod -R 755 /var/www/amoria/frontend /var/www/amoria/dist && "
    "systemctl reload nginx && "
    "echo '--- VERIFY ---' && "
    "cat /var/www/amoria/frontend/dist/index.html | grep -o 'assets/index-[^\"]*' ; "
    "curl -k -s https://127.0.0.1/ | grep -o 'assets/index-[^\"]*'"
)

print("--> Executing remote extraction and Nginx reload...")
stdin, stdout, stderr = ssh.exec_command(remote_cmd)
exit_status = stdout.channel.recv_exit_status()
out = stdout.read().decode('utf-8', errors='replace')
print("\n--- Remote Output ---")
print(out.encode('ascii', errors='replace').decode('ascii'))

if exit_status == 0:
    print("\n--> FAST FRONTEND DEPLOYMENT SUCCESSFUL! Live at https://letsmeet.tech")
else:
    print(f"\n--> Deployment exited with code {exit_status}")

ssh.close()
