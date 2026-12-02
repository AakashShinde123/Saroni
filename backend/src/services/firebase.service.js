/**
 * Firebase Admin SDK Service
 * Welnaceuticals - Multi-Provider Authentication Verification
 *
 * Verifies Firebase ID tokens from:
 * - Phone (SMS OTP)
 * - Google Sign-In
 * - Apple Sign-In
 * - Email/Password
 */

const admin = require('firebase-admin');
const fs = require('fs');

// Initialize Firebase Admin SDK
// Note: In production, use FIREBASE_SERVICE_ACCOUNT env var with JSON string
let firebaseInitialized = false;
let initError = null;

const initializeFirebaseAdmin = () => {
  if (admin.apps.length === 0) {
    try {
      const credsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
      if (credsPath && !fs.existsSync(credsPath)) {
        console.warn(`WARNING: GOOGLE_APPLICATION_CREDENTIALS file not found at "${credsPath}". Falling back to projectId-only verification.`);
        delete process.env.GOOGLE_APPLICATION_CREDENTIALS;
      }

      // Check if we have service account credentials
      if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        // Parse service account from environment variable (JSON string)
        const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
          projectId: serviceAccount.project_id || 'saroni-3cebf',
        });
        firebaseInitialized = true;
        console.log('Firebase Admin initialized with service account');
      } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        // Use file-based credentials
        admin.initializeApp({
          projectId: process.env.FIREBASE_PROJECT_ID || 'saroni-3cebf',
        });
        firebaseInitialized = true;
        console.log('Firebase Admin initialized with application credentials');
      } else {
        // Initialize with projectId only (sufficient for verifyIdToken via Google public keys)
        const projectId = process.env.FIREBASE_PROJECT_ID || 'saroni-3cebf';
        admin.initializeApp({ projectId });
        firebaseInitialized = true;
        console.log(`Firebase Admin initialized with projectId (${projectId}) for ID token verification`);
      }
    } catch (error) {
      initError = error;
      console.error('Firebase Admin initialization failed:', error.message);
    }
  }
  return admin;
};

// Initialize on module load
initializeFirebaseAdmin();

/**
 * Verify Firebase ID token
 * @param {string} idToken - Firebase ID token from client
 * @returns {Promise<Object>} Decoded token with user info
 */
const verifyIdToken = async (idToken) => {
  try {
    // Check if initialization failed
    if (initError) {
      console.error('Firebase not initialized properly:', initError.message);
      return {
        valid: false,
        error: 'Firebase service not configured. Please contact support.',
      };
    }

    // Check if we have credentials
    if (!firebaseInitialized && !process.env.FIREBASE_SERVICE_ACCOUNT) {
      console.error('Firebase service account not configured');
      return {
        valid: false,
        error: 'Firebase authentication not configured. Please set FIREBASE_SERVICE_ACCOUNT.',
      };
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    return {
      valid: true,
      uid: decodedToken.uid,
      email: decodedToken.email,
      emailVerified: decodedToken.email_verified,
      phone: decodedToken.phone_number,
      name: decodedToken.name,
      picture: decodedToken.picture,
      provider: getProvider(decodedToken),
      raw: decodedToken,
    };
  } catch (error) {
    console.error('Firebase token verification failed:', error.message);
    console.error('Error code:', error.code);

    // Provide helpful error messages
    if (error.code === 'auth/argument-error') {
      return { valid: false, error: 'Invalid token format' };
    }
    if (error.code === 'auth/id-token-expired') {
      return { valid: false, error: 'Token expired. Please sign in again.' };
    }
    if (error.message?.includes('PERMISSION_DENIED') || error.message?.includes('credential')) {
      return { valid: false, error: 'Firebase service account not configured properly' };
    }

    return {
      valid: false,
      error: error.message,
    };
  }
};

/**
 * Get the authentication provider from decoded token
 * @param {Object} decodedToken - Decoded Firebase ID token
 * @returns {string} Provider name
 */
const getProvider = (decodedToken) => {
  const signInProvider = decodedToken.firebase?.sign_in_provider;

  if (signInProvider === 'phone') return 'phone';
  if (signInProvider === 'google.com') return 'google';
  if (signInProvider === 'apple.com') return 'apple';
  if (signInProvider === 'password') return 'email';

  return signInProvider || 'unknown';
};

/**
 * Extract user display name from token
 * @param {Object} decodedToken - Result from verifyIdToken
 * @returns {Object} firstName and lastName
 */
const extractName = (decodedToken) => {
  if (!decodedToken.name) {
    return { firstName: null, lastName: null };
  }

  const nameParts = decodedToken.name.trim().split(' ');
  return {
    firstName: nameParts[0] || null,
    lastName: nameParts.slice(1).join(' ') || null,
  };
};

/**
 * Get Firebase user by UID
 * @param {string} uid - Firebase user UID
 * @returns {Promise<Object>} Firebase user record
 */
const getUserByUid = async (uid) => {
  try {
    const userRecord = await admin.auth().getUser(uid);
    return userRecord;
  } catch (error) {
    console.error('Failed to get Firebase user:', error.message);
    return null;
  }
};

/**
 * Get Firebase user by email
 * @param {string} email - User email
 * @returns {Promise<Object>} Firebase user record
 */
const getUserByEmail = async (email) => {
  try {
    const userRecord = await admin.auth().getUserByEmail(email);
    return userRecord;
  } catch (error) {
    if (error.code === 'auth/user-not-found') {
      return null;
    }
    throw error;
  }
};

/**
 * Get Firebase user by phone
 * @param {string} phone - User phone number
 * @returns {Promise<Object>} Firebase user record
 */
const getUserByPhone = async (phone) => {
  try {
    const userRecord = await admin.auth().getUserByPhoneNumber(phone);
    return userRecord;
  } catch (error) {
    if (error.code === 'auth/user-not-found') {
      return null;
    }
    throw error;
  }
};

module.exports = {
  admin,
  verifyIdToken,
  getProvider,
  extractName,
  getUserByUid,
  getUserByEmail,
  getUserByPhone,
};
