/**
 * Cloud Functions v2 for Melo App
 * 
 * This file converts the Express-like server.js to Firebase Cloud Functions format.
 * Note: WebSockets on Cloud Functions have limitations - for 100s of concurrent
 * connections, consider using Firebase Realtime Database or Firestore for 
 * real-time communication, or a dedicated WebSocket service like Pusher/Ably.
 * 
 * Cloud Functions v2 uses Google Cloud Run under the hood and has:
 * - Better cold starts (min instances available)
 * - Longer function execution time (up to 60 minutes with 2nd gen)
 * - More memory (up to 32GB)
 * - Better concurrency
 */

const functions = require('firebase-functions');
const admin = require('firebase-admin');
const express = require('express');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
const crypto = require('crypto');

// Initialize Firebase Admin
admin.initializeApp();

// Configuration
const MAX_MEMBERS = 10;
const MAX_HISTORY = 50;

// In-memory storage (note: this resets on function cold starts)
// For production persistence, use Firestore or Realtime Database
let connectedClients = new Set();
let messageHistory = [];

// CORS configuration
const corsOptions = {
  origin: true, // Allow all origins for now (adjust for production)
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

// Create Express app for HTTP endpoints
const app = express();
app.use(cors(corsOptions));
app.use(express.json());

// ============================================================================
// ANALYTICS ENDPOINT (Bonus #1)
// ============================================================================
app.post('/api/analytics', (req, res) => {
  const { event, data, userId } = req.body;
  
  // Log analytics event (in production, store in Firestore)
  console.log(`[Analytics] Event: ${event}`, { userId, data, timestamp: new Date().toISOString() });
  
  // Example: Store in Firestore
  // admin.firestore().collection('analytics').add({
  //   event,
  //   data,
  //   userId,
  //   timestamp: admin.firestore.FieldValue.serverTimestamp()
  // });
  
  res.json({ success: true, message: 'Analytics event recorded' });
});

// ============================================================================
// ADMIN AUTHENTICATION ENDPOINTS
// ============================================================================
app.post('/api/admin/validate', (req, res) => {
  const { password } = req.body;
  
  if (!password) {
    return res.status(400).json({ success: false, message: 'Password required' });
  }
  
  // In production, use secure password hashing and store in environment variables
  if (password === 'Watchdog_010') {
    const token = crypto.randomBytes(32).toString('hex');
    return res.json({
      success: true,
      message: 'Admin authenticated',
      token: token
    });
  } else {
    return res.status(401).json({ success: false, message: 'Invalid password' });
  }
});

app.post('/api/admin/change-password', (req, res) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  
  const { newPassword } = req.body;
  
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }
  
  console.log('[ADMIN] Password change request received (simulated)');
  return res.json({ success: true, message: 'Password updated successfully' });
});

// ============================================================================
// PASSWORD RESET HANDLER (Bonus #2)
// ============================================================================
app.post('/api/password-reset', async (req, res) => {
  const { email } = req.body;
  
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email required' });
  }
  
  try {
    // Generate password reset link using Firebase Admin
    // Note: This requires Firebase Auth to be set up
    // const resetLink = await admin.auth().generatePasswordResetLink(email);
    
    console.log(`[Password Reset] Request for: ${email}`);
    
    // In production, send email via Firebase Extensions or custom email service
    return res.json({ 
      success: true, 
      message: 'Password reset email sent (if user exists)' 
    });
  } catch (error) {
    console.error('[Password Reset] Error:', error);
    return res.status(500).json({ success: false, message: 'Failed to process request' });
  }
});

// ============================================================================
// HEALTH CHECK
// ============================================================================
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    connectedClients: connectedClients.size
  });
});

// ============================================================================
// EXPORT THE API FUNCTION (Cloud Functions v2)
// ============================================================================
exports.api = functions.https.onRequest(app);

// ============================================================================
// WEBSOCKET HANDLER (Cloud Functions v2)
// ============================================================================
// Note: Cloud Functions v2 with Google Cloud Run supports WebSockets!
// However, for 100s of concurrent connections, consider:
// 1. Using Firebase Realtime Database for real-time sync
// 2. Using a dedicated WebSocket service (Pusher, Ably, Socket.io)
// 3. Using Cloud Run with session affinity enabled
//
// For now, we'll implement a basic WebSocket handler using Cloud Run capabilities
exports.vent = functions.https.onRequest((req, res) => {
  // This is a simplified WebSocket approach
  // For full WebSocket support, consider upgrading to Cloud Run directly
  // or using a dedicated WebSocket hosting solution
  
  if (req.method === 'GET' && req.url.startsWith('/ws')) {
    // Upgrade to WebSocket (requires Cloud Run with WebSocket support)
    // This is a placeholder - actual implementation depends on hosting choice
    res.status(426).json({ 
      error: 'WebSocket upgrade required',
      message: 'For WebSocket support, consider using Firebase Realtime Database or a dedicated WebSocket service'
    });
    return;
  }
  
  // Default fallback
  res.status(404).json({ error: 'Not Found' });
});

// ============================================================================
// SCHEDULED FUNCTION EXAMPLE (Analytics Cleanup)
// ============================================================================
exports.analyticsCleanup = functions.pubsub
  .schedule('every 24 hours')
  .onRun((context) => {
    console.log('[Analytics Cleanup] Running daily cleanup');
    // Clean up old analytics data from Firestore
    // Implementation depends on your data retention policy
    return null;
  });
