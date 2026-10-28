import paramiko

NGINX_CONF = """server {
    listen 80;
    listen [::]:80;
    server_name letsmeet.tech www.letsmeet.tech;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name letsmeet.tech www.letsmeet.tech;

    ssl_certificate /etc/letsencrypt/live/letsmeet.tech/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/letsmeet.tech/privkey.pem;

    client_max_body_size 20M;

    # Service Worker - Never Cache
    location = /sw.js {
        root /var/www/amoria/frontend/dist;
        add_header Cache-Control "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0";
        expires -1;
    }

    # index.html - Never Cache
    location = /index.html {
        root /var/www/amoria/frontend/dist;
        add_header Cache-Control "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0";
        expires -1;
    }

    # Hashed static assets - Cache indefinitely
    location /assets/ {
        root /var/www/amoria/frontend/dist;
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # Frontend Static Files
    location / {
        root /var/www/amoria/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
        add_header Cache-Control "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0";
    }

    # Backend API Proxy
    location /api/ {
        proxy_pass http://127.0.0.1:8084/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # WebSocket Proxy for STOMP & WebRTC Signaling
    location /ws {
        proxy_pass http://127.0.0.1:8084/ws;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 86400s;
        proxy_send_timeout 86400s;
    }

    # Uploads directory
    location /uploads/ {
        alias /var/www/amoria/backend/uploads/;
        autoindex off;
    }
}
"""

def update_nginx():
    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    ssh.connect('187.126.125.36', username='root', password='Amoria@Server2026', timeout=15)

    sftp = ssh.open_sftp()
    with sftp.file('/etc/nginx/sites-available/default', 'w') as f:
        f.write(NGINX_CONF)
    sftp.close()

    _, stdout, stderr = ssh.exec_command('nginx -t && systemctl reload nginx')
    out = stdout.read().decode('utf-8', errors='replace')
    err = stderr.read().decode('utf-8', errors='replace')
    print('STDOUT:', out)
    if err:
        print('STDERR:', err)
    
    # Also clean up old assets from /var/www/amoria/frontend/dist/assets
    cleanup_cmd = (
        "find /var/www/amoria/frontend/dist/assets -type f "
        "! -name 'index-Nxfe2IsQ.css' ! -name 'index-yELofC68.js' -delete"
    )
    ssh.exec_command(cleanup_cmd)
    print("Cleaned up stale asset files.")
    ssh.close()

if __name__ == '__main__':
    update_nginx()
