#!/bin/bash

# Drawma - Preview Deployment Script
# ===================================
# Deploy to Firebase preview channel for testing before production
# Usage: bash scripts/deploy-preview.sh [channel-name]

set -e

# Colors for terminal output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Determine channel name
CHANNEL_NAME="${1:-preview-$(date +%Y%m%d-%H%M%S)}"

# Banner
echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}   Drawma - Preview Deployment${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""
echo -e "Preview Channel: ${GREEN}${CHANNEL_NAME}${NC}"
echo ""

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
  echo -e "${RED}Error: Firebase CLI is not installed!${NC}"
  echo "Install it with: npm install -g firebase-tools"
  exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo -e "${YELLOW}node_modules not found. Running npm install...${NC}"
  npm install
  echo ""
fi

# Step 1: Lint check
echo -e "${BLUE}[1/4]${NC} Running linter..."
if npm run lint; then
  echo -e "${GREEN}✓ Linting passed${NC}"
else
  echo -e "${YELLOW}⚠ Linting warnings (continuing anyway for preview)${NC}"
fi
echo ""

# Step 2: Run tests
echo -e "${BLUE}[2/4]${NC} Running tests..."
if npm test -- --run; then
  echo -e "${GREEN}✓ All tests passed${NC}"
else
  echo -e "${YELLOW}⚠ Some tests failed (continuing anyway for preview)${NC}"
  echo "Note: Fix tests before deploying to production!"
fi
echo ""

# Step 3: Build for production
echo -e "${BLUE}[3/4]${NC} Building for preview..."

# Use production env if available, otherwise use development
if [ -f ".env.production.local" ]; then
  export $(grep -v '^#' .env.production.local | xargs)
  echo "Using .env.production.local"
elif [ -f ".env.production" ]; then
  export $(grep -v '^#' .env.production | xargs)
  echo "Using .env.production"
elif [ -f ".env" ]; then
  export $(grep -v '^#' .env | xargs)
  echo "Using .env (development)"
else
  echo -e "${YELLOW}⚠ No environment file found, using defaults${NC}"
fi

if npm run build; then
  echo -e "${GREEN}✓ Build completed successfully${NC}"
else
  echo -e "${RED}✗ Build failed${NC}"
  exit 1
fi
echo ""

# Step 4: Deploy to preview channel
echo -e "${BLUE}[4/4]${NC} Deploying to preview channel..."

# Deploy to preview channel with 7-day expiration
if firebase hosting:channel:deploy "$CHANNEL_NAME" --expires 7d; then
  echo -e "${GREEN}✓ Preview deployment completed${NC}"
else
  echo -e "${RED}✗ Preview deployment failed${NC}"
  exit 1
fi
echo ""

# Get the Firebase project ID
FIREBASE_PROJECT=$(grep -o '"default": "[^"]*"' .firebaserc | cut -d'"' -f4)

# Success banner
echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}   Preview Deployed Successfully!${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo -e "${YELLOW}Preview Details:${NC}"
echo -e "Channel: ${CYAN}${CHANNEL_NAME}${NC}"
echo -e "Expires: ${CYAN}7 days from now${NC}"
echo ""
echo -e "${YELLOW}Preview URLs:${NC}"
echo -e "Primary: ${CYAN}https://${FIREBASE_PROJECT}--${CHANNEL_NAME}.web.app${NC}"
echo ""
echo -e "${YELLOW}Testing Checklist:${NC}"
echo "[ ] Test all game features thoroughly"
echo "[ ] Test on multiple browsers (Chrome, Firefox, Safari)"
echo "[ ] Test on mobile devices"
echo "[ ] Check browser console for errors"
echo "[ ] Verify Firebase connection works"
echo "[ ] Test multiplayer functionality"
echo "[ ] Check drawing canvas performance"
echo ""
echo -e "${YELLOW}If preview looks good, deploy to production:${NC}"
echo "bash scripts/deploy.sh"
echo ""
echo -e "${YELLOW}To delete this preview channel:${NC}"
echo "firebase hosting:channel:delete ${CHANNEL_NAME}"
echo ""
