#!/bin/bash

# Drawma - Firebase Environment Setup Script
# ===========================================
# Interactive script to configure Firebase environment variables
# Usage: bash scripts/setup-env.sh [environment]
# Example: bash scripts/setup-env.sh production

set -e

# Colors for terminal output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Determine environment (default to development)
ENVIRONMENT="${1:-development}"
ENV_FILE=".env"

if [ "$ENVIRONMENT" = "production" ]; then
  ENV_FILE=".env.production.local"
elif [ "$ENVIRONMENT" = "staging" ]; then
  ENV_FILE=".env.staging.local"
fi

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}Drawma - Firebase Environment Setup${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo -e "Environment: ${GREEN}${ENVIRONMENT}${NC}"
echo -e "Target file: ${GREEN}${ENV_FILE}${NC}"
echo ""

# Warning for production
if [ "$ENVIRONMENT" = "production" ]; then
  echo -e "${RED}WARNING: You are setting up PRODUCTION credentials!${NC}"
  echo -e "${YELLOW}Make sure you are using the correct Firebase project.${NC}"
  echo ""
  read -p "Continue with production setup? (yes/no): " confirm
  if [ "$confirm" != "yes" ]; then
    echo "Setup cancelled."
    exit 0
  fi
  echo ""
fi

# Instructions
echo -e "${YELLOW}Get your Firebase configuration from:${NC}"
echo "1. Go to https://console.firebase.google.com/"
echo "2. Select your ${ENVIRONMENT} project"
echo "3. Click the gear icon > Project Settings"
echo "4. Scroll to 'Your apps' section"
echo "5. Click 'Web app' or create one if needed"
echo "6. Copy the configuration values"
echo ""
echo -e "${YELLOW}Press Enter when ready to continue...${NC}"
read

# Collect Firebase configuration
echo -e "${BLUE}Enter your Firebase configuration values:${NC}"
echo ""

read -p "Firebase API Key: " api_key
read -p "Auth Domain (e.g., your-project.firebaseapp.com): " auth_domain
read -p "Database URL (e.g., https://your-project-default-rtdb.firebaseio.com): " database_url
read -p "Project ID: " project_id
read -p "Storage Bucket (e.g., your-project.appspot.com): " storage_bucket
read -p "Messaging Sender ID: " messaging_sender_id
read -p "App ID: " app_id

echo ""
echo -e "${YELLOW}Optional: Sentry DSN for error tracking (press Enter to skip):${NC}"
read -p "Sentry DSN: " sentry_dsn

# Validate required fields
if [ -z "$api_key" ] || [ -z "$auth_domain" ] || [ -z "$database_url" ] || \
   [ -z "$project_id" ] || [ -z "$storage_bucket" ] || \
   [ -z "$messaging_sender_id" ] || [ -z "$app_id" ]; then
  echo -e "${RED}Error: All Firebase fields are required!${NC}"
  exit 1
fi

# Create the .env file
echo ""
echo -e "${BLUE}Creating ${ENV_FILE}...${NC}"

cat > "$ENV_FILE" << EOF
# Firebase ${ENVIRONMENT^} Configuration
# Generated: $(date)
# DO NOT commit this file to version control!

# Firebase Configuration
VITE_FIREBASE_API_KEY=${api_key}
VITE_FIREBASE_AUTH_DOMAIN=${auth_domain}
VITE_FIREBASE_DATABASE_URL=${database_url}
VITE_FIREBASE_PROJECT_ID=${project_id}
VITE_FIREBASE_STORAGE_BUCKET=${storage_bucket}
VITE_FIREBASE_MESSAGING_SENDER_ID=${messaging_sender_id}
VITE_FIREBASE_APP_ID=${app_id}
EOF

# Add Sentry DSN if provided
if [ -n "$sentry_dsn" ]; then
  echo "" >> "$ENV_FILE"
  echo "# Error Tracking" >> "$ENV_FILE"
  echo "VITE_SENTRY_DSN=${sentry_dsn}" >> "$ENV_FILE"
fi

# Update .firebaserc if production
if [ "$ENVIRONMENT" = "production" ]; then
  echo ""
  echo -e "${BLUE}Updating .firebaserc with project ID...${NC}"

  # Check if .firebaserc exists
  if [ -f ".firebaserc" ]; then
    # Update the project ID in .firebaserc
    sed -i.bak "s/\"default\": \".*\"/\"default\": \"${project_id}\"/" .firebaserc
    rm .firebaserc.bak
    echo -e "${GREEN}Updated .firebaserc with project: ${project_id}${NC}"
  fi
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Environment setup complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "Configuration saved to: ${GREEN}${ENV_FILE}${NC}"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo ""

if [ "$ENVIRONMENT" = "production" ]; then
  echo "1. Verify .gitignore includes ${ENV_FILE}"
  echo "2. Enable required Firebase services:"
  echo "   - Firestore Database"
  echo "   - Realtime Database"
  echo "   - Authentication (Anonymous provider)"
  echo "3. Deploy security rules: firebase deploy --only firestore:rules,database"
  echo "4. Seed prompts: npm run seed"
  echo "5. Test locally: npm run dev"
  echo "6. Deploy to preview: bash scripts/deploy-preview.sh"
  echo "7. Deploy to production: bash scripts/deploy.sh"
else
  echo "1. Verify .gitignore includes ${ENV_FILE}"
  echo "2. Enable required Firebase services in Firebase Console"
  echo "3. Test locally: npm run dev"
fi

echo ""
echo -e "${YELLOW}Security Reminder:${NC}"
echo -e "NEVER commit ${ENV_FILE} to version control!"
echo ""
