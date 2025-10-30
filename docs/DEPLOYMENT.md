# Deployment Guide

**Last Updated:** October 27, 2025

Complete guide to deploying Drawma to production using Firebase Hosting.

**Quick Links:**
- [Deployment Checklist](./DEPLOYMENT_CHECKLIST.md) - Pre/post deployment verification
- [Rollback Guide](./ROLLBACK.md) - Emergency rollback procedures
- [Custom Domain Setup](./CUSTOM_DOMAIN.md) - Configure custom domain
- [Deployment Scripts](#automated-deployment-scripts) - Use our deployment automation

## Table of Contents

- [Prerequisites](#prerequisites)
- [Production Setup](#production-setup)
- [First-Time Deployment](#first-time-deployment)
- [Updating Deployment](#updating-deployment)
- [Custom Domain](#custom-domain)
- [Environment Variables](#environment-variables)
- [Rollback Procedures](#rollback-procedures)
- [Monitoring](#monitoring)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Accounts & Tools

- **Firebase project** (production)
- **Firebase CLI** installed globally
- **Node.js** 18+ and npm
- **Git** repository (for version control)

### Install Firebase CLI

```bash
npm install -g firebase-tools

# Verify installation
firebase --version
```

### Login to Firebase

```bash
firebase login

# Should open browser for Google authentication
```

## Production Setup

### 1. Create Production Firebase Project

It's recommended to have **separate projects** for development and production:

- **Development:** `drawma-dev`
- **Production:** `drawma-prod`

**Create production project:**

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Name: `drawma-prod` (or your preferred name)
4. Enable Google Analytics (optional but recommended)
5. Click "Create Project"

### 2. Enable Required Services

#### Authentication

1. Navigate to **Authentication** in Firebase Console
2. Click "Get Started"
3. Go to "Sign-in method" tab
4. Enable **Anonymous** provider
5. Click "Save"

#### Firestore Database

1. Navigate to **Firestore Database**
2. Click "Create database"
3. Choose **Production mode** (we'll deploy rules separately)
4. Select closest region to your users
5. Click "Enable"

#### Realtime Database

1. Navigate to **Realtime Database**
2. Click "Create database"
3. Choose **Locked mode** (we'll deploy rules separately)
4. Select same region as Firestore
5. Click "Enable"

#### Firebase Hosting

1. Navigate to **Hosting**
2. Click "Get Started"
3. Follow the setup wizard (we'll configure via CLI)

### 3. Configure Environment Variables

Create a production `.env` file:

```bash
# DO NOT commit this file!
# Create as .env.production

VITE_FIREBASE_API_KEY=your-production-api-key
VITE_FIREBASE_AUTH_DOMAIN=drawma-prod.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=drawma-prod
VITE_FIREBASE_STORAGE_BUCKET=drawma-prod.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123def456
VITE_FIREBASE_DATABASE_URL=https://drawma-prod-default-rtdb.firebaseio.com
```

**Get these values from:**
- Firebase Console → Project Settings → General → Your apps → Web app

### 4. Initialize Firebase in Your Project

If you haven't already:

```bash
# In your project root
firebase init

# Select:
# - Firestore
# - Realtime Database
# - Hosting

# Use existing project: drawma-prod

# Firestore rules: firestore.rules (keep default)
# Firestore indexes: firestore.indexes.json (keep default)
# Realtime DB rules: database.rules.json (keep default)

# Hosting public directory: dist
# Configure as single-page app: Yes
# Set up automatic builds with GitHub: No (for now)
# Overwrite index.html: No
```

This creates/updates `firebase.json`.

## Automated Deployment Scripts

We provide automated deployment scripts for easier deployments:

### Quick Start with Scripts

```bash
# Interactive environment setup
npm run setup:env:prod

# Deploy to preview channel (test first!)
npm run deploy:preview

# Deploy to production (with all safety checks)
npm run deploy

# Rollback if needed
npm run rollback

# Check Firebase usage/quotas
npm run check:usage
```

### Available npm Scripts

- `npm run deploy` - Full production deployment with tests and checks
- `npm run deploy:preview` - Deploy to temporary preview channel (7 days)
- `npm run deploy:skip-tests` - Deploy without running tests (not recommended)
- `npm run rollback` - Rollback to previous deployment
- `npm run setup:env` - Interactive environment setup (development)
- `npm run setup:env:prod` - Interactive environment setup (production)
- `npm run check:usage` - Check Firebase quota and usage
- `npm run firebase:rules` - Deploy only security rules
- `npm run firebase:indexes` - Deploy only Firestore indexes
- `npm run firebase:login` - Login to Firebase CLI

### Deployment Script Features

Our deployment scripts (`scripts/deploy.sh`) include:
- Automated linting and testing
- Production build verification
- Security rules deployment
- Build artifact validation
- Production confirmation prompt
- Deployment history logging
- Post-deployment smoke test checklist

See the scripts in `/scripts` directory for details.

## First-Time Deployment

### Step 1: Deploy Security Rules

**IMPORTANT:** Deploy rules before deploying the app!

```bash
# Deploy Firestore rules
firebase deploy --only firestore:rules

# Deploy Realtime Database rules
firebase deploy --only database
```

Verify rules are active:
- Firebase Console → Firestore → Rules
- Firebase Console → Realtime Database → Rules

### Step 2: Seed Production Database

```bash
# Make sure .env.production is loaded
# OR set environment variables

npm run seed
```

This populates the `prompts` collection with 200+ prompts.

**Verify:**
- Firebase Console → Firestore → Data → prompts collection should have documents

### Step 3: Build for Production

```bash
# Build with production environment
npm run build

# This creates /dist folder with optimized assets
```

**Verify build output:**
```
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── ...
└── ...
```

### Step 4: Test Build Locally

```bash
npm run preview

# Opens preview at http://localhost:4173
```

**Test checklist:**
- [ ] Landing page loads
- [ ] Can create a game
- [ ] Can join a game
- [ ] Drawing works
- [ ] Real-time sync works
- [ ] No console errors

### Step 5: Deploy to Firebase Hosting

```bash
# Deploy hosting
firebase deploy --only hosting

# Output will show:
# ✔  Deploy complete!
# Hosting URL: https://drawma-prod.web.app
```

**Your app is now live!**

### Step 6: Verify Production Deployment

1. Open the hosting URL
2. Test complete game flow:
   - Create game
   - Join game (use incognito window for 2nd player)
   - Play a full round
   - Check scores update
3. Check Firebase Console for activity

## Updating Deployment

### Regular Updates

When you have new features or fixes:

```bash
# 1. Pull latest code
git pull origin main

# 2. Install any new dependencies
npm install

# 3. Run tests
npm test
npm run test:e2e

# 4. Build for production
npm run build

# 5. Deploy
firebase deploy --only hosting

# 6. Verify deployment
# Visit your hosting URL and test
```

### Deploy Everything (Rules + Hosting)

```bash
# Deploy security rules AND hosting
firebase deploy

# Or be specific:
firebase deploy --only firestore:rules,database,hosting
```

### Deploy Only Rules

```bash
# If you only changed security rules
firebase deploy --only firestore:rules,database
```

## Custom Domain

### Add Custom Domain to Firebase

1. **Purchase domain** (e.g., from Google Domains, Namecheap)

2. **Add domain in Firebase Console:**
   - Firebase Console → Hosting → Add custom domain
   - Enter your domain (e.g., `drawma.app`)
   - Follow verification steps

3. **Update DNS records:**
   - Add `A` records provided by Firebase
   - Add `TXT` record for verification

4. **Wait for SSL certificate:**
   - Firebase automatically provisions SSL certificate
   - Can take up to 24 hours
   - Certificate auto-renews

5. **Verify:**
   - Visit `https://yourdomain.com`
   - Should redirect to HTTPS automatically

### Configure Redirects (Optional)

In `firebase.json`:

```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "redirects": [
      {
        "source": "/old-path",
        "destination": "/new-path",
        "type": 301
      }
    ],
    "headers": [
      {
        "source": "**/*.@(jpg|jpeg|gif|png|svg|webp)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=7200"
          }
        ]
      }
    ]
  }
}
```

## Environment Variables

### Managing Multiple Environments

**Development (.env):**
```bash
VITE_FIREBASE_PROJECT_ID=drawma-dev
# ... dev credentials
```

**Production (.env.production):**
```bash
VITE_FIREBASE_PROJECT_ID=drawma-prod
# ... prod credentials
```

**Load production vars:**
```bash
# Option 1: Rename file before build
mv .env.production .env
npm run build

# Option 2: Use dotenv-cli
npm install -D dotenv-cli
dotenv -e .env.production npm run build

# Option 3: CI/CD sets vars automatically
```

### Security Notes

- **NEVER** commit `.env` or `.env.production`
- **DO** commit `.env.example` (without real values)
- **USE** environment variables in CI/CD (GitHub Secrets, etc.)
- **ROTATE** keys if accidentally exposed

## Rollback Procedures

### Rollback to Previous Deployment

Firebase keeps deployment history:

```bash
# View deployment history
firebase hosting:channel:list

# Rollback to specific version
firebase hosting:rollback

# Or use Firebase Console:
# Hosting → Release history → Select version → Rollback
```

### Emergency Rollback

If production is broken:

```bash
# 1. Checkout last working commit
git log --oneline
git checkout [last-working-commit]

# 2. Build and deploy immediately
npm run build
firebase deploy --only hosting

# 3. Fix forward on separate branch
git checkout -b hotfix/critical-bug
# ... make fixes
# ... test thoroughly
# ... deploy
```

### Database Rollback

**Firestore has no built-in rollback!**

Strategies:
1. **Backup before changes:**
   ```bash
   # Export Firestore data
   gcloud firestore export gs://[BUCKET]/backups/$(date +%Y%m%d)
   ```

2. **Restore from backup:**
   ```bash
   gcloud firestore import gs://[BUCKET]/backups/[DATE]
   ```

3. **Manual fix:**
   - Write a script to undo changes
   - Use Firebase Console for small fixes

## Monitoring

### Firebase Console

**Key Metrics to Monitor:**

1. **Hosting:**
   - Bandwidth usage
   - Request count
   - Error rate (4xx, 5xx)

2. **Firestore:**
   - Read/write counts
   - Storage size
   - Number of documents

3. **Realtime Database:**
   - Bandwidth usage
   - Connection count
   - Concurrent connections

4. **Authentication:**
   - Sign-ins per day
   - Active users

### Set Up Alerts

1. Firebase Console → Project Settings → Integrations
2. Connect **Cloud Monitoring** (Google Cloud)
3. Set up alerts for:
   - High error rate
   - Quota approaching
   - Unusual traffic spikes

### Error Tracking (Optional)

Integrate **Sentry** for error tracking:

```bash
npm install @sentry/react

# In main.tsx:
import * as Sentry from "@sentry/react"

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
})
```

### Performance Monitoring

Enable Firebase Performance:

```bash
npm install firebase/performance

# In firebase.ts:
import { getPerformance } from 'firebase/performance'
const perf = getPerformance(app)
```

## Troubleshooting

### Build Fails

**Error:** `Module not found`
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build
```

**Error:** TypeScript errors
```bash
# Fix type errors first
npm run lint
# Then build
npm run build
```

### Deployment Fails

**Error:** `Permission denied`
```bash
# Re-login to Firebase
firebase logout
firebase login

# Ensure you're using correct project
firebase use drawma-prod
```

**Error:** `Deploy failed`
```bash
# Check firebase.json is correct
# Ensure dist/ folder exists
npm run build
ls dist/

# Try deploying again
firebase deploy --only hosting
```

### Site Shows Old Version

**Browser caching:**
- Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Clear browser cache
- Try incognito mode

**CDN caching:**
- Wait 5-10 minutes
- Firebase CDN eventually updates
- Check deployment timestamp in Firebase Console

### Firebase Rules Not Working

```bash
# Redeploy rules
firebase deploy --only firestore:rules,database

# Check rules in Firebase Console
# Firestore → Rules
# Realtime Database → Rules

# Test rules with Firebase Emulator
firebase emulators:start
```

### Performance Issues

**Slow loading:**
- Check Network tab in DevTools
- Optimize bundle size (analyze with `vite-bundle-visualizer`)
- Enable compression in `firebase.json`

**Slow Firebase reads:**
- Check Firestore console for slow queries
- Add indexes if needed
- Reduce unnecessary listener subscriptions

## CI/CD Setup (GitHub Actions)

### Automated Deployments

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Firebase Hosting

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Set up Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Build
        run: npm run build
        env:
          VITE_FIREBASE_API_KEY: ${{ secrets.VITE_FIREBASE_API_KEY }}
          VITE_FIREBASE_AUTH_DOMAIN: ${{ secrets.VITE_FIREBASE_AUTH_DOMAIN }}
          VITE_FIREBASE_PROJECT_ID: ${{ secrets.VITE_FIREBASE_PROJECT_ID }}
          VITE_FIREBASE_STORAGE_BUCKET: ${{ secrets.VITE_FIREBASE_STORAGE_BUCKET }}
          VITE_FIREBASE_MESSAGING_SENDER_ID: ${{ secrets.VITE_FIREBASE_MESSAGING_SENDER_ID }}
          VITE_FIREBASE_APP_ID: ${{ secrets.VITE_FIREBASE_APP_ID }}
          VITE_FIREBASE_DATABASE_URL: ${{ secrets.VITE_FIREBASE_DATABASE_URL }}

      - name: Deploy to Firebase
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
          projectId: drawma-prod
          channelId: live
```

**Setup:**
1. Add environment variables to GitHub Secrets
2. Create Firebase service account
3. Commit workflow file
4. Push to main → auto-deploys!

## Best Practices

### Pre-Deployment Checklist

- [ ] All tests pass
- [ ] No console errors in production build
- [ ] Security rules deployed
- [ ] Environment variables correct
- [ ] Database seeded (first deployment only)
- [ ] Tested on multiple devices/browsers
- [ ] README and docs updated
- [ ] CHANGELOG updated

### Post-Deployment Checklist

- [ ] Verify hosting URL works
- [ ] Test complete game flow
- [ ] Check Firebase Console for errors
- [ ] Monitor initial traffic
- [ ] Announce to users (if applicable)

---

**Deployment Issues?** Check Firebase Status Page or open an issue.
