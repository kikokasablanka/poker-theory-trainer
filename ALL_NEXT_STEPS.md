# All Next Steps - Complete Summary

This document consolidates all "next steps" mentioned throughout the project setup.

---

## 🔵 GITHUB REPOSITORY SETUP

### 1. Create GitHub Repository
- [ ] Go to [GitHub](https://github.com/new)
- [ ] Repository name: `poker-theory-trainer`
- [ ] Description: `Duolingo for poker players. Gamified poker theory learning app.`
- [ ] Visibility: **Private** (initially, can be made public later)
- [ ] **DO NOT** initialize with README, .gitignore, or license (we already have these)
- [ ] Click "Create repository"

### 2. Connect Local Repository to GitHub
```bash
git remote add origin https://github.com/YOUR_USERNAME/poker-theory-trainer.git
git push -u origin main
```
**Replace `YOUR_USERNAME` with your actual GitHub username.**

### 3. Create Development Branch
```bash
git checkout -b develop
git push -u origin develop
```

### 4. Set Up Branch Protection Rules
- [ ] Go to your repository on GitHub
- [ ] Click **Settings** → **Branches**
- [ ] Click **Add rule** for `main` branch
- [ ] Configure:
  - ✅ Require a pull request before merging
  - ✅ Require approvals (1 reviewer)
  - ✅ Require status checks to pass
  - ✅ Require branches to be up to date before merging
  - ✅ Do not allow bypassing the above settings
- [ ] Click **Save changes**

### 5. Follow Commit Message Convention
Use this format for all commits:
- `feat:` - New feature (e.g., `feat: Add streak freeze purchase with gems`)
- `fix:` - Bug fix (e.g., `fix: Resolve hearts not regenerating correctly`)
- `docs:` - Documentation (e.g., `docs: Update README with setup instructions`)
- `style:` - Formatting (e.g., `style: Format code with Prettier`)
- `refactor:` - Code restructure (e.g., `refactor: Extract streak logic to utility function`)
- `test:` - Tests (e.g., `test: Add unit tests for XP calculation`)
- `chore:` - Maintenance (e.g., `chore: Update dependencies`)

### 6. Optional: Create Pull Request Template
Create `.github/pull_request_template.md` (see `GITHUB_SETUP.md` for template)

---

## 🟢 VERCEL DEPLOYMENT

### 1. Login to Vercel
```bash
vercel login
```
This will open your browser to authenticate with Vercel.

### 2. Link Project to Vercel
```bash
vercel link
```
When prompted:
- **Set up and deploy?** → Yes
- **Which scope?** → Select your account/team
- **Link to existing project?** → No (for first deployment)
- **Project name?** → `poker-theory-trainer` (or press Enter for default)
- **Directory?** → `./` (current directory)
- **Override settings?** → No (we have `vercel.json`)

### 3. Set Environment Variables

#### Option A: Via Vercel Dashboard (Recommended)
- [ ] Go to [Vercel Dashboard](https://vercel.com/dashboard)
- [ ] Select your project: `poker-theory-trainer`
- [ ] Go to **Settings** → **Environment Variables**
- [ ] Add the following variables for **Production, Preview, and Development**:
  - `VITE_SUPABASE_URL` - Your Supabase project URL
  - `VITE_SUPABASE_ANON_KEY` - Your Supabase anon/public key
  - `VITE_PLAUSIBLE_DOMAIN` - Your Plausible domain (if using)

#### Option B: Via CLI
```bash
vercel env add VITE_SUPABASE_URL production preview development
vercel env add VITE_SUPABASE_ANON_KEY production preview development
vercel env add VITE_PLAUSIBLE_DOMAIN production preview development
```

### 4. Deploy to Production
```bash
vercel --prod
```
Your app will be live at: `https://poker-theory-trainer.vercel.app`

---

## 🌐 CUSTOM DOMAIN SETUP (Optional)

### 1. Add Domain in Vercel Dashboard
- [ ] Go to your project → **Settings** → **Domains**
- [ ] Click **Add Domain**
- [ ] Enter your domain (e.g., `pokertrainer.com` or `www.pokertrainer.com`)
- [ ] Vercel will show you DNS records to configure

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

### 3. Wait for SSL Certificate
- [ ] Wait for DNS propagation (check with `dig` or online DNS checker)
- [ ] Vercel will automatically verify and enable SSL (can take up to 24 hours)
- [ ] Your site will be live at your custom domain!

---

## 🔗 GITHUB INTEGRATION WITH VERCEL

### 1. Install Vercel GitHub App
- [ ] Go to [Vercel Dashboard](https://vercel.com/dashboard)
- [ ] Select your project
- [ ] Go to **Settings** → **Git**
- [ ] Click **Connect Git Repository**
- [ ] Select **GitHub**
- [ ] Authorize Vercel to access your repositories
- [ ] Select `poker-theory-trainer` repository
- [ ] Click **Import**

### 2. Auto-Deploy Configuration
After connecting:
- ✅ **Production deployments** → Automatically deploy on push to `main` branch
- ✅ **Preview deployments** → Automatically create preview for every PR
- ✅ **PR comments** → Vercel bot comments on PRs with preview URL

### 3. Branch Configuration
- [ ] In **Settings** → **Git** → **Production Branch**: Set to `main` (default)
- [ ] Preview deployments for all other branches

---

## 📊 PERFORMANCE MONITORING

### 1. Enable Vercel Analytics
- [ ] Go to **Settings** → **Analytics**
- [ ] Enable **Web Analytics** (free tier available)
- [ ] View metrics in **Analytics** tab:
  - Page views
  - Unique visitors
  - Top pages
  - Referrers

### 2. Monitor Core Web Vitals
Vercel Analytics automatically tracks:
- **LCP** (Largest Contentful Paint) - Aim for < 2.5s
- **FID** (First Input Delay) - Aim for < 100ms
- **CLS** (Cumulative Layout Shift) - Aim for < 0.1

View in **Analytics** → **Web Vitals**

### 3. Optional: Set Up Error Tracking (Sentry)
- [ ] Install Sentry: `npm install @sentry/react @sentry/vite-plugin`
- [ ] Configure in `vite.config.ts` (see `VERCEL_DEPLOYMENT.md` for details)
- [ ] Add `SENTRY_AUTH_TOKEN` to Vercel environment variables

### 4. Set Up Alerts
- [ ] Go to **Settings** → **Notifications**
- [ ] Configure alerts for:
  - Build failures
  - Deployment completions
  - Domain issues

---

## 🎯 DEVELOPMENT WORKFLOW

### Start New Feature
```bash
git checkout develop
git pull origin develop
git checkout -b feature/my-feature
```

### Work on Feature
```bash
# Make changes, then commit
git add .
git commit -m "feat: Add new feature description"

# Push feature branch
git push -u origin feature/my-feature
```

### Complete Feature
```bash
# Merge to develop
git checkout develop
git merge feature/my-feature
git push origin develop

# When ready for production, merge develop to main
git checkout main
git merge develop
git push origin main
```

---

## ✅ COMPLETE CHECKLIST

### GitHub Setup
- [ ] GitHub repository created
- [ ] Local repository pushed to GitHub
- [ ] `develop` branch created
- [ ] Branch protection rules configured
- [ ] Commit message convention understood

### Vercel Deployment
- [ ] Vercel CLI installed ✅ (Already done)
- [ ] Logged in to Vercel
- [ ] Project linked to Vercel
- [ ] Environment variables configured
- [ ] First deployment successful
- [ ] Production URL working: `https://poker-theory-trainer.vercel.app`

### Custom Domain (Optional)
- [ ] Custom domain added
- [ ] DNS records configured
- [ ] SSL certificate active
- [ ] Domain verified and working

### GitHub Integration
- [ ] Vercel GitHub app installed
- [ ] Repository connected
- [ ] Auto-deploy enabled
- [ ] Preview deployments working

### Monitoring
- [ ] Analytics enabled
- [ ] Core Web Vitals being tracked
- [ ] Alerts configured
- [ ] Error tracking set up (optional)

---

## 📚 REFERENCE DOCUMENTS

- **`GITHUB_SETUP.md`** - Complete GitHub setup guide
- **`VERCEL_DEPLOYMENT.md`** - Complete Vercel deployment guide
- **`README.md`** - Project overview and documentation

---

## 🚀 QUICK START COMMANDS

```bash
# GitHub - First time setup
git remote add origin https://github.com/YOUR_USERNAME/poker-theory-trainer.git
git push -u origin main
git checkout -b develop
git push -u origin develop

# Vercel - First time deployment
vercel login
vercel link
# Set environment variables in dashboard
vercel --prod

# Daily workflow
git checkout develop
git pull origin develop
git checkout -b feature/new-feature
# ... make changes ...
git add .
git commit -m "feat: Description"
git push -u origin feature/new-feature
```

---

**Last Updated:** After Vercel deployment setup
**Status:** Ready for GitHub push and Vercel deployment

