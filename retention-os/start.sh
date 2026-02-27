#!/bin/bash

# RetentionOS Pro - Quick Start Script

set -e

echo "🚀 Starting RetentionOS Pro..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}Error: Node.js is not installed${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✓ Node.js $(node --version)${NC}"

# Create data directory for database
mkdir -p backend/data

# Setup backend
echo -e "\n${YELLOW}Setting up backend...${NC}"
cd backend

if [ ! -f .env ]; then
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo -e "${YELLOW}⚠ Update backend/.env with your API keys (optional)${NC}"
fi

if [ ! -d node_modules ]; then
    echo "Installing backend dependencies..."
    npm install
fi

echo -e "${GREEN}✓ Backend ready${NC}"

# Setup frontend
echo -e "\n${YELLOW}Setting up frontend...${NC}"
cd ../frontend

if [ ! -f .env.local ]; then
    echo "Creating .env.local from .env.example..."
    cp .env.example .env.local
fi

if [ ! -d node_modules ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

echo -e "${GREEN}✓ Frontend ready${NC}"

# Start services
echo -e "\n${YELLOW}Starting services...${NC}"
cd ..

# Start backend in background
echo "Starting backend on http://localhost:3000..."
cd backend
npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}✓ Backend started (PID: $BACKEND_PID)${NC}"

# Wait for backend to be ready
sleep 3

if ! curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo -e "${RED}✗ Backend failed to start${NC}"
    cat ../backend.log
    exit 1
fi

echo -e "${GREEN}✓ Backend is healthy${NC}"

# Start frontend in background
echo -e "\nStarting frontend..."
cd ../frontend
npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
echo -e "${GREEN}✓ Frontend started (PID: $FRONTEND_PID)${NC}"

# Wait for frontend to be ready
sleep 5

echo -e "\n${GREEN}════════════════════════════════════════${NC}"
echo -e "${GREEN}✓ RetentionOS Pro is running!${NC}"
echo -e "${GREEN}════════════════════════════════════════${NC}"
echo -e "\nFrontend: ${GREEN}http://localhost:3001${NC}"
echo -e "Backend:  ${GREEN}http://localhost:3000${NC}"
echo -e "\nAPI Health: ${GREEN}curl http://localhost:3000/health${NC}"
echo -e "\nLogs:"
echo -e "  Backend:  ${YELLOW}tail -f backend.log${NC}"
echo -e "  Frontend: ${YELLOW}tail -f frontend.log${NC}"
echo -e "\nTo stop:"
echo -e "  ${YELLOW}kill $BACKEND_PID $FRONTEND_PID${NC}"
echo -e "\n${GREEN}Get started by registering or logging in at http://localhost:3001${NC}"
echo ""

# Keep script running
wait $BACKEND_PID $FRONTEND_PID