#!/bin/bash

# Drawma - Rollback Script
# =========================
# Rollback to a previous Firebase Hosting deployment
# Usage: bash scripts/rollback.sh [version-id]

set -e

# Colors for terminal output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Banner
echo -e "${RED}======================================${NC}"
echo -e "${RED}   Drawma - Rollback Deployment${NC}"
echo -e "${RED}======================================${NC}"
echo ""

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
  echo -e "${RED}Error: Firebase CLI is not installed!${NC}"
  echo "Install it with: npm install -g firebase-tools"
  exit 1
fi

# Get the Firebase project ID
FIREBASE_PROJECT=$(grep -o '"default": "[^"]*"' .firebaserc | cut -d'"' -f4)
if [ "$FIREBASE_PROJECT" = "your-project-id" ]; then
  echo -e "${RED}Error: Firebase project not configured!${NC}"
  echo "Update .firebaserc with your production project ID."
  exit 1
fi

echo -e "Project: ${CYAN}${FIREBASE_PROJECT}${NC}"
echo ""

# Warning
echo -e "${YELLOW}WARNING: You are about to rollback the production deployment!${NC}"
echo -e "${RED}This will revert your live site to a previous version.${NC}"
echo ""

# Get recent releases
echo -e "${BLUE}Fetching recent deployments...${NC}"
echo ""

RELEASES=$(firebase hosting:releases:list --limit 10 2>&1)

if echo "$RELEASES" | grep -q "Error"; then
  echo -e "${RED}Error fetching releases:${NC}"
  echo "$RELEASES"
  exit 1
fi

echo -e "${CYAN}Recent Deployments:${NC}"
echo "$RELEASES"
echo ""

# Check if version ID was provided as argument
VERSION_ID="$1"

if [ -z "$VERSION_ID" ]; then
  # No version ID provided, ask user
  echo -e "${YELLOW}Enter the version ID to rollback to:${NC}"
  echo "(Find the version ID in the list above, it looks like: 12a34b56c78d90e1)"
  echo ""
  read -p "Version ID: " VERSION_ID
  echo ""
fi

# Validate version ID format
if [ -z "$VERSION_ID" ]; then
  echo -e "${RED}Error: No version ID provided!${NC}"
  exit 1
fi

# Confirm rollback
echo -e "${YELLOW}You are about to rollback to version: ${CYAN}${VERSION_ID}${NC}"
echo ""
read -p "Are you sure you want to continue? (yes/no): " confirm
if [ "$confirm" != "yes" ]; then
  echo "Rollback cancelled."
  exit 0
fi
echo ""

# Perform rollback
echo -e "${BLUE}Rolling back to version ${VERSION_ID}...${NC}"
echo ""

# Note: Firebase doesn't have a direct "rollback" command
# We need to clone the previous version to the live channel

# Method 1: Using firebase hosting:clone (if available in your Firebase CLI version)
if firebase hosting:clone --help &> /dev/null; then
  echo "Using firebase hosting:clone method..."

  # Clone the specific version to the live channel
  if firebase hosting:clone "${FIREBASE_PROJECT}:${VERSION_ID}" "${FIREBASE_PROJECT}:live"; then
    echo -e "${GREEN}✓ Rollback completed successfully${NC}"
  else
    echo -e "${RED}✗ Rollback failed${NC}"
    echo ""
    echo "You may need to rollback manually:"
    echo "1. Go to Firebase Console: https://console.firebase.google.com/project/${FIREBASE_PROJECT}/hosting"
    echo "2. Find the version you want to rollback to"
    echo "3. Click the three dots menu > 'Roll back to this release'"
    exit 1
  fi
else
  # Method 2: Manual instructions
  echo -e "${YELLOW}Automatic rollback not available in this Firebase CLI version.${NC}"
  echo ""
  echo -e "${CYAN}Manual Rollback Instructions:${NC}"
  echo ""
  echo "1. Go to Firebase Console:"
  echo "   ${CYAN}https://console.firebase.google.com/project/${FIREBASE_PROJECT}/hosting${NC}"
  echo ""
  echo "2. In the 'Release history' section, find version:"
  echo "   ${CYAN}${VERSION_ID}${NC}"
  echo ""
  echo "3. Click the three dots menu next to that version"
  echo ""
  echo "4. Select 'Roll back to this release'"
  echo ""
  echo "5. Confirm the rollback"
  echo ""
  echo -e "${YELLOW}The rollback will take effect immediately.${NC}"
  echo ""

  exit 0
fi

# Record rollback in history
TIMESTAMP=$(date -u +"%Y-%m-%d %H:%M:%S UTC")
echo "$TIMESTAMP - Rolled back to version $VERSION_ID" >> deployment-history.log

echo ""
echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}   Rollback Complete!${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""

# Get the hosting URL
HOSTING_URL="https://${FIREBASE_PROJECT}.web.app"

echo -e "Your site has been rolled back."
echo -e "Production URL: ${CYAN}${HOSTING_URL}${NC}"
echo ""

echo -e "${YELLOW}Post-Rollback Checklist:${NC}"
echo "[ ] Visit the site and verify it's working"
echo "[ ] Test critical functionality"
echo "[ ] Check for any console errors"
echo "[ ] Monitor error tracking for issues"
echo "[ ] Notify team of rollback"
echo "[ ] Investigate what caused the need for rollback"
echo "[ ] Create fix for the issue"
echo "[ ] Test fix in preview before redeploying"
echo ""

echo -e "${CYAN}Timestamp: ${TIMESTAMP}${NC}"
echo ""

# Alert about investigating the issue
echo -e "${YELLOW}Next Steps:${NC}"
echo "1. Test the rolled-back version thoroughly"
echo "2. Investigate the issue that caused the rollback"
echo "3. Fix the issue in your development environment"
echo "4. Deploy to preview first: bash scripts/deploy-preview.sh"
echo "5. If preview works, deploy to production: bash scripts/deploy.sh"
echo ""
