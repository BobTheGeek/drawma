# Deployment Checklist for Drawma

Use this checklist to ensure smooth deployments and avoid common issues.

## Pre-Deployment Setup (First Time Only)

### Firebase Project Setup

- [ ] Firebase project created at https://console.firebase.google.com/
- [ ] Project name: `drawma-production` (or similar)
- [ ] Billing enabled (Blaze plan for production use)
- [ ] Project ID noted and saved securely

### Firebase Services Configuration

- [ ] **Firestore Database** enabled
  - [ ] Created in production mode
  - [ ] Security rules deployed
  - [ ] Indexes created (from `firestore.indexes.json`)

- [ ] **Realtime Database** enabled
  - [ ] Created in locked mode
  - [ ] Security rules deployed
  - [ ] Prompts seeded to database

- [ ] **Authentication** enabled
  - [ ] Anonymous authentication enabled
  - [ ] Authorized domains configured

- [ ] **Firebase Hosting** enabled
  - [ ] Default site created
  - [ ] Custom domain configured (optional)

### Environment Configuration

- [ ] `.env.production.local` file created
- [ ] All Firebase credentials populated
- [ ] `.gitignore` includes `.env.production.local`
- [ ] Environment variables validated (no placeholder values)
- [ ] `.firebaserc` updated with production project ID

### Security

- [ ] Firestore security rules tested locally
- [ ] Realtime Database security rules tested locally
- [ ] No credentials committed to version control
- [ ] API keys restricted in Firebase Console (optional but recommended)

### Monitoring and Alerts

- [ ] Firebase Analytics enabled
- [ ] Error tracking configured (Sentry or Firebase)
- [ ] Billing alerts set up (70% and 85% thresholds)
- [ ] Quota monitoring configured
- [ ] Performance monitoring enabled (optional)

### CI/CD Setup (Optional)

- [ ] GitHub repository created
- [ ] GitHub Actions secrets configured:
  - [ ] `VITE_FIREBASE_API_KEY`
  - [ ] `VITE_FIREBASE_AUTH_DOMAIN`
  - [ ] `VITE_FIREBASE_DATABASE_URL`
  - [ ] `VITE_FIREBASE_PROJECT_ID`
  - [ ] `VITE_FIREBASE_STORAGE_BUCKET`
  - [ ] `VITE_FIREBASE_MESSAGING_SENDER_ID`
  - [ ] `VITE_FIREBASE_APP_ID`
  - [ ] `FIREBASE_SERVICE_ACCOUNT`
- [ ] Workflow files in `.github/workflows/` directory
- [ ] Test workflow runs successfully

## Before Each Deployment

### Code Quality

- [ ] All tests passing (`npm test -- --run`)
- [ ] No linting errors (`npm run lint`)
- [ ] TypeScript compilation successful (`npm run build`)
- [ ] No console errors in development mode
- [ ] Code reviewed (if team deployment)

### Functionality Testing

- [ ] Tested locally with production build (`npm run build && npm run preview`)
- [ ] Room creation works
- [ ] Multiple players can join
- [ ] Drawing functionality works
- [ ] Guessing functionality works
- [ ] Timer and round transitions work
- [ ] Scoring system works correctly
- [ ] Game completion and winner display works

### Performance

- [ ] Build size checked (`du -sh dist`)
- [ ] No unusually large chunks in build output
- [ ] Images optimized
- [ ] No unnecessary dependencies in build

### Database

- [ ] Prompts seeded in Realtime Database (if new prompts added)
- [ ] Firestore indexes deployed
- [ ] Old/test data cleaned up (if necessary)

### Firebase Quotas

- [ ] Current quota usage checked (`bash scripts/check-firebase-usage.sh`)
- [ ] Usage is below 70% of limits
- [ ] No quota warnings or errors

### Environment

- [ ] Correct environment file being used (`.env.production.local`)
- [ ] No development credentials in production config
- [ ] Firebase project ID is correct

## Deployment Process

### Option 1: Manual Deployment

- [ ] Run deployment script: `bash scripts/deploy.sh`
- [ ] Review and confirm deployment
- [ ] Wait for deployment to complete
- [ ] Note deployment timestamp

### Option 2: Preview Deployment (Testing)

- [ ] Run preview script: `bash scripts/deploy-preview.sh`
- [ ] Test preview URL thoroughly
- [ ] Verify all features work
- [ ] If good, proceed with production deployment

### Option 3: CI/CD Deployment

- [ ] Merge to `main` branch (or create release tag)
- [ ] GitHub Actions workflow triggers
- [ ] Monitor workflow in GitHub Actions tab
- [ ] Verify deployment completes successfully

## Post-Deployment Verification

### Immediate Checks (First 5 Minutes)

- [ ] Site loads at production URL: `https://your-project.web.app`
- [ ] HTTPS is working (green lock icon)
- [ ] No console errors in browser
- [ ] Firebase connection successful

### Smoke Test (First 15 Minutes)

- [ ] **Homepage loads**
  - [ ] UI renders correctly
  - [ ] No broken images or assets

- [ ] **Create a room**
  - [ ] Room ID generated
  - [ ] Can enter username
  - [ ] Room lobby displays correctly

- [ ] **Join as second player**
  - [ ] Open incognito/another browser
  - [ ] Join room with room ID
  - [ ] Both players visible in lobby

- [ ] **Start game**
  - [ ] Click "Start Game" button
  - [ ] Prompt displays correctly
  - [ ] Timer starts

- [ ] **Drawing phase**
  - [ ] Canvas loads
  - [ ] Can draw on canvas
  - [ ] Drawing tools work (color, size, clear)
  - [ ] Submit drawing button works

- [ ] **Guessing phase**
  - [ ] Drawing displays to guesser
  - [ ] Can enter guess
  - [ ] Submit guess button works

- [ ] **Scoring and rounds**
  - [ ] Scores calculated correctly
  - [ ] Next round starts automatically
  - [ ] Round counter increments

- [ ] **Game completion**
  - [ ] Winner announced correctly
  - [ ] Confetti displays (if winner)
  - [ ] Play again button works

### Browser Compatibility

- [ ] Tested on Chrome/Chromium
- [ ] Tested on Firefox
- [ ] Tested on Safari (if available)
- [ ] Tested on mobile (iOS and/or Android)

### Performance Checks

- [ ] Page load time acceptable (< 3 seconds)
- [ ] No memory leaks (check browser DevTools)
- [ ] Canvas drawing is smooth
- [ ] Real-time updates are fast
- [ ] No lag during gameplay

### Monitoring (First Hour)

- [ ] Check Firebase Console for errors
- [ ] Check Analytics for user activity
- [ ] Monitor error tracking (Sentry/Firebase)
- [ ] Watch quota usage
- [ ] Check for any spike in bandwidth

## Post-Deployment Tasks

### Documentation

- [ ] Update `deployment-history.log` with timestamp
- [ ] Document any issues encountered
- [ ] Update version number in `package.json` (if applicable)
- [ ] Tag release in Git: `git tag v0.x.x && git push --tags`

### Communication

- [ ] Notify team of successful deployment
- [ ] Share production URL with stakeholders
- [ ] Update any external documentation
- [ ] Announce on social media (if applicable)

### Monitoring Setup

- [ ] Set up uptime monitoring (optional)
- [ ] Configure error alerts
- [ ] Schedule quota check reminder
- [ ] Set calendar reminder for SSL certificate check (30 days)

## Rollback Plan

If issues are discovered after deployment:

### Immediate Rollback

- [ ] Run rollback script: `bash scripts/rollback.sh`
- [ ] Verify rollback completed successfully
- [ ] Test that previous version is working
- [ ] Notify team of rollback

### Investigation

- [ ] Review error logs in Firebase Console
- [ ] Check browser console for JavaScript errors
- [ ] Review deployment logs
- [ ] Identify root cause of issue

### Fix and Redeploy

- [ ] Create fix in development environment
- [ ] Test fix thoroughly
- [ ] Deploy to preview channel first
- [ ] If preview works, deploy to production
- [ ] Verify fix resolves the issue

## Regular Maintenance

### Daily

- [ ] Check for error spikes in monitoring
- [ ] Review user analytics

### Weekly

- [ ] Check Firebase quota usage
- [ ] Review performance metrics
- [ ] Check for security rule violations
- [ ] Clean up old game rooms (if accumulating)

### Monthly

- [ ] Review Firebase billing
- [ ] Check SSL certificate status
- [ ] Update dependencies (`npm outdated`)
- [ ] Review and archive old deployments

### Quarterly

- [ ] Security audit of Firebase rules
- [ ] Performance optimization review
- [ ] Cost optimization analysis
- [ ] Disaster recovery test

## Emergency Contacts

- Firebase Support: https://firebase.google.com/support
- GitHub Support: https://support.github.com/
- Domain Registrar Support: [Your registrar's support]
- Team Lead: [Contact information]

## Useful Commands

```bash
# Deploy to production
bash scripts/deploy.sh

# Deploy to preview channel
bash scripts/deploy-preview.sh

# Check Firebase usage
bash scripts/check-firebase-usage.sh

# Rollback deployment
bash scripts/rollback.sh

# View deployment history
firebase hosting:releases:list

# View real-time logs
firebase hosting:logs

# Test locally
npm run build && npm run preview
```

## Common Issues and Solutions

### Build Fails

- Check Node.js version (should be 18+)
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check for TypeScript errors
- Verify environment variables are set

### Deployment Fails

- Verify Firebase CLI is logged in: `firebase login`
- Check Firebase project is correct: `firebase projects:list`
- Verify `.firebaserc` has correct project ID
- Check Firebase service is not down

### Site Doesn't Load After Deployment

- Wait 5-10 minutes for CDN cache to clear
- Hard refresh browser (Cmd+Shift+R or Ctrl+Shift+F5)
- Check Firebase Hosting status in console
- Verify DNS is correct (if using custom domain)

### Features Don't Work

- Check browser console for errors
- Verify Firebase services are enabled
- Check security rules are deployed
- Verify environment variables in build

### Quota Exceeded

- Check Firebase Console for which quota
- Upgrade to Blaze plan if on Spark plan
- Optimize queries to reduce reads/writes
- Contact Firebase support for quota increase

## Success Criteria

Deployment is successful when:

- [ ] All smoke tests pass
- [ ] No critical errors in monitoring
- [ ] Performance metrics are acceptable
- [ ] User feedback is positive
- [ ] Team is notified and satisfied

---

**Last Updated**: [Date]
**Maintained By**: DevOps Team
