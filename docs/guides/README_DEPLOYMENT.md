# Drawma - Production Deployment Infrastructure

**Status:** ✅ Ready for Production Deployment
**Last Updated:** October 27, 2025
**Setup By:** Claude Code (DevOps Engineer)

## Quick Links

- 🚀 **[Quick Start Guide](./DEPLOYMENT_QUICKSTART.md)** - Deploy in 15 minutes
- 📋 **[Deployment Checklist](./docs/DEPLOYMENT_CHECKLIST.md)** - Pre/post deployment verification
- 🔄 **[Rollback Guide](./docs/ROLLBACK.md)** - Emergency procedures
- 🌐 **[Custom Domain Setup](./docs/CUSTOM_DOMAIN.md)** - Configure your domain
- 📖 **[Full Documentation](./docs/DEPLOYMENT.md)** - Complete deployment guide
- 📊 **[Setup Summary](./DEPLOYMENT_SETUP.md)** - Infrastructure overview

## What's Included

### ✅ Deployment Automation
- **Production deployment script** with safety checks
- **Preview channel deployment** for testing
- **Automated rollback** with version selection
- **Environment setup** interactive wizard
- **Quota monitoring** and optimization recommendations

### ✅ CI/CD Pipeline
- **GitHub Actions** workflows for auto-deployment
- **Preview deployments** on pull requests
- **Automated testing** before deployment
- **Environment variable** management

### ✅ Monitoring & Error Tracking
- **ErrorBoundary** component with graceful error handling
- **Firebase Analytics** integration
- **Performance monitoring** utilities
- **Sentry integration** (optional)
- **Game event tracking** (rooms, rounds, drawings, guesses)

### ✅ Production Optimization
- **Code splitting** (React, Firebase, UI vendors)
- **Aggressive minification** with Terser
- **Asset caching** headers (1 year for static files)
- **Source maps** for debugging
- **Bundle size** optimization

### ✅ Comprehensive Documentation
- **Deployment guide** with step-by-step instructions
- **Deployment checklist** for verification
- **Rollback procedures** for emergencies
- **Custom domain setup** guide
- **Troubleshooting** guide

## First Deployment

### Prerequisites
- Node.js 18+
- Firebase account
- 15 minutes

### Quick Start

```bash
# 1. Set up environment
npm run setup:env:prod

# 2. Deploy security rules
npm run firebase:rules

# 3. Seed database
npm run seed

# 4. Test on preview
npm run deploy:preview

# 5. Deploy to production
npm run deploy
```

**Done!** Your app is live at `https://your-project.web.app`

See [DEPLOYMENT_QUICKSTART.md](./DEPLOYMENT_QUICKSTART.md) for detailed first-time setup.

## Daily Deployments

After initial setup, deployments are simple:

```bash
npm run deploy
```

This single command:
1. Runs linting
2. Runs tests
3. Builds for production
4. Deploys security rules
5. Deploys to Firebase Hosting
6. Verifies deployment
7. Provides post-deployment checklist

## Available Commands

### Deployment
```bash
npm run deploy              # Full production deployment
npm run deploy:preview      # Deploy to preview channel (7 days)
npm run deploy:skip-tests   # Skip tests (not recommended)
npm run rollback            # Rollback to previous version
```

### Environment Setup
```bash
npm run setup:env           # Development environment
npm run setup:env:prod      # Production environment
```

### Firebase Management
```bash
npm run firebase:login      # Login to Firebase
npm run firebase:rules      # Deploy only security rules
npm run firebase:indexes    # Deploy only Firestore indexes
npm run check:usage         # Check Firebase quotas
```

## Project Structure

```
drawma/
├── scripts/                          # Deployment automation
│   ├── deploy.sh                     # Production deployment
│   ├── deploy-preview.sh             # Preview channel deployment
│   ├── setup-env.sh                  # Environment setup wizard
│   ├── check-firebase-usage.sh       # Quota monitoring
│   └── rollback.sh                   # Rollback script
│
├── .github/workflows/                # CI/CD pipelines
│   ├── deploy.yml                    # Auto-deploy on push to main
│   └── preview.yml                   # Preview on pull requests
│
├── src/
│   ├── components/
│   │   └── ErrorBoundary.tsx         # Error boundary component
│   └── lib/
│       └── monitoring.ts             # Monitoring utilities
│
├── docs/                             # Documentation
│   ├── DEPLOYMENT.md                 # Complete deployment guide
│   ├── DEPLOYMENT_CHECKLIST.md       # Pre/post deployment checks
│   ├── ROLLBACK.md                   # Rollback procedures
│   └── CUSTOM_DOMAIN.md              # Domain setup guide
│
├── firebase.json                     # Firebase hosting config
├── .firebaserc                       # Firebase project config
├── .env.production                   # Production env template
├── vite.config.ts                    # Optimized build config
│
├── DEPLOYMENT_QUICKSTART.md          # 15-minute quick start
└── DEPLOYMENT_SETUP.md               # Infrastructure overview
```

## Monitoring

### Firebase Console
Monitor your app in real-time:
- **Hosting** → Bandwidth, requests, deployments
- **Firestore** → Reads, writes, storage
- **Realtime Database** → Bandwidth, connections
- **Analytics** → User events, errors
- **Authentication** → Active users

### Command Line
```bash
# Check quota usage
npm run check:usage

# View deployment history
firebase hosting:releases:list

# View logs
firebase hosting:logs
```

### Error Tracking
Errors are automatically logged to:
- **Firebase Analytics** (built-in)
- **Sentry** (optional, if configured)

## Security

### Best Practices
- ✅ Never commit `.env.production.local`
- ✅ Use separate Firebase projects for dev/staging/prod
- ✅ Test on preview before deploying to production
- ✅ Set up billing alerts (70% and 85% thresholds)
- ✅ Review security rules regularly
- ✅ Rotate API keys if exposed

### Security Checklist
A comprehensive security checklist is included in `.env.production`

## CI/CD Setup (Optional)

Automate deployments with GitHub Actions:

1. **Generate service account:**
   ```bash
   firebase login:ci
   ```

2. **Add GitHub secrets:**
   - Go to Repository Settings → Secrets
   - Add all `VITE_FIREBASE_*` variables
   - Add `FIREBASE_SERVICE_ACCOUNT` token

3. **Push to main:**
   ```bash
   git push origin main
   ```
   Deployment happens automatically!

## Custom Domain (Optional)

Set up your own domain:

1. Add domain in Firebase Console
2. Verify ownership (TXT record)
3. Configure DNS (A or CNAME records)
4. Wait for SSL certificate

**Detailed guide:** [docs/CUSTOM_DOMAIN.md](./docs/CUSTOM_DOMAIN.md)

## Troubleshooting

### Common Issues

**Build fails:**
```bash
rm -rf node_modules dist
npm install
npm run build
```

**Deployment fails:**
```bash
firebase logout
firebase login
firebase projects:list
```

**Site shows old version:**
- Wait 5-10 minutes for CDN
- Hard refresh (Cmd+Shift+R)
- Try incognito mode

**See full troubleshooting guide:** [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)

## Rollback

If deployment has issues:

```bash
npm run rollback
```

The script will:
1. Show recent deployments
2. Let you select which version to restore
3. Execute the rollback
4. Verify the rollback
5. Provide post-rollback checklist

**Detailed rollback guide:** [docs/ROLLBACK.md](./docs/ROLLBACK.md)

## Support Resources

- **Firebase Documentation:** https://firebase.google.com/docs
- **Firebase Console:** https://console.firebase.google.com/
- **Firebase Status:** https://status.firebase.google.com/
- **GitHub Actions Docs:** https://docs.github.com/actions

## Development Workflow

### Recommended Workflow

1. **Develop locally:**
   ```bash
   npm run dev
   ```

2. **Test thoroughly:**
   ```bash
   npm test
   npm run lint
   ```

3. **Deploy to preview:**
   ```bash
   npm run deploy:preview
   ```

4. **Test preview URL** with team/stakeholders

5. **Deploy to production:**
   ```bash
   npm run deploy
   ```

6. **Monitor for issues** (first hour critical)

### Branch Strategy

- `main` - Production (auto-deploys if CI/CD enabled)
- `develop` - Development work
- `feature/*` - New features
- `hotfix/*` - Emergency fixes

## Performance

### Build Optimizations
- ✅ Code splitting by vendor
- ✅ Tree shaking
- ✅ Minification (Terser)
- ✅ Console.log removal
- ✅ Dead code elimination
- ✅ CSS code splitting
- ✅ Source maps for debugging

### Hosting Optimizations
- ✅ Aggressive caching (1 year for static assets)
- ✅ No caching for index.html
- ✅ Firebase CDN
- ✅ Automatic HTTPS
- ✅ HTTP/2 support

## Maintenance

### Daily
- Check error tracking
- Monitor Firebase Console

### Weekly
- Run `npm run check:usage`
- Review deployment history
- Check performance metrics

### Monthly
- Review Firebase billing
- Update dependencies
- Test rollback procedure
- Review security rules

## Cost Estimation

### Spark Plan (Free)
- Good for: Development, low-traffic testing
- Limits: 10GB bandwidth/month, 1GB storage

### Blaze Plan (Pay-as-you-go)
- Required for: Production
- Typical costs for small game: $5-20/month
- Includes: First 10GB bandwidth free, then $0.15/GB

**Set up billing alerts at 70% and 85% of your budget**

Run `npm run check:usage` for detailed cost breakdown.

## Success Checklist

Your deployment is successful when:

- [ ] App loads at production URL
- [ ] Can create and join rooms
- [ ] Drawing and guessing work
- [ ] Real-time sync works
- [ ] Scores update correctly
- [ ] No console errors
- [ ] Firebase Console shows activity
- [ ] Monitoring is working
- [ ] Team is trained on deployment

## Next Steps

1. **Complete first deployment** using [DEPLOYMENT_QUICKSTART.md](./DEPLOYMENT_QUICKSTART.md)
2. **Set up CI/CD** (optional) for auto-deployments
3. **Configure custom domain** (optional) using [docs/CUSTOM_DOMAIN.md](./docs/CUSTOM_DOMAIN.md)
4. **Set up error tracking** (Sentry, optional)
5. **Configure billing alerts** in Firebase Console
6. **Train team** on deployment procedures

---

## Questions?

- **Quick Start:** [DEPLOYMENT_QUICKSTART.md](./DEPLOYMENT_QUICKSTART.md)
- **Complete Guide:** [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md)
- **Checklist:** [docs/DEPLOYMENT_CHECKLIST.md](./docs/DEPLOYMENT_CHECKLIST.md)
- **Rollback:** [docs/ROLLBACK.md](./docs/ROLLBACK.md)

**Ready to deploy?** Run `npm run deploy` 🚀
