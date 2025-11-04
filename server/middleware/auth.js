const admin = require('firebase-admin');
const User = require('../models/User');

// Initialize Firebase Admin SDK
let firebaseInitialized = false;

const initializeFirebase = () => {
  if (admin.apps.length > 0) {
    firebaseInitialized = true;
    return true;
  }

  try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;

    // Firebase configuration loaded successfully

    // Validate required fields
    if (!projectId || !privateKey || !clientEmail) {
      console.warn('⚠️  Firebase Admin SDK not configured. Authentication will be disabled.');
      console.log('Missing environment variables:');
      if (!projectId) console.log('  - FIREBASE_PROJECT_ID');
      if (!privateKey) console.log('  - FIREBASE_PRIVATE_KEY');
      if (!clientEmail) console.log('  - FIREBASE_CLIENT_EMAIL');
      return false;
    }

    const serviceAccount = {
      projectId,
      privateKey,
      clientEmail,
    };

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    
    console.log('✅ Firebase Admin SDK initialized successfully');
    firebaseInitialized = true;
    return true;
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin SDK:', error.message);
    return false;
  }
};

// Try to initialize Firebase
initializeFirebase();

// Middleware to verify Firebase token and get user
const authenticateUser = async (req, res, next) => {
  try {
    // Firebase is initialized and working properly

    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    
    // Verify Firebase token
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    // Find or create user in our database
    let user = await User.findOne({ firebaseUid: decodedToken.uid });
    
    if (!user) {
      // Create new user if doesn't exist
      user = new User({
        firebaseUid: decodedToken.uid,
        email: decodedToken.email,
        displayName: decodedToken.name || decodedToken.email.split('@')[0],
        photoURL: decodedToken.picture || '',
        lastLoginAt: new Date()
      });
      await user.save();
    } else {
      // Update last login
      user.lastLoginAt = new Date();
      await user.save();
    }

    // Attach user to request
    req.user = user;
    req.firebaseUser = decodedToken;
    
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(401).json({ error: 'Invalid token', details: error.message });
  }
};

// Optional authentication (for public endpoints that can benefit from user context)
const optionalAuth = async (req, res, next) => {
  try {
    if (!firebaseInitialized) {
      return next();
    }

    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decodedToken = await admin.auth().verifyIdToken(token);
      
      const user = await User.findOne({ firebaseUid: decodedToken.uid });
      if (user) {
        req.user = user;
        req.firebaseUser = decodedToken;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

module.exports = {
  authenticateUser,
  optionalAuth
};