# Firebase CI/CD Setup Checklist

Follow these numbered steps to set up the Firebase CI/CD pipeline:

## Prerequisites
- [ ] Firebase project created (melo-2b88a)
- [ ] GitHub repository set up
- [ ] GitHub CLI installed and authenticated

---

## Step 1: Configure Firebase Project
1. Install Firebase CLI globally:
   
```
bash
   npm install -g firebase-tools
   
```

2. Login to Firebase:
   
```
bash
   firebase login
   
```

3. Initialize Firebase in your project (if not already done):
   
```
bash
   firebase init
   
```
   - Select "Hosting" and "Functions"
   - Use existing project: melo-2b88a
   - Set up default project

---

## Step 2: Create Firebase Service Account
1. Go to [Firebase Console](https://console.firebase.google.com/project/melo-2b88a/settings/serviceaccounts)

2. Click "Generate new private key"

3. Copy the JSON content

4. Go to your GitHub repository Settings → Secrets → Actions

5. Create a new secret named `FIREBASE_SERVICE_ACCOUNT`

6. Paste the entire JSON content as the secret value

---

## Step 3: Configure GitHub Secrets
In your repository Settings → Secrets → Actions, add:

| Secret Name | Value |
|-------------|-------|
| `FIREBASE_SERVICE_ACCOUNT` | Full JSON from Step 2 |

---

## Step 4: Enable GitHub Actions
1. Go to your repository on GitHub

2. Navigate to "Actions" tab

3. Click "Enable GitHub Actions" (if prompted)

---

## Step 5: Verify Workflow File
Ensure `.github/workflows/deploy.yml` exists with correct content.

---

## Step 6: Test the Pipeline

### Test Preview Deployment:
1. Create a new branch:
   
```
bash
   git checkout -b test-preview
   
```

2. Make a small change and push:
   
```
bash
   git add .
   git commit -m "test: preview deployment"
   git push origin test-preview
   
```

3. Create a Pull Request to main branch

4. Check the Actions tab for deployment status

5. Once deployed, you'll see a preview URL in the PR comments

### Test Production Deployment:
1. Merge the PR to main branch

2. Check the Actions tab for production deployment

3. Verify live site at: https://melo-2b88a.web.app

---

## Step 7: Optional - Configure WebSockets
For WebSocket support (vent server), consider:
- Firebase Realtime Database for real-time sync
- Or a dedicated service like Pusher/Ably

---

## Troubleshooting

### Common Issues:
1. **Deployment fails**: Check FIREBASE_SERVICE_ACCOUNT secret is valid
2. **Preview not working**: Ensure PR triggers the workflow
3. **Functions not deploying**: Check functions/ directory exists

### Check Logs:
```
bash
firebase functions:log
```

---

## Quick Commands Reference
```
bash
# Deploy locally
firebase serve

# Deploy to production
firebase deploy

# Deploy only hosting
firebase deploy --only hosting

# Deploy only functions
firebase deploy --only functions

# View logs
firebase functions:log
