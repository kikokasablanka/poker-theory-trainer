# Vercel Deployment Guide

Complete guide for deploying Poker Theory Trainer to Vercel with custom domain and environment variables.

## 📋 Prerequisites

- GitHub repository set up and pushed
- Vercel account (sign up at [vercel.com](https://vercel.com))
- Domain name (optional, for custom domain)

## 🚀 Quick Start

### Step 1: Install Vercel CLI

```bash
npm i -g vercel
```

### Step 2: Login to Vercel

```bash
vercel login
```

This will open your browser to authenticate with Vercel.

### Step 3: Link Project to Vercel

From your project root directory:

```bash
vercel link
```

You'll be prompted to:
- **Set up and deploy?** → Yes
- **Which scope?** → Select your account/team
- **Link to existing project?** → No (for first deployment)
- **Project name?** → `poker-theory-trainer` (or press Enter for default)
- **Directory?** → `./` (current directory)
- **Override settings?** → No (we have `vercel.json`)

This creates a `.vercel` folder (already in `.gitignore`).

### Step 4: Set Environment Variables

#### Option A: Via Vercel Dashboard (Recommended)

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project: `poker-theory-trainer`
3. Go to **Settings** → **Environment Variables**
4. Add the following variables:

| Variable | Value | Environment |
|----------|-------|-------------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | Production, Preview, Development |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon/public key | Production, Preview, Development |
| `VITE_PLAUSIBLE_DOMAIN` | Your Plausible domain (if using) | Production, Preview, Development |

**Important:** Select all three environments (Production, Preview, Development) for each variable.

#### Option B: Via CLI

```bash
# Set for all environments
vercel env add VITE_SUPABASE_URL production preview development
vercel env add VITE_SUPABASE_ANON_KEY production preview development
vercel env add VITE_PLAUSIBLE_DOMAIN production preview development
```

You'll be prompted to enter the value for each environment.

### Step 5: Deploy to Production

```bash
vercel --prod
```

This will:
- Build your application
- Deploy to production
- Provide you with a production URL: `https://poker-theory-trainer.vercel.app`

## 🌐 Custom Domain Setup

### 1. Add Domain in Vercel Dashboard

1. Go to your project → **Settings** → **Domains**
2. Click **Add Domain**
3. Enter your domain (e.g., `pokertrainer.com` or `www.pokertrainer.com`)
4. Vercel will show you DNS records to configure

### 2. Configure DNS Records

#### For Root Domain (pokertrainer.com)

Add an **A Record**:
- **Type:** A
- **Name:** @ (or root)
- **Value:** `76.76.21.21` (Vercel's IP - check dashboard for current IP)
- **TTL:** 3600 (or default)

#### For Subdomain (www.pokertrainer.com)

Add a **CNAME Record**:
- **Type:** CNAME
- **Name:** www
- **Value:** `cname.vercel-dns.com`
- **TTL:** 3600 (or default)

**Note:** Vercel's recommended approach is using CNAME for both root and subdomain. Check your domain provider's support.

### 3. SSL Certificate

Vercel automatically provisions SSL certificates via Let's Encrypt. SSL will be enabled automatically once DNS propagates (can take up to 24 hours, usually much faster).

### 4. Verify Domain

1. Wait for DNS propagation (check with `dig` or online DNS checker)
2. Vercel will automatically verify and enable SSL
3. Your site will be live at your custom domain!

## 🔗 GitHub Integration

### 1. Install Vercel GitHub App

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project
3. Go to **Settings** → **Git**
4. Click **Connect Git Repository**
5. Select **GitHub**
6. Authorize Vercel to access your repositories
7. Select `poker-theory-trainer` repository
8. Click **Import**

### 2. Auto-Deploy Configuration

After connecting:
- ✅ **Production deployments** → Automatically deploy on push to `main` branch
- ✅ **Preview deployments** → Automatically create preview for every PR
- ✅ **PR comments** → Vercel bot comments on PRs with preview URL

### 3. Branch Configuration

In **Settings** → **Git** → **Production Branch**:
- Set to `main` (default)
- Preview deployments for all other branches

## 📊 Performance Monitoring

### 1. Enable Vercel Analytics

1. Go to **Settings** → **Analytics**
2. Enable **Web Analytics** (free tier available)
3. View metrics in **Analytics** tab:
   - Page views
   - Unique visitors
   - Top pages
   - Referrers

### 2. Core Web Vitals

Vercel Analytics automatically tracks:
- **LCP** (Largest Contentful Paint)
- **FID** (First Input Delay)
- **CLS** (Cumulative Layout Shift)

View in **Analytics** → **Web Vitals**

### 3. Error Tracking (Optional - Sentry)

If you want advanced error tracking:

1. Install Sentry:
```bash
npm install @sentry/react @sentry/vite-plugin
```

2. Configure in `vite.config.ts`:
```typescript
import { sentryVitePlugin } from "@sentry/vite-plugin";

export default defineConfig({
  plugins: [
    react(),
    sentryVitePlugin({
      org: "your-org",
      project: "poker-theory-trainer",
      authToken: process.env.SENTRY_AUTH_TOKEN,
    }),
  ],
});
```

3. Add `SENTRY_AUTH_TOKEN` to Vercel environment variables

## 🔧 Configuration Files

### vercel.json

Already created with optimal settings:
- Build command: `npm run build`
- Output directory: `dist`
- Framework: `vite`
- SPA rewrites for client-side routing
- Cache headers for static assets

### Environment Variables Reference

| Variable | Description | Where to Find |
|----------|-------------|---------------|
| `VITE_SUPABASE_URL` | Supabase project URL | Supabase Dashboard → Settings → API |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key | Supabase Dashboard → Settings → API |
| `VITE_PLAUSIBLE_DOMAIN` | Plausible Analytics domain | Plausible Dashboard → Settings |

## 🚦 Deployment Workflow

### Development

```bash
# Deploy to preview environment
vercel

# View preview deployment
vercel ls
```

### Production

```bash
# Deploy to production
vercel --prod

# View production deployments
vercel ls --prod
```

### Rollback

1. Go to **Deployments** tab in Vercel dashboard
2. Find the deployment you want to rollback to
3. Click **⋯** (three dots) → **Promote to Production**

## 📝 Useful Commands

```bash
# View deployment logs
vercel logs

# View specific deployment
vercel inspect [deployment-url]

# Remove deployment
vercel remove [deployment-url]

# List all deployments
vercel ls

# View project info
vercel project ls

# Pull environment variables
vercel env pull .env.local
```

## 🔍 Troubleshooting

### Build Fails

1. Check build logs in Vercel dashboard
2. Test build locally: `npm run build`
3. Verify all dependencies are in `package.json`
4. Check for TypeScript errors: `npm run lint`

### Environment Variables Not Working

1. Verify variables are set in Vercel dashboard
2. Check variable names match exactly (case-sensitive)
3. Ensure variables are added to correct environments
4. Redeploy after adding variables: `vercel --prod`

### Custom Domain Not Working

1. Verify DNS records are correct
2. Check DNS propagation: [dnschecker.org](https://dnschecker.org)
3. Wait up to 24 hours for full propagation
4. Check Vercel dashboard for domain status

### 404 Errors on Routes

- Ensure `vercel.json` has SPA rewrites configured (already done)
- Verify all routes use React Router
- Check that `index.html` is in the root of `dist`

## 📈 Monitoring & Alerts

### Set Up Alerts

1. Go to **Settings** → **Notifications**
2. Configure alerts for:
   - Build failures
   - Deployment completions
   - Domain issues

### View Metrics

- **Analytics** → Real-time and historical data
- **Deployments** → Build times and success rates
- **Functions** → Serverless function metrics (if using)

## 🎯 Best Practices

1. **Always test locally** before deploying:
   ```bash
   npm run build
   npm run preview
   ```

2. **Use preview deployments** for testing:
   - Every PR gets a preview URL
   - Share with team for testing
   - No need to deploy to production

3. **Monitor Core Web Vitals**:
   - Aim for LCP < 2.5s
   - Aim for FID < 100ms
   - Aim for CLS < 0.1

4. **Keep dependencies updated**:
   ```bash
   npm outdated
   npm update
   ```

5. **Use environment-specific variables**:
   - Different values for dev/preview/production if needed

## 🔐 Security Checklist

- ✅ Environment variables set in Vercel (not in code)
- ✅ `.env.local` in `.gitignore` (already done)
- ✅ Supabase keys are anon/public keys (safe for client-side)
- ✅ Custom domain has SSL enabled (automatic)
- ✅ No secrets committed to Git

## 📚 Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Vercel CLI Reference](https://vercel.com/docs/cli)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html#vercel)
- [Custom Domains Guide](https://vercel.com/docs/concepts/projects/domains)

## ✅ Deployment Checklist

- [ ] Vercel CLI installed
- [ ] Logged in to Vercel
- [ ] Project linked to Vercel
- [ ] Environment variables configured
- [ ] First deployment successful
- [ ] Custom domain added (if applicable)
- [ ] DNS records configured
- [ ] SSL certificate active
- [ ] GitHub integration connected
- [ ] Analytics enabled
- [ ] Production URL working: `https://poker-theory-trainer.vercel.app`

---

**Your app will be live at:** `https://poker-theory-trainer.vercel.app`

For support, check [Vercel Support](https://vercel.com/support) or [GitHub Issues](https://github.com/vercel/vercel/discussions)

