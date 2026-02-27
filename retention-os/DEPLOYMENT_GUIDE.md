# RetentionOS Pro - Complete Deployment Guide

## Quick Deployment Options

Choose your preferred deployment method:

### 1. **Docker Compose (Recommended for Quick Start)**
Fastest way to get production-ready setup locally

```bash
# Copy environment template
cp .env.production .env

# Edit with your API keys
nano .env

# Deploy with one command
docker-compose up -d

# Verify
curl http://localhost:3000/health
# Visit http://localhost:3001
```

### 2. **Docker (Single Server)**
Deploy to any server with Docker installed

```bash
# Build images
docker build -t retention-backend:latest ./backend
docker build -t retention-frontend:latest ./frontend

# Create network
docker network create retention-network

# Run backend
docker run -d \
  --name retention-backend \
  --network retention-network \
  -p 3000:3000 \
  -e JWT_SECRET="your-secret" \
  -e OPENAI_API_KEY="your-key" \
  -v retention-data:/app/data \
  retention-backend:latest

# Run frontend
docker run -d \
  --name retention-frontend \
  --network retention-network \
  -p 3001:3000 \
  -e NEXT_PUBLIC_API_URL="http://localhost:3000" \
  retention-frontend:latest
```

### 3. **Kubernetes (Enterprise)**
Deploy to Kubernetes cluster with high availability

```bash
# Create namespace
kubectl create namespace retention-os

# Create secrets
kubectl create secret generic retention-secrets \
  --from-env-file=.env.production \
  -n retention-os

# Deploy
kubectl apply -f k8s/namespace.yml
kubectl apply -f k8s/backend-deployment.yml
kubectl apply -f k8s/frontend-deployment.yml

# Check status
kubectl get all -n retention-os
```

### 4. **Heroku (Easiest Cloud Deployment)**
Deploy with zero infrastructure management

```bash
# Install Heroku CLI
curl https://cli.heroku.com/install.sh | sh

# Login
heroku login

# Create apps
heroku create retention-backend
heroku create retention-frontend

# Set environment variables
heroku config:set JWT_SECRET="your-secret" -a retention-backend
heroku config:set OPENAI_API_KEY="your-key" -a retention-backend

# Deploy
cd backend && git push heroku main
cd ../frontend && git push heroku main
```

### 5. **AWS (Scalable Cloud)**

#### Option A: ECS (Recommended)
```bash
# Create ECR repositories
aws ecr create-repository --repository-name retention-backend
aws ecr create-repository --repository-name retention-frontend

# Build and push images
docker build -t retention-backend:latest ./backend
docker tag retention-backend:latest \
  YOUR_ACCOUNT.dkr.ecr.REGION.amazonaws.com/retention-backend:latest
docker push YOUR_ACCOUNT.dkr.ecr.REGION.amazonaws.com/retention-backend:latest

# Similar for frontend...

# Deploy with ECS Fargate
aws ecs create-service \
  --cluster retention-cluster \
  --service-name retention-backend \
  --task-definition retention-backend \
  --desired-count 2
```

#### Option B: Elastic Beanstalk
```bash
# Initialize Beanstalk
eb init -p docker retention-os

# Create environment
eb create retention-env

# Deploy
eb deploy

# Monitor
eb logs
```

### 6. **DigitalOcean (Affordable)**

```bash
# Upload to DigitalOcean App Platform
# Or use SSH deployment:

ssh root@your-droplet-ip << 'EOF'
cd /opt/retention-os
docker-compose pull
docker-compose up -d
EOF
```

### 7. **Self-Hosted (VPS/Dedicated Server)**

```bash
# SSH into your server
ssh root@your-server-ip

# Install dependencies
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" \
  -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Clone repository
git clone https://github.com/yourusername/retention-os.git
cd retention-os

# Configure environment
cp .env.production .env
# Edit .env with your settings

# Start services
docker-compose up -d

# Setup SSL with Let's Encrypt
sudo apt-get install certbot
sudo certbot certonly --standalone -d yourdomain.com

# Configure Nginx
# Update nginx.conf with your domain and SSL paths
```

---

## Deployment Checklist

Before deploying to production:

### Security
- [ ] Set strong JWT_SECRET (openssl rand -base64 32)
- [ ] Add OpenAI API key (optional but recommended)
- [ ] Add Anthropic API key (optional)
- [ ] Configure CORS for your domain only
- [ ] Enable HTTPS/SSL
- [ ] Set secure headers (HSTS, CSP)
- [ ] Database backup configured
- [ ] Secrets not in version control

### Performance
- [ ] Set production NODE_ENV
- [ ] Enable gzip compression
- [ ] Configure rate limiting
- [ ] Set up caching (Redis optional)
- [ ] Database indexes created
- [ ] Static assets optimization
- [ ] CDN configured (optional)

### Monitoring
- [ ] Health checks working
- [ ] Logging configured
- [ ] Error tracking (Sentry optional)
- [ ] Performance monitoring
- [ ] Uptime monitoring
- [ ] Alert notifications

### Database
- [ ] Database backed up
- [ ] Backup schedule configured
- [ ] Recovery process tested
- [ ] Migration scripts ready
- [ ] PVC size adequate (Kubernetes)

---

## Environment Variables Reference

### Backend Required
```
JWT_SECRET=your-very-secure-random-key-min-32-chars
PORT=3000
NODE_ENV=production
```

### Backend Optional (Recommended)
```
OPENAI_API_KEY=sk-your-openai-key
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key
CORS_ORIGIN=https://yourdomain.com
```

### Frontend Required
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

---

## Production Deployment Examples

### Example 1: Docker Compose on Ubuntu
```bash
# 1. Install Docker
curl -fsSL https://get.docker.com | sh

# 2. Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" \
  -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 3. Clone and configure
git clone your-repo /opt/retention-os
cd /opt/retention-os
cp .env.production .env
nano .env  # Edit with your values

# 4. Deploy
docker-compose -f docker-compose.yml up -d

# 5. Verify
docker-compose ps
curl http://localhost/health

# 6. Enable auto-restart
sudo tee /etc/systemd/system/docker-retention-os.service << EOF
[Unit]
Description=RetentionOS Pro Docker Compose
Requires=docker.service
After=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/retention-os
ExecStart=/usr/local/bin/docker-compose up -d
ExecStop=/usr/local/bin/docker-compose down
StandardOutput=journal

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable docker-retention-os.service
sudo systemctl start docker-retention-os.service
```

### Example 2: Kubernetes on AWS EKS
```bash
# 1. Create EKS cluster
eksctl create cluster \
  --name retention-prod \
  --region us-east-1 \
  --nodes 3 \
  --node-type t3.medium

# 2. Configure kubectl
aws eks update-kubeconfig \
  --name retention-prod \
  --region us-east-1

# 3. Create namespace and secrets
kubectl create namespace retention-os
kubectl create secret generic retention-secrets \
  --from-env-file=.env.production \
  -n retention-os

# 4. Deploy application
kubectl apply -f k8s/

# 5. Get load balancer IP
kubectl get svc retention-frontend -n retention-os
```

### Example 3: Heroku with GitHub Integration
```bash
# 1. Create apps
heroku create retention-backend-prod --region us
heroku create retention-frontend-prod --region us

# 2. Configure buildpacks
heroku buildpacks:add --index 1 heroku/nodejs -a retention-backend-prod
heroku buildpacks:add --index 1 heroku/nodejs -a retention-frontend-prod

# 3. Set environment variables
heroku config:set JWT_SECRET="$(openssl rand -base64 32)" -a retention-backend-prod
heroku config:set OPENAI_API_KEY="your-key" -a retention-backend-prod

# 4. Enable auto-deploy
# In Heroku dashboard: Connect GitHub repo, enable auto-deploy for main branch

# 5. Monitor
heroku logs --tail -a retention-backend-prod
```

---

## CI/CD Pipeline

The included `.github/workflows/deploy.yml` provides:

1. **Test Stage** - Run on every push
   - Linting and type checking
   - Build verification
   - Unit tests (when added)

2. **Build Stage** - Build Docker images
   - Backend image
   - Frontend image
   - Push to Docker registry

3. **Deploy Stage** - Deploy to production
   - SSH to production server
   - Pull latest Docker images
   - Update docker-compose
   - Health checks

### Setup GitHub Actions

1. Fork repository
2. Add secrets to GitHub:
   - `DOCKER_USERNAME` - Docker Hub username
   - `DOCKER_PASSWORD` - Docker Hub token
   - `DEPLOY_KEY` - SSH private key
   - `DEPLOY_HOST` - Server IP/hostname
   - `DEPLOY_USER` - SSH user
   - `SLACK_WEBHOOK` - For notifications (optional)

3. Commits to `main` or `production` branch trigger deployment

---

## Monitoring & Logging

### Docker Compose
```bash
# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Monitor resources
docker stats

# Health check
curl http://localhost:3000/health
```

### Kubernetes
```bash
# View logs
kubectl logs -f deployment/retention-backend -n retention-os

# Monitor resources
kubectl top nodes
kubectl top pods -n retention-os

# Get events
kubectl describe pod pod-name -n retention-os
```

### Sentry (Error Tracking - Optional)
```bash
# Install Sentry SDK
npm install @sentry/node

# Configure in backend (server.js)
const Sentry = require("@sentry/node");
Sentry.init({ dsn: process.env.SENTRY_DSN });
app.use(Sentry.Handlers.errorHandler());
```

---

## Scaling Considerations

### Horizontal Scaling
- Run multiple backend instances
- Use load balancer (Nginx, HAProxy)
- Database connection pooling (switch to PostgreSQL)
- Redis caching for sessions

### Vertical Scaling
- Increase container memory/CPU
- Upgrade server instance type
- Larger database storage

### Database Migration (SQLite → PostgreSQL)
```bash
# 1. Export SQLite data
sqlite3 retention.db ".dump" > backup.sql

# 2. Create PostgreSQL database
createdb retention_os

# 3. Import data
psql retention_os < backup.sql

# 4. Update backend connection
# In server.js, change database provider
```

---

## Backup & Recovery

### Automated Backups (Docker Compose)
```bash
# Create backup script
#!/bin/bash
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)
cp backend/data/retention.db $BACKUP_DIR/retention_$DATE.db
# Optional: Upload to S3
aws s3 cp $BACKUP_DIR/retention_$DATE.db s3://your-bucket/backups/
```

Add to crontab:
```bash
# Run daily at 2 AM
0 2 * * * /opt/retention-os/backup.sh
```

### Kubernetes Backup
```bash
# Use persistent volume snapshots
kubectl get pvc -n retention-os
# Use cloud provider's snapshot feature
```

---

## Troubleshooting

### Backend not starting
```bash
# Check logs
docker-compose logs backend

# Verify environment variables
docker-compose config | grep -A20 backend

# Test manually
docker run -it \
  -e JWT_SECRET="test" \
  -v retention-data:/app/data \
  retention-backend:latest
```

### Frontend can't connect to backend
```bash
# Check API URL
echo $NEXT_PUBLIC_API_URL

# Test backend
curl https://your-api-domain/health

# Check CORS configuration
# In nginx.conf, verify backend proxy
```

### Database errors
```bash
# Check data directory permissions
ls -la backend/data/

# Fix permissions
docker-compose exec backend chmod 777 /app/data

# Restore from backup
docker cp backup.db container-id:/app/data/retention.db
```

---

## Cost Estimates (Monthly)

| Provider | Config | Cost |
|----------|--------|------|
| Heroku | 2x dyno (2GB RAM) | ~$50 |
| AWS ECS | Fargate 0.5GB | ~$30 |
| DigitalOcean | 1x Droplet 1GB | $6 |
| Kubernetes | 3x t3.small | ~$50 |
| Self-hosted VPS | 2GB RAM | $5-15 |

---

## Next Steps

1. Choose deployment method
2. Copy `.env.production` to `.env`
3. Update with your API keys and domain
4. Run deployment command for your platform
5. Verify health checks pass
6. Configure monitoring/backups
7. Set up auto-scaling (if needed)
8. Monitor and optimize

---

## Support

- Check `DEPLOY.md` for platform-specific guides
- Review logs in `backend.log` and `frontend.log`
- Test health endpoint: `curl /health`
- Verify database: `ls -la backend/data/`