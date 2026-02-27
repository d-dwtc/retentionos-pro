# Deployment Guide - RetentionOS Pro

## Local Development

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Start Backend
```bash
cd backend
cp .env.example .env
# Add your API keys if available
npm install
npm run dev
# Runs on http://localhost:3000
```

### Start Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
# Runs on http://localhost:3001 (or next available port if 3000 is in use)
```

## Production Build

### Backend Build
```bash
cd backend
npm install --production
npm start
```

### Frontend Build
```bash
cd frontend
npm install --production
npm run build
npm start
```

## Docker Deployment

### Backend Dockerfile
Create `backend/Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]
```

### Frontend Dockerfile
Create `frontend/Dockerfile`:
```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["npm", "start"]
```

### Docker Compose
Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - JWT_SECRET=${JWT_SECRET}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
    volumes:
      - backend-data:/app/data

  frontend:
    build: ./frontend
    ports:
      - "3001:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:3000
    depends_on:
      - backend

volumes:
  backend-data:
```

Deploy with:
```bash
docker-compose up -d
```

## Environment Variables

### Backend
```
PORT=3000
NODE_ENV=production
JWT_SECRET=your-secure-random-key (generate with: openssl rand -base64 32)
OPENAI_API_KEY=sk-... (optional, for GPT-4 hooks)
ANTHROPIC_API_KEY=sk-ant-... (optional, for Claude rewrites)
DATABASE_PATH=./data/retention.db
```

### Frontend
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

## Heroku Deployment

### Backend
```bash
# In backend directory
heroku create your-retention-backend
heroku config:set JWT_SECRET="your-secret"
heroku config:set OPENAI_API_KEY="your-key"
git push heroku main
```

### Frontend
```bash
# In frontend directory
heroku create your-retention-frontend
heroku config:set NEXT_PUBLIC_API_URL="https://your-retention-backend.herokuapp.com"
git push heroku main
```

## Vercel Deployment (Frontend)

```bash
cd frontend
npm i -g vercel
vercel --prod
# Set NEXT_PUBLIC_API_URL in dashboard
```

## AWS Deployment

### Backend (EC2 or ECS)
```bash
# On EC2 instance
git clone <repo>
cd backend
npm install --production
nohup npm start > app.log 2>&1 &
```

### Frontend (CloudFront + S3)
```bash
npm run build
aws s3 sync ./out s3://your-bucket-name
# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id <ID> --paths "/*"
```

## Nginx Reverse Proxy

```nginx
upstream backend {
    server localhost:3000;
}

upstream frontend {
    server localhost:3001;
}

server {
    listen 80;
    server_name yourdomain.com;

    # API routes
    location /api/ {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Auth routes
    location /auth/ {
        proxy_pass http://backend;
        proxy_set_header Host $host;
    }

    # Health check
    location /health {
        proxy_pass http://backend;
    }

    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## SSL/HTTPS Setup

### Let's Encrypt with Certbot
```bash
sudo certbot certonly --nginx -d yourdomain.com
# Update nginx config with SSL paths
```

### Nginx SSL Config
```nginx
server {
    listen 443 ssl http2;
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # ... rest of config
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

## Database Backup

SQLite database is stored in `backend/data/retention.db`

### Backup Script
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
cp backend/data/retention.db backup/retention_${DATE}.db
# Optional: Upload to S3
aws s3 cp backup/retention_${DATE}.db s3://your-bucket/backups/
```

## Monitoring

### Log Files
- Backend: `backend/server.log`
- Frontend: `frontend/frontend.log`

### PM2 Process Management
```bash
# Install PM2
npm i -g pm2

# Start with PM2
pm2 start backend/server.js --name "retention-backend"
pm2 start "npm run dev" --cwd ./frontend --name "retention-frontend"

# Monitor
pm2 monit

# Save startup script
pm2 startup
pm2 save
```

## Health Checks

### Backend Health Check
```bash
curl http://localhost:3000/health
# Returns: {"status":"ok"}
```

### Test Analysis Endpoint
```bash
TOKEN="your_jwt_token"
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"content":"test content here"}'
```

## Performance Optimization

### Backend
- Add Redis for caching analysis results
- Implement rate limiting
- Use clustering (node cluster module)

### Frontend
- Enable image optimization
- Implement code splitting
- Use static generation where possible

## Scaling

For high traffic:
1. Use load balancer (nginx, HAProxy)
2. Run multiple backend instances
3. Use Redis for session storage
4. Implement CDN for frontend assets
5. Use database connection pooling