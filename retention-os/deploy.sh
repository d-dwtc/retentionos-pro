#!/bin/bash

# RetentionOS Pro - Production Deployment Script
# Supports: Docker, Docker Compose, Kubernetes

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}════════════════════════════════════════${NC}"
echo -e "${BLUE}RetentionOS Pro - Deployment Script${NC}"
echo -e "${BLUE}════════════════════════════════════════${NC}\n"

# Parse arguments
DEPLOYMENT_TYPE=${1:-docker-compose}
ENV_FILE=${2:-.env.production}

# Validate environment file
if [ ! -f "$ENV_FILE" ]; then
    echo -e "${RED}Error: Environment file not found: $ENV_FILE${NC}"
    echo "Please copy .env.production to $ENV_FILE and update with your values"
    exit 1
fi

echo -e "${YELLOW}Deployment Type:${NC} $DEPLOYMENT_TYPE"
echo -e "${YELLOW}Environment File:${NC} $ENV_FILE\n"

case $DEPLOYMENT_TYPE in
    docker-compose)
        deploy_docker_compose
        ;;
    docker)
        deploy_docker
        ;;
    kubernetes)
        deploy_kubernetes
        ;;
    heroku)
        deploy_heroku
        ;;
    *)
        echo -e "${RED}Unknown deployment type: $DEPLOYMENT_TYPE${NC}"
        echo "Supported: docker-compose, docker, kubernetes, heroku"
        exit 1
        ;;
esac

function deploy_docker_compose() {
    echo -e "${YELLOW}Deploying with Docker Compose...${NC}\n"
    
    # Load environment variables
    export $(cat $ENV_FILE | grep -v '^#' | xargs)
    
    # Stop existing containers
    echo -e "${YELLOW}Stopping existing containers...${NC}"
    docker-compose down || true
    
    # Build images
    echo -e "${YELLOW}Building Docker images...${NC}"
    docker-compose build --no-cache
    
    # Start services
    echo -e "${YELLOW}Starting services...${NC}"
    docker-compose up -d
    
    # Wait for services to be ready
    echo -e "${YELLOW}Waiting for services to be healthy...${NC}"
    sleep 10
    
    # Check health
    if curl -s http://localhost:3000/health > /dev/null; then
        echo -e "${GREEN}✓ Backend is healthy${NC}"
    else
        echo -e "${RED}✗ Backend health check failed${NC}"
        docker-compose logs backend
        exit 1
    fi
    
    if curl -s http://localhost:3001 > /dev/null; then
        echo -e "${GREEN}✓ Frontend is healthy${NC}"
    else
        echo -e "${RED}✗ Frontend health check failed${NC}"
        docker-compose logs frontend
        exit 1
    fi
    
    echo -e "\n${GREEN}════════════════════════════════════════${NC}"
    echo -e "${GREEN}✓ Deployment successful!${NC}"
    echo -e "${GREEN}════════════════════════════════════════${NC}"
    echo -e "\nServices running:"
    echo -e "  Frontend: ${GREEN}http://localhost:3001${NC}"
    echo -e "  Backend:  ${GREEN}http://localhost:3000${NC}"
    echo -e "  Nginx:    ${GREEN}http://localhost${NC}\n"
    
    echo -e "View logs:"
    echo -e "  ${YELLOW}docker-compose logs -f backend${NC}"
    echo -e "  ${YELLOW}docker-compose logs -f frontend${NC}\n"
    
    echo -e "Stop services:"
    echo -e "  ${YELLOW}docker-compose down${NC}\n"
}

function deploy_docker() {
    echo -e "${YELLOW}Deploying with Docker...${NC}\n"
    
    export $(cat $ENV_FILE | grep -v '^#' | xargs)
    
    # Build backend
    echo -e "${YELLOW}Building backend image...${NC}"
    docker build -t retention-backend:latest ./backend
    
    # Build frontend
    echo -e "${YELLOW}Building frontend image...${NC}"
    docker build -t retention-frontend:latest ./frontend
    
    # Create network
    docker network create retention-network || true
    
    # Stop existing containers
    docker stop retention-backend retention-frontend 2>/dev/null || true
    docker rm retention-backend retention-frontend 2>/dev/null || true
    
    # Run backend
    echo -e "${YELLOW}Starting backend...${NC}"
    docker run -d \
        --name retention-backend \
        --network retention-network \
        -p 3000:3000 \
        -e JWT_SECRET="$JWT_SECRET" \
        -e OPENAI_API_KEY="$OPENAI_API_KEY" \
        -e ANTHROPIC_API_KEY="$ANTHROPIC_API_KEY" \
        -v retention-data:/app/data \
        retention-backend:latest
    
    # Run frontend
    echo -e "${YELLOW}Starting frontend...${NC}"
    docker run -d \
        --name retention-frontend \
        --network retention-network \
        -p 3001:3000 \
        -e NEXT_PUBLIC_API_URL="http://localhost:3000" \
        retention-frontend:latest
    
    sleep 5
    
    # Health checks
    if docker exec retention-backend wget -q -O - http://localhost:3000/health > /dev/null; then
        echo -e "${GREEN}✓ Backend is healthy${NC}"
    else
        echo -e "${RED}✗ Backend failed${NC}"
        exit 1
    fi
    
    echo -e "\n${GREEN}✓ Docker deployment successful!${NC}\n"
}

function deploy_kubernetes() {
    echo -e "${YELLOW}Deploying to Kubernetes...${NC}\n"
    
    if ! command -v kubectl &> /dev/null; then
        echo -e "${RED}Error: kubectl not found${NC}"
        exit 1
    fi
    
    # Create namespace
    kubectl create namespace retention-os || true
    
    # Create secret from environment file
    kubectl create secret generic retention-secrets \
        --from-env-file=$ENV_FILE \
        -n retention-os \
        --dry-run=client -o yaml | kubectl apply -f -
    
    # Apply deployments
    echo -e "${YELLOW}Applying Kubernetes manifests...${NC}"
    # Note: You'll need to create k8s/ directory with deployment manifests
    # kubectl apply -f k8s/ -n retention-os
    
    echo -e "${YELLOW}Waiting for deployments...${NC}"
    kubectl rollout status deployment/retention-backend -n retention-os
    kubectl rollout status deployment/retention-frontend -n retention-os
    
    echo -e "${GREEN}✓ Kubernetes deployment successful!${NC}\n"
}

function deploy_heroku() {
    echo -e "${YELLOW}Deploying to Heroku...${NC}\n"
    
    if ! command -v heroku &> /dev/null; then
        echo -e "${RED}Error: Heroku CLI not found${NC}"
        echo "Install from: https://devcenter.heroku.com/articles/heroku-cli"
        exit 1
    fi
    
    export $(cat $ENV_FILE | grep -v '^#' | xargs)
    
    # Create apps if they don't exist
    echo -e "${YELLOW}Creating/updating Heroku apps...${NC}"
    
    # Backend
    heroku create retention-backend --no-git || true
    heroku config:set JWT_SECRET="$JWT_SECRET" -a retention-backend
    [ ! -z "$OPENAI_API_KEY" ] && heroku config:set OPENAI_API_KEY="$OPENAI_API_KEY" -a retention-backend
    
    # Frontend
    heroku create retention-frontend --no-git || true
    heroku config:set NEXT_PUBLIC_API_URL="https://retention-backend.herokuapp.com" -a retention-frontend
    
    # Deploy backend
    echo -e "${YELLOW}Deploying backend...${NC}"
    git subtree push --prefix backend heroku-backend main || git push heroku-backend main
    
    # Deploy frontend
    echo -e "${YELLOW}Deploying frontend...${NC}"
    git subtree push --prefix frontend heroku-frontend main || git push heroku-frontend main
    
    echo -e "${GREEN}✓ Heroku deployment successful!${NC}\n"
}

# End of script