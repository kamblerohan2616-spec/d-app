import os
import tarfile
import paramiko

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
ARCHIVE = os.path.join(ROOT_DIR, "backend_src_clean.tar.gz")

print("Creating clean archive with test suite...")
with tarfile.open(ARCHIVE, "w:gz") as tar:
    tar.add(os.path.join(BACKEND_DIR, "pom.xml"), arcname="pom.xml")
    tar.add(os.path.join(BACKEND_DIR, "src"), arcname="src")

print("Connecting to VPS via SSH...")
ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect("187.126.125.36", port=22, username="root", password="Amoria@Server2026", timeout=20)

sftp = ssh.open_sftp()
sftp.put(ARCHIVE, "/tmp/backend_src_clean.tar.gz")
sftp.close()

cmd = (
    "tar -zxf /tmp/backend_src_clean.tar.gz -C /tmp/backend_test_build && "
    "cd /tmp/backend_test_build && "
    "mvn test -Dtest=PhonePePaymentControllerTest,PhonePePaymentGatewayServiceTest"
)
print("Executing PhonePePaymentControllerTest on VPS...")
stdin, stdout, stderr = ssh.exec_command(cmd)

out = stdout.read().decode('utf-8', errors='replace')
err = stderr.read().decode('utf-8', errors='replace')
exit_code = stdout.channel.recv_exit_status()

print("\n--- Test Results ---")
for line in out.splitlines():
    if "Running com.letsmeet" in line or "Tests run:" in line or "BUILD" in line or "FAILURE" in line or "SUCCESS" in line:
        print("  ", line)

if exit_code != 0:
    print("\n--- Full Output ---")
    print(out[-2000:])
    print("\n--- Error ---")
    print(err)
else:
    print("\n--> ALL PHONEPE INTEGRATION TESTS PASSED (EXIT CODE 0)!")

ssh.close()
