# Melo App - Firebase CI/CD Setup

## Overview

This document describes the modernized GitHub Actions workflow and Firebase setup for the Melo app.

---

## Project Structure

```
melo-app/
├── .github/
│   └── workflows/
│       └── deploy.yml          # CI/CD workflow (improved)
├── functions/
│   ├── index.js                # Cloud Functions v2 (converted from server.js)
│   ├── package.json            # Functions dependencies
│   ├── .eslintrc.json          # ESLint config for functions
│   └── .gitignore              # Functions-specific ignores
├── firebase.json               # Firebase configuration (updated)
├── .firebaserc                 # Firebase project config
├── server.js                   # Original Node.js server (for local dev)
├── index.html                  # PWA frontend
├── manifest.json               # PWA manifest
├── service-worker.js           # PWA service worker
├── SETUP_CHECKLIST.md          # Step-by-step setup guide
└── ... (other frontend files)
```

---

## Key Improvements Over Original Blueprint

### 1. **Matrix Strategy for Deploys**
- **Before**: Single job for all deployments
- **After**: Separate jobs for PR previews vs. production
- **Benefit**: Clearer logic, better error handling, preview URLs for every PR

### 2. **npm Dependency Caching**
- **Before**: No caching
- **After**: Uses `actions/setup-node` with `cache: 'npm'`
- **Benefit**: Faster builds (saves ~30-60 seconds per run)

### 3. **Proper Preview Channels**
- **Before**: Only live channel supported
- **After**: Branch-based preview channels (`pr-<number>`)
- **Benefit**: Each PR gets a unique preview URL for testing

### 4. **GitHub PR Comments**
- **Before**: No feedback on PRs
- **After**: Automatically comments on PRs with preview URL
- **Benefit**: Easier to test and review changes

### 5. **Cloud Functions v2**
- **Before**: Implicit function generation
- **After**: Explicit `functions/` directory with v2 format
- **Benefit**: Better cold starts, longer timeouts, more memory

### 6. **Environment Variable Security**
- **Before**: Inline environment variables
- **After**: Centralized `env` block with clear naming
- **Benefit**: Easier to maintain and audit

### 7. **Validation Step**
- **Before**: No pre-deployment checks
- **After**: Validate `firebase.json` and `.firebaserc` exist
- **Benefit**: Fail fast before wasting deployment time

### 8. **Error Handling**
- **Before**: No error handling
- **After**: `continue-on-error` for functions, success/failure messages
- **Benefit**: Clearer status, optional notifications

---

## Converting server.js to Cloud Functions

### Original (server.js)
```
javascript
const WebSocket = require('ws');
const http = require('http');
const server = http.createServer(handleHttpRequest);
const wss = new WebSocket.Server({ server });

// Routes defined inline
if (req.method === 'POST' && req.url === '/api/admin/validate') { ... }

server.listen(PORT, () => { ... });
```

### Converted (functions/index.js)
```
javascript
const functions = require('firebase-functions');
const express = require('express');
const app = express();

app.use(express.json());

// Routes as Express handlers
app.post('/api/admin/validate', (req, res) => { ... });

// Export as Cloud Functions v2
exports.api = functions.https.onRequest(app);
```

### Key Changes:
1. **Express framework** for HTTP routing
2. **CORS middleware** for cross-origin requests
3. **Firebase Admin SDK** for auth/database operations
4. **Exports** for each function endpoint

---

## WebSocket Limitation Note

Cloud Functions have limited WebSocket support. For 100+ concurrent connections:

### Recommended: Firebase Realtime Database
```
javascript
// Instead of WebSockets, use Firebase RTDB
const { getDatabase } = require('firebase-admin/database');
const db = getDatabase();

exports.vent = functions.database.ref('/vents/{ventId}').onCreate((snapshot, context) => {
  // Real-time sync handled automatically
});
```

### Alternative: Dedicated WebSocket Service
- **Pusher** (free tier available)
- **Ably** (generous free tier)
- **Socket.io** on Cloud Run/Render/Railway

---

## GitHub Secrets Required

### FIREBASE_SERVICE_ACCOUNT
1. Go to Firebase Console → Project Settings → Service Accounts
2. Click "Generate new private key"
3. Copy the JSON content
4. Add as GitHub secret: `FIREBASE_SERVICE_ACCOUNT`

**Required Roles:**
- Firebase Admin
- Cloud Functions Admin
- Cloud Run Admin (for v2 functions)

---

## Quick Commands

### Local Development
```
bash
# Install dependencies
npm install

# Install functions dependencies
cd functions && npm install && cd ..

# Run emulators
firebase emulators:start
```

### Deployment
```
bash
# Deploy to production (via GitHub Actions push to main)
firebase deploy --only hosting --project melo-2b88a

# Deploy functions only
firebase deploy --only functions --project melo-2b88a

# Deploy to preview channel
firebase deploy --only hosting --channel pr-123 --project melo-2b88a
```

---

## Environment Variables

### For Cloud Functions (Optional)
```
bash
firebase functions:config:set \
  admin.password.hash="$2b$10$..." \
  analytics.id="UA-XXXXX"
```

### Access in Code
```
javascript
const adminPassword = functions.config().admin.password.hash;
```

---

## Troubleshooting

### Build Fails with "Firebase not found"
```
bash
npm install -g firebase-tools
firebase login
```

### Functions Deployment Fails
```
bash
# Check logs
firebase functions:log

# Redeploy
firebase deploy --only functions --debug
```

### Hosting Cache Issues
```
bash
# Clear Firebase cache
firebase hosting:disable --project melo-2b88a
firebase hosting:enable --project melo-2b88a --public .
```

---

## Next Steps

1. ✅ Copy the workflow file to `.github/workflows/deploy.yml`
2. ✅ Update `firebase.json` with new configuration
3. ✅ Create `functions/` directory
4. 🔲 Create Firebase service account and add to GitHub secrets
5. 🔲 Test preview deployment with a PR
6. 🔲 Monitor GitHub Actions for deployment status

---

## Support

- [Firebase Hosting Docs](https://firebase.google.com/docs/hosting)
- [Cloud Functions v2 Docs](https://firebase.google.com/docs/functions/beta-v2-diff)
- [GitHub Actions Docs](https://docs.github.com/en/actions)
