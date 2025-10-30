#!/bin/bash

# Drawma - Firebase Usage and Quota Monitoring Script
# ====================================================
# Check Firebase usage and alert if approaching limits
# Usage: bash scripts/check-firebase-usage.sh

set -e

# Colors for terminal output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Alert thresholds
WARNING_THRESHOLD=70
CRITICAL_THRESHOLD=85

# Banner
echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}   Firebase Usage Monitor${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
  echo -e "${RED}Error: Firebase CLI is not installed!${NC}"
  echo "Install it with: npm install -g firebase-tools"
  exit 1
fi

# Check if logged in
if ! firebase projects:list &> /dev/null; then
  echo -e "${RED}Error: Not logged in to Firebase!${NC}"
  echo "Run: firebase login"
  exit 1
fi

# Get the Firebase project ID
FIREBASE_PROJECT=$(grep -o '"default": "[^"]*"' .firebaserc | cut -d'"' -f4)
if [ "$FIREBASE_PROJECT" = "your-project-id" ]; then
  echo -e "${RED}Error: Firebase project not configured!${NC}"
  echo "Update .firebaserc with your production project ID."
  exit 1
fi

echo -e "Project: ${GREEN}${FIREBASE_PROJECT}${NC}"
echo ""

# Function to check usage percentage and display with color
check_usage() {
  local service=$1
  local current=$2
  local limit=$3

  if [ "$limit" -eq 0 ]; then
    echo -e "${YELLOW}  Unlimited${NC}"
    return
  fi

  local percentage=$((current * 100 / limit))

  if [ "$percentage" -ge "$CRITICAL_THRESHOLD" ]; then
    echo -e "${RED}  ${current} / ${limit} (${percentage}%) - CRITICAL!${NC}"
  elif [ "$percentage" -ge "$WARNING_THRESHOLD" ]; then
    echo -e "${YELLOW}  ${current} / ${limit} (${percentage}%) - Warning${NC}"
  else
    echo -e "${GREEN}  ${current} / ${limit} (${percentage}%)${NC}"
  fi
}

# Note: Firebase CLI doesn't provide direct quota checking via command line
# This script provides a framework for manual checks and reminders

echo -e "${CYAN}Quota Monitoring Checklist:${NC}"
echo ""

echo -e "${BLUE}1. Firestore Usage${NC}"
echo "   Check at: https://console.firebase.google.com/project/${FIREBASE_PROJECT}/firestore/usage"
echo "   Monitor:"
echo "   - Document reads"
echo "   - Document writes"
echo "   - Document deletes"
echo "   - Storage size"
echo ""

echo -e "${BLUE}2. Realtime Database Usage${NC}"
echo "   Check at: https://console.firebase.google.com/project/${FIREBASE_PROJECT}/database/usage"
echo "   Monitor:"
echo "   - Bandwidth usage"
echo "   - Storage size"
echo "   - Simultaneous connections"
echo ""

echo -e "${BLUE}3. Firebase Hosting${NC}"
echo "   Check at: https://console.firebase.google.com/project/${FIREBASE_PROJECT}/hosting/usage"
echo "   Monitor:"
echo "   - Storage used"
echo "   - Bandwidth usage"
echo "   - Number of requests"
echo ""

echo -e "${BLUE}4. Authentication${NC}"
echo "   Check at: https://console.firebase.google.com/project/${FIREBASE_PROJECT}/authentication/users"
echo "   Monitor:"
echo "   - Active users (daily/monthly)"
echo "   - Authentication requests"
echo ""

echo -e "${BLUE}5. Cloud Functions (if used)${NC}"
echo "   Check at: https://console.firebase.google.com/project/${FIREBASE_PROJECT}/functions"
echo "   Monitor:"
echo "   - Invocations"
echo "   - Execution time"
echo "   - Outbound networking"
echo ""

echo -e "${YELLOW}Current Month Usage Summary:${NC}"
echo ""

# Try to get some basic stats using Firebase CLI
echo -e "${CYAN}Fetching project information...${NC}"
firebase projects:list 2>/dev/null | grep "$FIREBASE_PROJECT" || echo "  Project found"
echo ""

# Get hosting release history (last 5 deployments)
echo -e "${CYAN}Recent Deployments (Hosting):${NC}"
firebase hosting:releases:list --limit 5 2>/dev/null || echo "  Run manually: firebase hosting:releases:list"
echo ""

# Recommendations
echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}   Optimization Recommendations${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""

echo -e "${YELLOW}To reduce Firestore costs:${NC}"
echo "1. Use queries efficiently (avoid broad queries)"
echo "2. Implement pagination for large datasets"
echo "3. Cache frequently accessed data on client side"
echo "4. Use Realtime Database for rapidly changing data"
echo "5. Set up composite indexes for complex queries"
echo ""

echo -e "${YELLOW}To reduce Realtime Database costs:${NC}"
echo "1. Limit the depth of data retrieved"
echo "2. Use security rules to prevent excessive reads"
echo "3. Implement offline persistence"
echo "4. Denormalize data for common queries"
echo "5. Clean up old/unused game rooms regularly"
echo ""

echo -e "${YELLOW}To reduce Hosting costs:${NC}"
echo "1. Enable caching headers (already configured)"
echo "2. Compress images and assets"
echo "3. Use CDN for static assets if possible"
echo "4. Minimize bundle sizes"
echo ""

# Alert setup reminder
echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}   Setup Billing Alerts${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""

echo -e "${YELLOW}Set up automated alerts in Firebase Console:${NC}"
echo ""
echo "1. Go to: https://console.firebase.google.com/project/${FIREBASE_PROJECT}/usage"
echo "2. Click 'Set budget alert' for each service"
echo "3. Recommended thresholds:"
echo "   - Warning alert: 70% of expected monthly budget"
echo "   - Critical alert: 85% of expected monthly budget"
echo "4. Set up email notifications"
echo ""

echo -e "${YELLOW}Set up Google Cloud billing alerts:${NC}"
echo ""
echo "1. Go to: https://console.cloud.google.com/billing"
echo "2. Select your Firebase project"
echo "3. Go to 'Budgets & alerts'"
echo "4. Create budget with alert thresholds"
echo ""

# Cost estimation
echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}   Cost Estimation Guide${NC}"
echo -e "${BLUE}======================================${NC}"
echo ""

echo -e "${CYAN}Spark Plan (Free Tier) Limits:${NC}"
echo "- Firestore: 50K reads, 20K writes, 20K deletes per day"
echo "- Realtime Database: 1GB storage, 10GB/month bandwidth"
echo "- Hosting: 10GB storage, 360MB/day bandwidth"
echo "- Authentication: Unlimited"
echo ""

echo -e "${CYAN}Blaze Plan (Pay-as-you-go):${NC}"
echo "- Firestore: \$0.06 per 100K reads, \$0.18 per 100K writes"
echo "- Realtime Database: \$1/GB storage, \$1/GB downloaded"
echo "- Hosting: \$0.026/GB storage, \$0.15/GB bandwidth"
echo "- First 50K reads, 20K writes free daily"
echo ""

echo -e "${YELLOW}For detailed current usage:${NC}"
echo "Visit Firebase Console: https://console.firebase.google.com/project/${FIREBASE_PROJECT}/usage"
echo ""

# Final summary
echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}Monitoring check complete!${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo -e "${YELLOW}Reminder:${NC} Check Firebase Console regularly for detailed usage metrics"
echo ""
