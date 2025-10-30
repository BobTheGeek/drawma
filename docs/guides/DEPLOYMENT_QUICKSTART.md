# Drawma Deployment - Quick Start Guide

**5-Minute Setup** | **Production Ready** | **Zero-Downtime Deployments**

## Prerequisites

- Node.js 18+ installed
- Firebase account (free tier works)
- 15 minutes for first-time setup

## First-Time Deployment (15 minutes)

### Step 1: Install Firebase CLI (1 min)

```bash
npm install -g firebase-tools
firebase login
```

### Step 2: Create Firebase Project (3 min)

1. Go to https://console.firebase.google.com/
2. Click "Add Project" → Name it `drawma-prod`
3. Enable these services:
   - **Firestore Database** (production mode)
   - **Realtime Database** (locked mode)
   - **Authentication** → Enable "Anonymous"
   - **Firebase Hosting**
4. Upgrade to Blaze plan (required for production)

### Step 3: Configure Environment (3 min)

Run the interactive setup:

```bash
npm run setup:env:prod
```

This will:
- Ask for your Firebase credentials
- Create `.env.production.local`
- Update `.firebaserc`

**Get credentials from:**
Firebase Console → Project Settings → Your apps → Web app

### Step 4: Deploy Security Rules (1 min)

```bash
npm run firebase:rules
```

### Step 5: Seed Database (1 min)

```bash
npm run seed
```

### Step 6: Test with Preview (3 min)

```bash
npm run deploy:preview
```

Test the preview URL thoroughly:
- Create a room
- Join as 2+ players
- Draw and guess
- Complete a game

### Step 7: Deploy to Production (3 min)

```bash
npm run deploy
```

**Your app is now live!** 🎉

Visit: `https://your-project-id.web.app`

## Daily Deployments (2 minutes)

For regular updates after initial setup:

```bash
# Test first (optional but recommended)
npm run deploy:preview

# Deploy to production
npm run deploy
```

That's it! The script handles:
- Linting ✓
- Testing ✓
- Building ✓
- Security rules ✓
- Deployment ✓
- Verification ✓

## Emergency Rollback (1 minute)

If something goes wrong:

```bash
npm run rollback
```

Select the previous version, confirm, done.

## Common Commands

```bash
# Environment setup
npm run setup:env:prod          # Production credentials
npm run setup:env               # Development credentials

# Deployment
npm run deploy                  # Full production deployment
npm run deploy:preview          # Test on preview channel
npm run deploy:skip-tests       # Skip tests (not recommended)

# Maintenance
npm run rollback                # Rollback deployment
npm run check:usage             # Check Firebase quotas
npm run firebase:rules          # Deploy only security rules

# Firebase CLI
npm run firebase:login          # Login to Firebase
firebase projects:list          # List your projects
firebase hosting:releases:list  # View deployment history
```

## Monitoring

### Check Deployment Status

```bash
# View recent deployments
firebase hosting:releases:list

# Check Firebase usage
npm run check:usage
```

### Firebase Console

Monitor in real-time:
- **Hosting** → Usage (bandwidth, requests)
- **Firestore** → Usage (reads, writes)
- **Analytics** → Events (errors, user activity)

## Troubleshooting

### "Permission denied" error

```bash
firebase logout
firebase login
```

### "Build failed" error

```bash
rm -rf node_modules dist
npm install
npm run build
```

### Site shows old version

- Wait 5 minutes for CDN
- Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+F5 (Windows)
- Try incognito mode

### Preview deployment not working

```bash
# Clear old channels
firebase hosting:channel:list
firebase hosting:channel:delete OLD_CHANNEL_NAME

# Try again
npm run deploy:preview
```

## CI/CD Setup (Optional)

Automate deployments with GitHub Actions:

### Step 1: Generate Service Account

```bash
firebase login:ci
# Copy the token shown
```

### Step 2: Add GitHub Secrets

Go to: Repository Settings → Secrets → Actions

Add these secrets:
- `VITE_FIREBASE_API_KEY` (from Firebase Console)
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_DATABASE_URL`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `FIREBASE_SERVICE_ACCOUNT` (token from Step 1)

### Step 3: Push to Main

```bash
git push origin main
```

Deployment happens automatically! ✨

## Custom Domain (Optional)

Add your own domain (e.g., drawma.com):

1. Firebase Console → Hosting → Add custom domain
2. Follow DNS setup instructions
3. Wait for SSL certificate (up to 24 hours)

**Detailed guide:** `docs/CUSTOM_DOMAIN.md`

## Best Practices

### Before Deploying

- [ ] Run `npm test` - all tests pass
- [ ] Run `npm run lint` - no errors
- [ ] Test on preview first
- [ ] Have rollback plan ready

### After Deploying

- [ ] Visit production URL
- [ ] Test complete game flow
- [ ] Check Firebase Console for errors
- [ ] Monitor for 1 hour

### Regular Maintenance

- **Daily**: Check error tracking
- **Weekly**: Run `npm run check:usage`
- **Monthly**: Review billing, update dependencies

## File Locations

- **Scripts**: `/Users/bobgibilaro/dev/drawma/scripts/`
- **Docs**: `/Users/bobgibilaro/dev/drawma/docs/`
- **Workflows**: `/Users/bobgibilaro/dev/drawma/.github/workflows/`
- **Config**: `/Users/bobgibilaro/dev/drawma/firebase.json`

## Detailed Documentation

For comprehensive guides, see `/docs`:

- **DEPLOYMENT.md** - Complete deployment guide
- **DEPLOYMENT_CHECKLIST.md** - Step-by-step checklist
- **ROLLBACK.md** - Rollback procedures
- **CUSTOM_DOMAIN.md** - Domain setup guide

## Getting Help

1. Check error in browser console
2. Check Firebase Console for issues
3. Review `/docs/DEPLOYMENT.md`
4. Check Firebase Status: https://status.firebase.google.com/

## Success Checklist

Your first deployment is successful when:

- [ ] App loads at `https://your-project.web.app`
- [ ] Can create and join rooms
- [ ] Drawing and guessing work
- [ ] Scores update correctly
- [ ] No console errors
- [ ] Firebase Console shows activity

---

**Need more details?** See `DEPLOYMENT_SETUP.md` for complete infrastructure documentation.

**Ready to deploy?** Run `npm run deploy` and follow the prompts!

🚀 **Happy deploying!**
