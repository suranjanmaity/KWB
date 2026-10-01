# 🚀 Deployment Guide: Kaam Wale Bhaiya (KWB)

This document provides step-by-step production deployment instructions for **Kaam Wale Bhaiya**. The application is packaged as a lightweight, high-performance Node.js service serving both static frontend assets and REST API endpoints, with an embedded SQLite database that requires zero external database installation for MVP.

---

## 📋 Table of Contents
1. [Deployment Options Overview](#1-deployment-options-overview)
2. [Option A: Deploy on Render.com (Recommended Free/Low Cost)](#2-option-a-deploy-on-rendercom-recommended)
3. [Option B: Deploy on Railway.app](#3-option-b-deploy-on-railwayapp)
4. [Option C: Deploy on Ubuntu VPS / AWS EC2 (PM2 + Nginx + SSL)](#4-option-c-deploy-on-ubuntu-vps--aws-ec2)
5. [Option D: Docker & Docker Compose](#5-option-d-docker--docker-compose)
6. [Environment Variables Reference](#6-environment-variables-reference)
7. [Database Backup & Maintenance](#7-database-backup--maintenance)
8. [Custom Domain Setup (e.g., kaamwalebhaiya.in)](#8-custom-domain-setup)

---

## 1. Deployment Options Overview

| Platform | Best For | Setup Complexity | Persistence | Cost |
|---|---|---|---|---|
| **Render.com** | Fast 1-click deployments, hobby, MVP | Very Low | Render Persistent Disk | Free tier / $7/mo |
| **Railway.app** | Modern PaaS, auto-build from Git | Very Low | Persistent Volume | Pay-as-you-go |
| **Ubuntu / AWS EC2** | Complete control, dedicated IP, high volume | Medium | Native SSD | ~$5–$10/mo |
| **Docker Compose** | Any Linux server with Docker | Low | Docker Volume Mount | Free (self-hosted) |

---

## 2. Option A: Deploy on Render.com (Recommended)

Render offers zero-configuration Node.js web services with SSL and automatic deploys from GitHub.

### Step 1: Push Code to GitHub / GitLab
```bash
git init
git add .
git commit -m "Initial commit of Kaam Wale Bhaiya platform"
git remote add origin https://github.com/<your-username>/kaam-wale-bhaiya.git
git branch -M main
git push -u origin main
```

### Step 2: Create Web Service on Render
1. Go to [dashboard.render.com](https://dashboard.render.com) and click **New + ➔ Web Service**.
2. Connect your Git repository.
3. Configure settings:
   - **Name**: `kaam-wale-bhaiya`
   - **Region**: `Singapore (ap-southeast-1)` (Closest to Odisha, India for lowest latency)
   - **Branch**: `main`
   - **Runtime**: `Node`
   - **Build Command**: `npm ci`
   - **Start Command**: `npm start`
   - **Plan**: `Free` or `Starter` ($7/mo with Persistent Disk)

### Step 3: Add Persistent Disk (For Starter Plan)
To persist SQLite database writes permanently across app restarts:
1. Under **Disks**, click **Add Disk**.
2. **Name**: `kwb_db_disk`
3. **Mount Path**: `/app/server/db`
4. **Size**: `1 GB` (More than sufficient for thousands of bookings)

### Step 4: Environment Variables
Add the following in Render's **Environment** tab:
```ini
NODE_ENV=production
PORT=10000
```
Click **Create Web Service**. Your app will deploy in ~90 seconds with an automatic `https://<your-service>.onrender.com` SSL URL!

---

## 3. Option B: Deploy on Railway.app

1. Log into [Railway.app](https://railway.app).
2. Click **New Project ➔ Deploy from GitHub repo**.
3. Select your repository.
4. Railway will automatically detect Node.js 22 and execute `npm install` and `npm start`.
5. Under **Settings ➔ Volumes**, click **Add Volume** and mount it to `/app/server/db`.
6. Under **Networking**, click **Generate Domain** to get a public URL.

---

## 4. Option C: Deploy on Ubuntu VPS / AWS EC2

For high-traffic production workloads in India (e.g. AWS `ap-south-1` Mumbai or DigitalOcean Bangalore), follow this setup:

### Step 1: Connect to Server & Install Node.js 22
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git build-essential nginx certbot python3-certbot-nginx

# Install Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Verify versions
node -v
npm -v
```

### Step 2: Install PM2 Process Manager
```bash
sudo npm install -g pm2
```

### Step 3: Clone Code & Install
```bash
sudo mkdir -p /var/www/kwb
sudo chown -R $USER:$USER /var/www/kwb
git clone https://github.com/<your-username>/kaam-wale-bhaiya.git /var/www/kwb
cd /var/www/kwb

npm ci
npm test # Verify automated tests pass
```

### Step 4: Start Application with PM2
```bash
pm2 start server/app.js --name "kwb-portal" -i 2
pm2 save
pm2 startup
```

### Step 5: Configure Nginx as Reverse Proxy
Edit `/etc/nginx/sites-available/kaamwalebhaiya.in`:
```nginx
server {
    server_name kaamwalebhaiya.in www.kaamwalebhaiya.in;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Cache static assets
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg|woff2)$ {
        proxy_pass http://127.0.0.1:3000;
        expires 7d;
        add_header Cache-Control "public, no-transform";
    }
}
```

Enable site and restart Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/kaamwalebhaiya.in /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 6: Install Free SSL via Certbot (Let's Encrypt)
```bash
sudo certbot --nginx -d kaamwalebhaiya.in -d www.kaamwalebhaiya.in
```

---

## 5. Option D: Docker & Docker Compose

Deploy on any Docker-enabled host:

```bash
# 1. Build and run in background
docker-compose up -d --build

# 2. Check running container status
docker-compose ps

# 3. View live server logs
docker-compose logs -f
```

To stop:
```bash
docker-compose down
```

---

## 6. Environment Variables Reference

Create a `.env` file in the project root:

```ini
# Application Port (Default: 3000)
PORT=3000

# Environment mode ('development' or 'production')
NODE_ENV=production

# Operations Helpline Phone
HELPLINE_PHONE=+919861012345

# Operations Support Email
SUPPORT_EMAIL=support@kaamwalebhaiya.in

# Default City Selection (loc-bhubaneswar, loc-balasore, loc-bhadrak, loc-cuttack)
DEFAULT_CITY_ID=loc-bhubaneswar
```

---

## 7. Database Backup & Maintenance

The SQLite database file is located at `server/db/kwb.sqlite`. Because SQLite uses WAL (Write-Ahead Logging), you can safely copy or backup the database while the application is running!

### Create Immediate Backup
```bash
sqlite3 server/db/kwb.sqlite ".backup 'server/db/kwb_backup_$(date +%Y%m%d_%H%M%S).sqlite'"
```

### Automated Nightly Cron Backup (Ubuntu/Linux)
Add to crontab via `crontab -e`:
```bash
0 2 * * * cp /var/www/kwb/server/db/kwb.sqlite /var/backups/kwb_$(date +\%F).sqlite
```

---

## 8. Custom Domain Setup

1. In your domain registrar (e.g. GoDaddy, Namecheap, Cloudflare), add DNS records:
   - **Type**: `A` | **Name**: `@` | **Value**: `<Your-Server-Public-IP>`
   - **Type**: `CNAME` | **Name**: `www` | **Value**: `kaamwalebhaiya.in`
2. For Cloudflare users: Enable SSL mode **Full (Strict)**.
3. Test your live website:
   ```bash
   curl -I https://kaamwalebhaiya.in/api/health
   ```
   Output:
   ```json
   {
     "status": "ok",
     "service": "Kaam Wale Bhaiya (KWB) API",
     "region": "Odisha (Bhubaneswar, Balasore, Bhadrak, Cuttack)"
   }
   ```
