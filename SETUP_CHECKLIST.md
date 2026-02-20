# Firebase CI/CD Setup Checklist for Melo App

This guide walks through setting up automated deployments with GitHub Actions for your Firebase project.

## Prerequisites

- [ ] GitHub account
- [ ] Firebase project created (`melo-2b88a`)
- [ ] Git repository with the app code
- [ ] Firebase CLI installed locally (`npm install -g firebase-tools`)

---

## Step 1: Enable Required Firebase Services

### 1.1 Enable Cloud Functions
```
bash
firebase functions:create --project melo-2b88a
# Or via console: https://console.firebase.google.com/project/melo-2b88a/functions
```

### 1.2 Enable Billing (Required for Cloud Functions)
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select project `melo-2b88a`
3. Go to **Billing** and link a billing account
4. Cloud Functions requires the Blaze (pay-as-you-go) plan

---

## Step 2: Create Firebase Service Account

### 2.1 Via Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/project/melo-2b88a/settings/serviceaccounts)
2. Click **Generate new private key**
3. Save the JSON file securely

### 2.2 Via gcloud CLI
```
bash
gcloud iam service-accounts create github-actions-deploy \
    --display-name="GitHub Actions Deploy" \
    --project=melo-2b88a

# Add roles
gcloud projects add-iam-policy-binding melo-2b88a \
    --member="serviceAccount:github-actions-deploy@melo-2b88a.iam.gserviceaccount.com" \
    --role="roles/firebase.admin"

gcloud projects add-iam-policy-binding melo-2b88a \
    --member="serviceAccount:github-actions-deploy@melo-2b88a.iam.gserviceaccount.com" \
    --role="roles/cloudfunctions.admin"

gcloud projects add-iam-policy-binding melo-2b88a \
    --member="serviceAccount:github-actions-deploy@melo-2b88a.iam.gserviceaccount.com" \
    --role="roles/run.admin"

# Generate key
gcloud iam service-accounts keys create service-account.json \
    --iam-account="github-actions-deploy@melo-2b88a.iam.gserviceaccount.com"
```

---

## Step 3: Add GitHub Secrets

### 3.1 Add Service Account to GitHub
1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**
4. Add the following secrets:

| Secret Name | Value |
|-------------|-------|
| `FIREBASE_SERVICE_ACCOUNT` | Entire contents of the JSON service account key file |

### 3.2 (Optional) Additional Secrets
If you add more secrets later (e.g., API keys):
```
bash
# Add to GitHub Secrets
firebaseProjectId: melo-2b88a
```

---

## Step 4: Configure Firebase CLI

### 4.1 Login to Firebase
```
bash
firebase login
```

### 4.2 Select Project
```
bash
firebase use melo-2b88a
```

### 4.3 Initialize Functions (if not already done)
```bash
firebase init functions
# Select:
# - Language: JavaScript or TypeScript
# - ESLint: Yes
# - Install dependencies: Yes
```

---

## Step 5: Update Local Code

### 5.1 Copy the Provided Files
Ensure these files are in your project:
- `.github/workflows/deploy.yml` ✓ (already created)
- `firebase.json` ✓ (already updated)
- `functions/` directory ✓ (already created)

### 5.2 Test Locally
```
bash
# Run Firebase emulators
firebase emulators:start

# Test Hosting locally
# Open: http://localhost:5000

# Test Functions locally
# Open: http://localhost:5001/melo-2b88a/us-central1/api/health
```

---

## Step 6: Push to GitHub

### 6.1 Commit and Push
```
bash
git add .
git commit -m "Add Firebase CI/CD workflow"
git push origin main
```

### 6.2 Check GitHub Actions
1. Go to your GitHub repository
2. Navigate to **Actions** tab
3. Watch the workflow run

---

## Step 7: Test Preview Deployments

### 7.1 Create a Test PR
```
bash
# Create a new branch
git checkout -b test-preview

# Make a small change
echo "test" >> test.txt

# Commit and push
git add .
git commit -m "Test preview deployment"
git push origin test-preview

# Create PR via GitHub CLI or web interface
gh pr create --base main --head test-preview --title "Test Preview"
```

### 7.2 Verify Preview URL
After ~2 minutes, the workflow will:
1. Deploy to a preview channel (`pr-<number>`)
2. Comment on the PR with the preview URL

---

## Step 8: Production Deployment

### 8.1 Merge to Main
When you merge to `main`, the workflow will:
1. Validate the project
2. Deploy to Firebase Hosting live channel
3. Deploy Cloud Functions (if enabled)

### 8.2 Verify Live URL
- Production: `https://melo-2b88a.web.app`
- Functions: `https://us-central1-melo-2b88a.cloudfunctions.net/api`

---

## Troubleshooting

### Common Issues

#### 1. "Billing not configured"
```
bash
# Enable billing in Google Cloud Console
# Project → Billing → Link billing account
```

#### 2. "PERMISSION_DENIED"
- Verify service account has correct roles
- Check secret name matches (`FIREBASE_SERVICE_ACCOUNT`)

#### 3. "Function deployment fails"
```
bash
# Check function logs
firebase functions:log

# Or via gcloud
gcloud functions list
gcloud functions logs read --region=us-central1
```

#### 4. "Hosting deployment fails"
- Check that `firebase.json` is valid
- Ensure public directory exists

---

## Security Best Practices

### 1. Use Environment Variables for Secrets
```
javascript
// In Cloud Functions
const myApiKey = functions.config().api.key;
```

Set via:
```
bash
firebase functions:config:set api.key="your-key"
```

### 2. Configure CORS Properly
```
javascript
// In production, restrict origins
const corsOptions = {
  origin: ['https://melo-2b88a.web.app'],
  // ...
};
```

### 3. Enable Firebase App Check
```
bash
firebase appcheck:enforce
```

---

## Optional: Enable WebSocket Support

For the vent server with 100+ concurrent connections, consider:

### Option A: Firebase Realtime Database (Recommended)
```
bash
firebase init database
```
Use Realtime Database for real-time sync instead of WebSockets.

### Option B: Dedicated WebSocket Service
- **Pusher**: https://pusher.com
- **Ably**: https://ably.com
- **Socket.io**: With a separate hosting (Railway, Render, etc.)

### Option C: Upgrade to Cloud Run
Deploy directly to Cloud Run for full WebSocket support:
```
bash
gcloud run deploy vent-server \
    --source=. \
    --platform=managed \
    --region=us-central1 \
    --allow-unauthenticated
```

---

## Quick Reference

### Useful Commands
```
bash
# Deploy only hosting
firebase deploy --only hosting

# Deploy only functions
firebase deploy --only functions

# Deploy with specific channel
firebase deploy --only hosting --channel pr-123

# View logs
firebase functions:log

# Check deployment status
firebase hosting:channel:list
```

### Environment Variables in GitHub Actions
| Variable | Description |
|----------|-------------|
| `FIREBASE_SERVICE_ACCOUNT` | JSON key for Firebase service account |
| `GITHUB_TOKEN` | Automatically provided by GitHub |

---

## Support

- Firebase Docs: https://firebase.google.com/docs/hosting
- GitHub Actions: https://docs.github.com/en/actions
- Firebase CLI Reference: https://firebase.google.com/docs/cli
