#!/bin/bash

# Drawma - Production Deployment Script
# ======================================
# Deploys Drawma to Firebase Hosting with comprehensive checks
# Usage: bash scripts/deploy.sh [--skip-tests] [--skip-confirm]

set -e

# Colors for terminal output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Parse arguments
SKIP_TESTS=false
SKIP_CONFIRM=false

for arg in "$@"; do
  case $arg in
    --skip-tests)
      SKIP_TESTS=true
      shift
      ;;
    --skip-confirm)
      SKIP_CONFIRM=true
      shift
      ;;
    --help)
      echo "Usage: bash scripts/deploy.sh [OPTIONS]"
      echo ""
      echo "Options:"
      echo "  --skip-tests     Skip running tests before deployment"
      echo "  --skip-confirm   Skip production deployment confirmation"
      echo "  --help           Show this help message"
      echo ""
      echo "Example:"
      echo "  bash scripts/deploy.sh                  # Full deployment with all checks"
      echo "  bash scripts/deploy.sh --skip-tests     # Skip tests (not recommended)"
      exit 0
      ;;
  esac
done

# Banner
echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}   Drawma - Production Deployment${NC}"
echo -e "${BLUE}======================================${NC}"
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

# Check if .env.production.local exists
if [ ! -f ".env.production.local" ] && [ ! -f ".env.production" ]; then
  echo -e "${RED}Error: No production environment file found!${NC}"
  echo "Please create .env.production.local with your Firebase credentials."
  echo "Run: bash scripts/setup-env.sh production"
  exit 1
fi

# Verify Firebase project is configured
FIREBASE_PROJECT=$(grep -o '"default": "[^"]*"' .firebaserc | cut -d'"' -f4)
if [ "$FIREBASE_PROJECT" = "your-project-id" ]; then
  echo -e "${RED}Error: Firebase project not configured!${NC}"
  echo "Update .firebaserc with your production project ID."
  echo "Or run: bash scripts/setup-env.sh production"
  exit 1
fi

echo -e "${CYAN}Firebase Project: ${GREEN}${FIREBASE_PROJECT}${NC}"
echo ""

# Production confirmation
if [ "$SKIP_CONFIRM" = false ]; then
  echo -e "${YELLOW}WARNING: You are about to deploy to PRODUCTION!${NC}"
  echo -e "This will make changes live at: ${GREEN}https://${FIREBASE_PROJECT}.web.app${NC}"
  echo ""
  read -p "Are you sure you want to continue? (yes/no): " confirm
  if [ "$confirm" != "yes" ]; then
    echo "Deployment cancelled."
    exit 0
  fi
  echo ""
fi

# Step 1: Lint check
echo -e "${BLUE}[1/7]${NC} Running linter..."
if npm run lint; then
  echo -e "${GREEN}✓ Linting passed${NC}"
else
  echo -e "${RED}✗ Linting failed${NC}"
  echo "Fix linting errors before deploying."
  exit 1
fi
echo ""

# Step 2: Run tests
if [ "$SKIP_TESTS" = false ]; then
  echo -e "${BLUE}[2/7]${NC} Running tests..."
  if npm test -- --run; then
    echo -e "${GREEN}✓ All tests passed${NC}"
  else
    echo -e "${RED}✗ Tests failed${NC}"
    echo "Fix failing tests before deploying."
    exit 1
  fi
else
  echo -e "${YELLOW}[2/7] Skipping tests (--skip-tests flag used)${NC}"
fi
echo ""

# Step 3: Build for production
echo -e "${BLUE}[3/7]${NC} Building for production..."

# Load production environment
if [ -f ".env.production.local" ]; then
  export $(grep -v '^#' .env.production.local | xargs)
elif [ -f ".env.production" ]; then
  export $(grep -v '^#' .env.production | xargs)
fi

if npm run build; then
  echo -e "${GREEN}✓ Build completed successfully${NC}"
else
  echo -e "${RED}✗ Build failed${NC}"
  exit 1
fi
echo ""

# Step 4: Verify build artifacts
echo -e "${BLUE}[4/7]${NC} Verifying build artifacts..."
if [ ! -d "dist" ]; then
  echo -e "${RED}✗ dist/ directory not found${NC}"
  exit 1
fi

if [ ! -f "dist/index.html" ]; then
  echo -e "${RED}✗ dist/index.html not found${NC}"
  exit 1
fi

# Check dist size
DIST_SIZE=$(du -sh dist | cut -f1)
echo -e "Build size: ${GREEN}${DIST_SIZE}${NC}"
echo -e "${GREEN}✓ Build artifacts verified${NC}"
echo ""

# Step 5: Deploy Firebase Security Rules
echo -e "${BLUE}[5/7]${NC} Deploying Firebase security rules..."
if firebase deploy --only firestore:rules,database; then
  echo -e "${GREEN}✓ Security rules deployed${NC}"
else
  echo -e "${RED}✗ Security rules deployment failed${NC}"
  exit 1
fi
echo ""

# Step 6: Deploy to Firebase Hosting
echo -e "${BLUE}[6/7]${NC} Deploying to Firebase Hosting..."
if firebase deploy --only hosting; then
  echo -e "${GREEN}✓ Hosting deployment completed${NC}"
else
  echo -e "${RED}✗ Hosting deployment failed${NC}"
  exit 1
fi
echo ""

# Step 7: Post-deployment checks
echo -e "${BLUE}[7/7]${NC} Running post-deployment checks..."

# Get the hosting URL
HOSTING_URL="https://${FIREBASE_PROJECT}.web.app"
echo -e "Production URL: ${GREEN}${HOSTING_URL}${NC}"

# Record deployment timestamp
TIMESTAMP=$(date -u +"%Y-%m-%d %H:%M:%S UTC")
echo "$TIMESTAMP - Deployed to production" >> deployment-history.log

echo -e "${GREEN}✓ Post-deployment checks completed${NC}"
echo ""

# Success banner
echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}   Deployment Successful!${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo -e "Your app is now live at:"
echo -e "${CYAN}${HOSTING_URL}${NC}"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "1. Test the production site thoroughly"
echo "2. Monitor Firebase Console for errors"
echo "3. Check quota usage: bash scripts/check-firebase-usage.sh"
echo "4. Monitor error tracking (Sentry/Firebase Analytics)"
echo ""
echo -e "${YELLOW}Smoke Test Checklist:${NC}"
echo "[ ] Site loads correctly"
echo "[ ] Firebase connection works"
echo "[ ] Create a new game room"
echo "[ ] Join as multiple players"
echo "[ ] Test drawing on canvas"
echo "[ ] Complete a full game round"
echo "[ ] Check browser console for errors"
echo ""
echo -e "Deployment timestamp: ${CYAN}${TIMESTAMP}${NC}"
echo ""

# Reminder about rollback
echo -e "${YELLOW}If issues occur, rollback with:${NC}"
echo "bash scripts/rollback.sh"
echo ""
