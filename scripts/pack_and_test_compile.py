import os
import tarfile
import paramiko

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
ARCHIVE = os.path.join(ROOT_DIR, "backend_src_clean.tar.gz")

print(f"Creating clean archive from {BACKEND_DIR} (pom.xml + src only)...")
with tarfile.open(ARCHIVE, "w:gz") as tar:
    tar.add(os.path.join(BACKEND_DIR, "pom.xml"), arcname="pom.xml")
    tar.add(os.path.join(BACKEND_DIR, "src"), arcname="src")

size_kb = os.path.getsize(ARCHIVE) / 1024
print(f"Archive created: {size_kb:.1f} KB")

print("Connecting to VPS via SSH...")
ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect("187.126.125.36", port=22, username="root", password="Amoria@Server2026", timeout=20)

sftp = ssh.open_sftp()
print("Uploading clean backend archive...")
sftp.put(ARCHIVE, "/tmp/backend_src_clean.tar.gz")
sftp.close()
print("Uploaded successfully!")

cmd = (
    "rm -rf /tmp/backend_test_build && "
    "mkdir -p /tmp/backend_test_build && "
    "tar -zxf /tmp/backend_src_clean.tar.gz -C /tmp/backend_test_build && "
    "cd /tmp/backend_test_build && "
    "mvn clean compile -DskipTests"
)
print("Running 'mvn clean compile -DskipTests' on VPS...")
stdin, stdout, stderr = ssh.exec_command(cmd)

out = stdout.read().decode('utf-8', errors='replace')
err = stderr.read().decode('utf-8', errors='replace')
exit_code = stdout.channel.recv_exit_status()

print("\n--- Maven Output (last 25 lines) ---")
for line in out.splitlines()[-25:]:
    print("  ", line)

if exit_code != 0:
    print("\n--- Maven Error ---")
    print(err)
else:
    print("\n--> MAVEN COMPILE SUCCEEDED! EXIT CODE: 0")

ssh.close()

