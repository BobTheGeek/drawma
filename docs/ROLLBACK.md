# Rollback Guide for Drawma

This guide explains when and how to rollback a Firebase Hosting deployment.

## When to Rollback

Consider rolling back your deployment when:

- Critical bugs discovered in production
- Features not working as expected
- Performance degradation
- Security vulnerabilities found
- Database schema incompatibility
- User-facing errors increasing
- Firebase quota being exceeded unexpectedly

## Before Rolling Back

### 1. Assess the Situation

- **How critical is the issue?**
  - P0 (Critical): Rollback immediately
  - P1 (High): Consider quick fix vs rollback
  - P2 (Medium): Can likely fix forward
  - P3 (Low): Fix in next deployment

- **What's the impact?**
  - All users affected → Rollback
  - Subset of users → Consider quick fix
  - Minor cosmetic issue → Fix forward

### 2. Document the Issue

Before rolling back, document:
- What is broken
- When it was discovered
- How many users are affected
- Error messages or logs
- Steps to reproduce

### 3. Notify Stakeholders

- Inform team about the rollback
- Update status page if you have one
- Prepare communication for users if needed

## Rollback Methods

### Method 1: Automated Rollback Script (Recommended)

Use the provided rollback script:

```bash
bash scripts/rollback.sh
```

The script will:
1. Show recent deployments
2. Ask which version to rollback to
3. Confirm the rollback
4. Execute the rollback
5. Log the rollback action

### Method 2: Firebase Console (Manual)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your Drawma project
3. Navigate to **Hosting** in the left sidebar
4. Find the **Release history** section
5. Locate the version you want to rollback to
6. Click the **three dots** menu (⋮) next to that version
7. Select **"Roll back to this release"**
8. Confirm the rollback

### Method 3: Firebase CLI (Manual)

If the script doesn't work, use the CLI directly:

```bash
# List recent releases
firebase hosting:releases:list --limit 10

# Clone a previous version to live
firebase hosting:clone YOUR_PROJECT:VERSION_ID YOUR_PROJECT:live
```

Replace:
- `YOUR_PROJECT` with your Firebase project ID
- `VERSION_ID` with the version ID you want to rollback to

## Step-by-Step Rollback Process

### Step 1: Identify the Version to Rollback To

List recent deployments:

```bash
firebase hosting:releases:list --limit 10
```

This shows:
- Version ID (e.g., `12a34b56c78d90e1`)
- Deployment time
- Author/deployer

Typically, you'll want to rollback to the version **immediately before** the problematic one.

### Step 2: Execute Rollback

Using the script:

```bash
bash scripts/rollback.sh
```

Or manually specify the version:

```bash
bash scripts/rollback.sh 12a34b56c78d90e1
```

### Step 3: Verify Rollback

After rollback completes:

1. **Visit the site**: `https://your-project.web.app`
2. **Hard refresh**: Cmd+Shift+R (Mac) or Ctrl+Shift+F5 (Windows)
3. **Test critical paths**:
   - Create a room
   - Join a game
   - Draw and submit
   - Complete a round
4. **Check console**: No JavaScript errors
5. **Monitor errors**: Watch error tracking for 15 minutes

### Step 4: Post-Rollback Actions

- [ ] Confirm site is working as expected
- [ ] Notify team that rollback is complete
- [ ] Update users if necessary
- [ ] Begin investigation of the issue
- [ ] Plan the fix

## Rollback Scenarios

### Scenario 1: Broken Deployment (Complete Failure)

**Problem**: Site doesn't load at all, or major features broken

**Action**:
```bash
# Immediate rollback
bash scripts/rollback.sh

# Select the last known good version
# Usually the one immediately before the current deployment
```

**Timeline**: Execute immediately (within 5 minutes of discovery)

### Scenario 2: Performance Degradation

**Problem**: Site is slow, Firebase quota spiking

**Action**:
1. Check Firebase Console for quota usage
2. Identify if it's the new deployment causing it
3. If yes, rollback:
   ```bash
   bash scripts/rollback.sh
   ```
4. Investigate performance issues offline

**Timeline**: 15-30 minutes to confirm issue, then rollback

### Scenario 3: Intermittent Errors

**Problem**: Some users experiencing issues, not everyone

**Action**:
1. Gather error logs and reports
2. Determine severity and frequency
3. If affecting > 10% of users, rollback
4. If < 10%, consider quick hotfix

**Timeline**: 30 minutes to assess, then decide

### Scenario 4: Database Schema Incompatibility

**Problem**: New code expects different data structure

**Action**:
1. **Do NOT rollback immediately** - this can make it worse
2. Deploy a compatibility layer first if possible
3. If not possible, rollback with migration plan:
   ```bash
   bash scripts/rollback.sh
   ```
4. Plan forward-compatible migration

**Timeline**: Careful planning required (1-2 hours)

## Rollback Limitations

### What Rollback Does

- ✅ Reverts frontend code (HTML, CSS, JavaScript)
- ✅ Restores previous build artifacts
- ✅ Undoes UI changes
- ✅ Fixes frontend bugs

### What Rollback Does NOT Do

- ❌ Rollback Firebase security rules (must do separately)
- ❌ Rollback Firestore data
- ❌ Rollback Realtime Database data
- ❌ Rollback authentication changes
- ❌ Undo user actions or game state

### Database Rollback (If Needed)

For security rules:

```bash
# Rollback Firestore rules (restore from git)
git checkout HEAD~1 firestore.rules
firebase deploy --only firestore:rules

# Rollback Realtime Database rules
git checkout HEAD~1 database.rules.json
firebase deploy --only database
```

For data changes:
- Firestore: No automatic rollback (manual restoration required)
- Realtime Database: No automatic rollback (manual restoration required)
- Consider keeping backups before major data migrations

## Post-Rollback Investigation

### 1. Gather Information

Review logs and metrics:

```bash
# View Firebase logs
firebase hosting:logs

# Check deployment history
cat deployment-history.log

# Review git commit history
git log --oneline -10
```

### 2. Reproduce the Issue

- Check out the problematic code: `git checkout <commit-hash>`
- Test locally: `npm run build && npm run preview`
- Identify root cause

### 3. Create a Fix

- Create a new branch: `git checkout -b fix/issue-description`
- Implement the fix
- Test thoroughly locally
- Write tests to prevent regression

### 4. Deploy the Fix

```bash
# Deploy to preview first
bash scripts/deploy-preview.sh

# Test preview thoroughly
# If good, deploy to production
bash scripts/deploy.sh
```

## Preventing Future Rollbacks

### 1. Better Testing

- Add more test coverage
- Test on preview deployments first
- Implement E2E tests for critical paths
- Use staging environment

### 2. Gradual Rollouts

- Deploy to preview channel first
- Test with small user group
- Monitor metrics before full rollout
- Use feature flags for risky changes

### 3. Monitoring

- Set up better error tracking
- Configure alerts for error spikes
- Monitor Firebase quota usage
- Track performance metrics

### 4. Deployment Process

- Always review deployment checklist
- Have second person review changes
- Deploy during low-traffic hours
- Have rollback plan ready

## Rollback Checklist

### Pre-Rollback

- [ ] Issue severity assessed (P0/P1)
- [ ] Impact quantified (% of users affected)
- [ ] Stakeholders notified
- [ ] Issue documented
- [ ] Target rollback version identified

### During Rollback

- [ ] Rollback command executed
- [ ] Rollback confirmed in Firebase Console
- [ ] Site loads correctly
- [ ] Critical features tested
- [ ] No new errors in console

### Post-Rollback

- [ ] Team notified of completion
- [ ] Users informed (if necessary)
- [ ] Incident documented
- [ ] Root cause investigation started
- [ ] Fix planned and scheduled
- [ ] Deployment history updated

## Emergency Contacts

- Firebase Support: https://firebase.google.com/support
- Team Lead: [Contact information]
- On-call Engineer: [Contact information]

## Common Rollback Issues

### Issue: Rollback doesn't work

**Cause**: Firebase CLI version or permissions

**Solution**:
1. Update Firebase CLI: `npm install -g firebase-tools@latest`
2. Re-authenticate: `firebase login`
3. Try manual rollback via Firebase Console

### Issue: Site still shows new version after rollback

**Cause**: Browser cache or CDN cache

**Solution**:
1. Wait 5-10 minutes for CDN to update
2. Hard refresh browser (Cmd+Shift+R)
3. Clear browser cache
4. Try incognito mode
5. Test from different device/network

### Issue: Rollback works but issue persists

**Cause**: Issue is in database or rules, not code

**Solution**:
1. Check Firestore/Realtime Database data
2. Review security rules changes
3. Check Firebase service status
4. Investigate backend services

### Issue: Can't find the right version to rollback to

**Cause**: Not tracking deployments properly

**Solution**:
1. Check `deployment-history.log`
2. Review git commit history: `git log`
3. Look at timestamps in Firebase Console
4. Ask team members about recent deployments

## Best Practices

1. **Test Before Deploy**
   - Always test on preview deployment first
   - Run full test suite before deploying
   - Manual testing of critical features

2. **Deploy During Low Traffic**
   - Avoid peak hours (evenings, weekends for gaming apps)
   - Have team available during deployment
   - Monitor closely for first hour

3. **Keep Rollback Ready**
   - Know how to rollback quickly
   - Test rollback process in staging
   - Keep rollback script updated

4. **Document Everything**
   - Log all deployments
   - Document incidents
   - Share learnings with team

5. **Monitor Actively**
   - Watch error rates after deployment
   - Monitor Firebase quota
   - Track user metrics

## Resources

- [Firebase Hosting Documentation](https://firebase.google.com/docs/hosting)
- [Firebase CLI Reference](https://firebase.google.com/docs/cli)
- Deployment Checklist: `docs/DEPLOYMENT_CHECKLIST.md`
- Deployment History: `deployment-history.log`

---

**Last Updated**: [Date]
**Maintained By**: DevOps Team
