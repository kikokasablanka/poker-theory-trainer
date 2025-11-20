# GitHub Repository Setup Guide

## ✅ Completed Steps

1. ✅ Git repository initialized
2. ✅ `.gitignore` configured (includes `node_modules/`, `.env.local`, `dist/`, `.DS_Store`)
3. ✅ Initial commit created: "Initial commit: Poker Theory Trainer MVP"
4. ✅ Branch renamed to `main`

## 📋 Next Steps

### 1. Create GitHub Repository

1. Go to [GitHub](https://github.com/new)
2. Repository name: `poker-theory-trainer`
3. Description: `Duolingo for poker players. Gamified poker theory learning app.`
4. Visibility: **Private** (initially, can be made public later)
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

### 2. Connect Local Repository to GitHub

After creating the repository, GitHub will show you commands. Run these in your terminal:

```bash
git remote add origin https://github.com/YOUR_USERNAME/poker-theory-trainer.git
git push -u origin main
```

**Replace `YOUR_USERNAME` with your actual GitHub username.**

### 3. Branch Strategy

#### Create Development Branches

```bash
# Create and switch to develop branch
git checkout -b develop
git push -u origin develop

# Create feature branch example
git checkout -b feature/new-feature-name
```

#### Branch Structure

- **`main`** - Production branch (protected)
- **`develop`** - Staging branch for integration
- **`feature/*`** - Feature branches (e.g., `feature/streak-freeze`, `feature/new-lessons`)

#### Workflow

```bash
# Start new feature
git checkout develop
git pull origin develop
git checkout -b feature/my-feature

# Work on feature, commit changes
git add .
git commit -m "feat: Add new feature description"

# Push feature branch
git push -u origin feature/my-feature

# After feature is complete, merge to develop
git checkout develop
git merge feature/my-feature
git push origin develop

# When ready for production, merge develop to main
git checkout main
git merge develop
git push origin main
```

### 4. Branch Protection Rules

1. Go to your repository on GitHub
2. Click **Settings** → **Branches**
3. Click **Add rule** for `main` branch
4. Configure:
   - ✅ Require a pull request before merging
   - ✅ Require approvals (1 reviewer)
   - ✅ Require status checks to pass
   - ✅ Require branches to be up to date before merging
   - ✅ Do not allow bypassing the above settings
5. Click **Save changes**

### 5. Commit Message Convention

Follow this convention for all commits:

#### Format
```
<type>: <subject>

[optional body]

[optional footer]
```

#### Types

- **`feat`**: New feature
  - Example: `feat: Add streak freeze purchase with gems`
- **`fix`**: Bug fix
  - Example: `fix: Resolve hearts not regenerating correctly`
- **`docs`**: Documentation changes
  - Example: `docs: Update README with setup instructions`
- **`style`**: Code formatting (no logic changes)
  - Example: `style: Format code with Prettier`
- **`refactor`**: Code restructure (no feature change or bug fix)
  - Example: `refactor: Extract streak logic to utility function`
- **`test`**: Adding or updating tests
  - Example: `test: Add unit tests for XP calculation`
- **`chore`**: Maintenance tasks
  - Example: `chore: Update dependencies`

#### Examples

```bash
# Feature
git commit -m "feat: Add streak freeze purchase with gems"

# Bug fix
git commit -m "fix: Correct XP calculation for perfect lessons"

# Documentation
git commit -m "docs: Add deployment guide"

# Multiple changes
git commit -m "feat: Add daily challenge system

- Implement challenge rotation
- Add progress tracking
- Award XP on completion"
```

### 6. Pull Request Template (Optional)

Create `.github/pull_request_template.md`:

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] feat: New feature
- [ ] fix: Bug fix
- [ ] docs: Documentation
- [ ] style: Formatting
- [ ] refactor: Code restructure
- [ ] test: Tests
- [ ] chore: Maintenance

## Testing
- [ ] Tested locally
- [ ] All tests pass
- [ ] No console errors

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
```

### 7. Deployment Workflow (Future)

Once you're ready to deploy:

1. **Vercel/Netlify** (Recommended for React apps)
   - Connect GitHub repository
   - Auto-deploy from `main` branch
   - Preview deployments from PRs

2. **Environment Variables**
   - Add `.env.local` variables in deployment platform
   - Never commit `.env.local` to Git

3. **CI/CD Pipeline** (Optional)
   - GitHub Actions for automated testing
   - Run linter and type checks on PRs

## 🔒 Security Notes

- ✅ `.env.local` is in `.gitignore` (never commit secrets)
- ✅ Private repository (initially)
- ⚠️ Review all files before making repository public
- ⚠️ Remove any hardcoded API keys or secrets

## 📚 Useful Git Commands

```bash
# Check status
git status

# View commit history
git log --oneline

# View branches
git branch -a

# Switch branches
git checkout branch-name

# Pull latest changes
git pull origin main

# View remote repositories
git remote -v

# Undo last commit (keep changes)
git reset --soft HEAD~1

# View changes
git diff
```

## 🎯 Next Actions

1. Create GitHub repository (follow step 1 above)
2. Push your code (follow step 2 above)
3. Set up branch protection (follow step 4 above)
4. Create `develop` branch
5. Start working on features using feature branches

---

**Need help?** Check [GitHub Docs](https://docs.github.com) or [Git Documentation](https://git-scm.com/doc)

