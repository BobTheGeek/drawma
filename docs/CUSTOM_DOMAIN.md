# Custom Domain Setup for Drawma

This guide walks you through setting up a custom domain for your Drawma deployment on Firebase Hosting.

## Prerequisites

- Firebase project deployed to hosting
- A domain name that you own
- Access to your domain's DNS settings

## Step 1: Add Custom Domain in Firebase Console

1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Select your Drawma project
3. Navigate to **Hosting** in the left sidebar
4. Click on the **Add custom domain** button
5. Enter your domain name (e.g., `drawma.com` or `www.drawma.com`)

### Domain Options

You have two main options:

#### Option A: Apex Domain (Recommended)
- Domain: `drawma.com`
- Firebase will automatically create a `www.drawma.com` subdomain
- Redirects `www.drawma.com` to `drawma.com`

#### Option B: Subdomain
- Domain: `www.drawma.com` or `app.drawma.com`
- More flexible but requires additional DNS configuration

## Step 2: Verify Domain Ownership

Firebase will provide you with a TXT record to verify domain ownership:

1. Copy the TXT record value shown in Firebase Console
2. Go to your domain registrar's DNS settings (e.g., GoDaddy, Namecheap, Cloudflare)
3. Add a new TXT record:
   - **Name/Host**: `@` or leave blank (for apex domain)
   - **Type**: `TXT`
   - **Value**: The verification code from Firebase
   - **TTL**: `3600` (or use default)

4. Wait for DNS propagation (can take 5 minutes to 24 hours)
5. Return to Firebase Console and click **Verify**

## Step 3: Configure DNS Records

After verification, Firebase will provide you with DNS records to point your domain to Firebase Hosting.

### For Apex Domain (drawma.com)

Add these **A records** to your DNS:

```
Type: A
Name: @
Value: 151.101.1.195
TTL: 3600

Type: A
Name: @
Value: 151.101.65.195
TTL: 3600
```

### For Subdomain (www.drawma.com)

Add a **CNAME record**:

```
Type: CNAME
Name: www
Value: your-project-id.web.app
TTL: 3600
```

**Note**: Replace `your-project-id` with your actual Firebase project ID.

## Step 4: DNS Configuration by Provider

### Cloudflare

1. Log in to Cloudflare Dashboard
2. Select your domain
3. Go to **DNS** tab
4. Click **Add record**
5. Add the A or CNAME records as shown above
6. Set **Proxy status** to **DNS only** (gray cloud icon)
   - Important: Firebase Hosting has its own CDN
7. Save changes

### GoDaddy

1. Log in to GoDaddy Account
2. Go to **My Products** > **Domains**
3. Click **DNS** next to your domain
4. Click **Add** to create new records
5. Add the A or CNAME records
6. Save changes

### Namecheap

1. Log in to Namecheap Account
2. Go to **Domain List** > **Manage**
3. Go to **Advanced DNS** tab
4. Click **Add New Record**
5. Add the A or CNAME records
6. Save changes

### Google Domains

1. Log in to Google Domains
2. Select your domain
3. Go to **DNS** in the left menu
4. Scroll to **Custom resource records**
5. Add the A or CNAME records
6. Save changes

## Step 5: Wait for SSL Certificate Provisioning

Firebase automatically provisions an SSL certificate for your custom domain:

- **Provisioning time**: Usually 15 minutes to 24 hours
- **Status**: Check in Firebase Console under Hosting > Domains
- **Certificate type**: Free SSL certificate from Let's Encrypt
- **Auto-renewal**: Firebase automatically renews certificates

### Check SSL Status

1. Go to Firebase Console > Hosting
2. Find your custom domain in the list
3. Status should show:
   - "Pending" - SSL certificate is being provisioned
   - "Connected" - Domain is live with SSL

## Step 6: Test Your Custom Domain

Once the status shows "Connected":

1. Visit `https://yourdomain.com` in a browser
2. Verify the site loads correctly
3. Check that HTTPS is working (lock icon in browser)
4. Test all features to ensure they work on the custom domain

### Testing Checklist

- [ ] Domain resolves to Firebase Hosting
- [ ] HTTPS is working (green lock icon)
- [ ] Site loads correctly
- [ ] Firebase connection works
- [ ] All game features functional
- [ ] No mixed content warnings in console
- [ ] `www` subdomain redirects correctly (if using apex domain)

## Step 7: Update Firebase Configuration

If you're using features that require domain whitelisting:

### Authentication Authorized Domains

1. Go to Firebase Console > Authentication > Settings
2. Click on **Authorized domains** tab
3. Add your custom domain:
   - `yourdomain.com`
   - `www.yourdomain.com` (if applicable)
4. Save changes

## Troubleshooting

### Domain Not Connecting

**DNS not propagated**
- Wait longer (up to 48 hours in rare cases)
- Check DNS propagation: https://dnschecker.org/
- Verify DNS records are correct

**SSL Certificate Pending**
- Usually resolves within 24 hours
- Ensure DNS records are correct
- Check for CAA records that might block Let's Encrypt

### SSL Certificate Errors

**Mixed Content Warnings**
- Ensure all resources use HTTPS
- Check that Firebase URLs use HTTPS
- Update any hardcoded HTTP URLs in your code

**Certificate Not Trusted**
- Wait for SSL provisioning to complete
- Clear browser cache
- Try incognito/private browsing mode

### Cloudflare-Specific Issues

If using Cloudflare:
- Set proxy status to **DNS only** (gray cloud)
- Disable "Always Use HTTPS" in Cloudflare (Firebase handles this)
- Ensure SSL/TLS mode is set to **Full** or **Flexible**

### Domain Shows Different Content

- Clear browser cache
- Check that DNS records point to correct Firebase project
- Verify you're deploying to the correct Firebase project

## Removing a Custom Domain

If you need to remove a custom domain:

1. Go to Firebase Console > Hosting
2. Find your custom domain
3. Click the **three dots** menu
4. Select **Remove domain**
5. Confirm removal
6. Delete DNS records from your DNS provider

## Multiple Domains

To add multiple domains (e.g., `drawma.com` and `drawma.io`):

1. Repeat Steps 1-6 for each domain
2. Firebase will provision separate SSL certificates
3. All domains will serve the same content

## Subdomain Routing

For multiple subdomains serving different content:

1. Deploy to different Firebase Hosting sites or channels
2. Configure DNS CNAME records for each subdomain
3. Set up rewrites in `firebase.json` if needed

## Best Practices

1. **Use apex domain** (`drawma.com`) for cleaner URLs
2. **Enable HTTPS** - Firebase does this automatically
3. **Set up redirects** from `www` to apex domain (or vice versa)
4. **Monitor SSL expiration** - Firebase auto-renews, but check occasionally
5. **Test thoroughly** after domain setup
6. **Keep DNS simple** - Minimize DNS providers and complexity
7. **Document your setup** - Note which DNS provider and records used

## Cost

- Custom domains on Firebase Hosting are **free**
- SSL certificates are **free** (auto-provisioned by Let's Encrypt)
- You only pay for the domain registration (from your domain registrar)

## Support Resources

- [Firebase Hosting Documentation](https://firebase.google.com/docs/hosting/custom-domain)
- [DNS Propagation Checker](https://dnschecker.org/)
- [SSL Certificate Checker](https://www.sslshopper.com/ssl-checker.html)
- [Firebase Support](https://firebase.google.com/support)

## Next Steps

After setting up your custom domain:

1. Update your marketing materials with the new domain
2. Set up redirects from old Firebase URLs if needed
3. Update social media links
4. Submit to search engines (Google Search Console)
5. Set up analytics with the custom domain
6. Monitor SSL certificate status
