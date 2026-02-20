# Firebase CI/CD Setup - Technical Documentation

This document provides technical details about the Firebase CI/CD implementation.

---

## Project Structure

```
F001/
├── .github/
│   └── workflows/
│       └── deploy.yml          # GitHub Actions workflow
├── .firebaserc                  # Firebase project config
├── firebase.json                # Firebase hosting & functions config
├── functions/                   # Cloud Functions (Node.js)
│   ├── index.js                 # Main functions entry point
│   ├── package.json             # Functions dependencies
│   ├── .eslintrc.json           # ESLint config
│   └── .gitignore               # Git ignore for functions
├── index.html                   # Main PWA frontend
├── server.js                    # Original WebSocket server (keep for local dev)
├── package.json                 # Root dependencies
└── [other frontend files]
```

---

## GitHub Actions Workflow

### Trigger Conditions
- **Push to main**: Deploys to production (live channel)
- **Pull Request to main**: Deploys to preview channel

### Jobs

1. **validate**: Validates project configuration
2. **deploy-preview**: Deploys PR previews with unique URLs
3. **deploy-production**: Deploys to live channel

### Key Features

- **npm caching**: Speeds up builds
- **Branch-based channels**: Each PR gets `pr-{number}` channel
- **Auto-PR comments**: Posts preview URL to PR
- **Error handling**: Continues on function deploy errors

---

## Firebase Configuration

### Hosting (`firebase.json`)

```
json
{
  "hosting": {
    "public": ".",
    "rewrites": [
      { "source": "/api/**", "function": "api" }
    ]
  }
}
```

### Functions

- Uses Cloud Functions v2 (2nd generation)
- Node.js 20 runtime
- Automatic scaling

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `FIREBASE_SERVICE_ACCOUNT` | JSON credentials for deployment |
| `FIREBASE_PROJECT_ID` | melo-2b88a |
| `NODE_VERSION` | 20 |

---

## API Endpoints

All endpoints are prefixed with `/api/`

### Analytics Endpoint
```
POST /api/analytics
{
  "event": "page_view",
  "data": { ... },
  "userId": "user123"
}
```

### Admin Authentication
```
POST /api/admin/validate
POST /api/admin/change-password
```

### Password Reset
```
POST /api/password-reset
{
  "email": "user@example.com"
}
```

### Health Check
```
GET /health
```

---

## WebSocket Considerations

### Challenge
Cloud Functions have limited WebSocket support. For 100+ concurrent connections, consider:

1. **Firebase Realtime Database**: Built-in real-time sync
2. **Firestore**: Real-time listeners
3. **Third-party services**: Pusher, Ably, Socket.io

### Current Implementation
The `functions/index.js` includes placeholder WebSocket handlers. For production WebSocket support, it's recommended to:
- Use Firebase Realtime Database for venting feature
- Or deploy a dedicated WebSocket server (e.g., on Cloud Run)

---

## Security Best Practices

1. **Service Account**: Use least-privilege service account
2. **Secrets**: Never commit secrets to git
3. **CORS**: Configure properly for production
4. **Environment Variables**: Use Firebase config for sensitive data

---

## Deployment Commands

### Manual Deployment
```
bash
# Install dependencies
npm install
cd functions && npm install && cd ..

# Deploy everything
firebase deploy

# Deploy only hosting
firebase deploy --only hosting

# Deploy only functions
firebase deploy --only functions
```

### Local Development
```
bash
# Start emulators
firebase emulators:start

# Test functions locally
cd functions && npm run serve
```

---

## Troubleshooting

### Check GitHub Actions Logs
1. Go to repository → Actions
2. Select the workflow run
3. Check job logs

### Check Firebase Logs
```
bash
firebase functions:log
```

### Verify Service Account
```
bash
# Test locally
export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account.json"
firebase deploy --only hosting
```

---

## Future Improvements

- Add ESLint for code quality
- Add unit tests
- Add integration tests
- Set up Firebase Performance Monitoring
- Configure Firebase Analytics
- Add environment-specific configs (staging, production)
