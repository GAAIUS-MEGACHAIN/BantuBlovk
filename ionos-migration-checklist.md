# IONOS Migration Automation Checklist

## 1. Provision IONOS VPS/Server
- [ ] Create IONOS VPS (Ubuntu recommended)
- [ ] Note public IP, root credentials

## 2. Initial Server Setup
- [ ] SSH into server
- [ ] Update system: `sudo apt update && sudo apt upgrade -y`
- [ ] Install core packages: `sudo apt install git curl build-essential nginx -y`
- [ ] Set up firewall: `sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443 && sudo ufw enable`

## 3. Clone and Deploy Code
- [ ] Clone repo: `git clone <your-repo-url> /opt/bantublovk`
- [ ] Install Node.js: `curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash - && sudo apt install -y nodejs`
- [ ] Install Rust: `curl https://sh.rustup.rs -sSf | sh`
- [ ] Build backend: `cd /opt/bantublovk/bantu-market && cargo build --release`
- [ ] Build frontend: `cd /opt/bantublovk/bantu-marketplace-ui && npm install && npm run build`

## 4. Database Setup
- [ ] Install Postgres: `sudo apt install postgresql postgresql-contrib -y`
- [ ] Create DB/user: `sudo -u postgres createuser bantublovk && sudo -u postgres createdb bantublovk`
- [ ] Migrate schema/data (if needed)

## 5. Nginx/SSL Setup
- [ ] Configure Nginx for frontend (React static build)
- [ ] Configure Nginx reverse proxy for backend APIs
- [ ] Obtain SSL cert (Let's Encrypt): `sudo apt install certbot python3-certbot-nginx -y`
- [ ] Run: `sudo certbot --nginx`

## 6. Domain/DNS
- [ ] Point domain to IONOS server IP
- [ ] Update Nginx config for domain

## 7. Automation Scripts
- [ ] Add Bash/PowerShell scripts for deployment, backup, and updates
- [ ] Schedule backups (cron, rsync, or IONOS backup tools)

## 8. Security & Monitoring
- [ ] Harden SSH (disable root login, use keys)
- [ ] Set up fail2ban
- [ ] Monitor with IONOS tools or open-source (Prometheus, Grafana)

## 9. Final Validation
- [ ] Test all endpoints, UI, and mining flows
- [ ] Validate mining-only coinomics
- [ ] Document migration steps for future updates

---
For full automation, request Bash/PowerShell scripts and config templates next.