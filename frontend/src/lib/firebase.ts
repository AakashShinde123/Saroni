/**
 * Firebase Configuration & Services
 * Saroni - Multi-Provider Authentication
 *
 * Providers: Phone (SMS), Google, Apple, Email/Password
 * Note: This module is client-side only
 */

'use client';

import type { FirebaseApp } from 'firebase/app';
import type {
  Auth,
  User,
  UserCredential,
  ConfirmationResult,
  RecaptchaVerifier as RecaptchaVerifierType,
} from 'firebase/auth';

// Firebase configuration — values injected via env vars at build time
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyAXcq8e_jY9k0MuuK_WoAYCEPOlK8AvZUE",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "saroni-3cebf.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "saroni-3cebf",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "saroni-3cebf.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "623711780715",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:623711780715:web:4b516c7530e5102d6d962e",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-ZJ42DDWL3T",
};

// Lazy-loaded Firebase instances
let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let recaptchaVerifier: RecaptchaVerifierType | null = null;
let confirmationResult: ConfirmationResult | null = null;

// Check if we're on the client side
const isClient = typeof window !== 'undefined';

/**
 * Initialize Firebase (lazy loading)
 */
const getFirebaseApp = async (): Promise<FirebaseApp> => {
  if (!isClient) {
    throw new Error('Firebase can only be used on the client side');
  }

  if (!app) {
    const { initializeApp, getApps } = await import('firebase/app');
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  }
  return app;
};

/**
 * Get Firebase Auth instance (lazy loading)
 */
const getAuth = async (): Promise<Auth> => {
  if (!isClient) {
    throw new Error('Firebase Auth can only be used on the client side');
  }

  if (!auth) {
    await getFirebaseApp();
    const { getAuth: firebaseGetAuth } = await import('firebase/auth');
    auth = firebaseGetAuth(app!);
  }
  return auth;
};

// ============================================================================
// PHONE AUTHENTICATION (SMS)
// ============================================================================

/**
 * Initialize RecaptchaVerifier for phone authentication
 */
export const initRecaptcha = async (containerId: string): Promise<RecaptchaVerifierType> => {
  const authInstance = await getAuth();
  const { RecaptchaVerifier } = await import('firebase/auth');

  if (recaptchaVerifier) {
    recaptchaVerifier.clear();
  }

  recaptchaVerifier = new RecaptchaVerifier(authInstance, containerId, {
    size: 'invisible',
    callback: () => {
      // reCAPTCHA solved
    },
    'expired-callback': () => {
      recaptchaVerifier?.clear();
      recaptchaVerifier = null;
    }
  });

  return recaptchaVerifier;
};

/**
 * Clear RecaptchaVerifier
 */
export const clearRecaptcha = () => {
  if (recaptchaVerifier) {
    recaptchaVerifier.clear();
    recaptchaVerifier = null;
  }
};

/**
 * Send OTP to phone number
 */
export const sendPhoneOTP = async (phoneNumber: string, containerId: string = 'recaptcha-container'): Promise<void> => {
  const authInstance = await getAuth();
  const { signInWithPhoneNumber } = await import('firebase/auth');

  const verifier = await initRecaptcha(containerId);
  await verifier.render();
  confirmationResult = await signInWithPhoneNumber(authInstance, phoneNumber, verifier);
};

/**
 * Verify phone OTP
 */
export const verifyPhoneOTP = async (otp: string): Promise<UserCredential> => {
  if (!confirmationResult) {
    throw new Error('No OTP request pending. Please request OTP first.');
  }
  const credential = await confirmationResult.confirm(otp);
  confirmationResult = null;
  return credential;
};

// ============================================================================
// GOOGLE AUTHENTICATION
// ============================================================================

/**
 * Sign in with Google
 */
export const signInWithGoogle = async (): Promise<UserCredential> => {
  const authInstance = await getAuth();
  const { signInWithPopup, GoogleAuthProvider } = await import('firebase/auth');

  const provider = new GoogleAuthProvider();
  provider.addScope('email');
  provider.addScope('profile');

  return signInWithPopup(authInstance, provider);
};

// ============================================================================
// APPLE AUTHENTICATION
// ============================================================================

/**
 * Sign in with Apple
 */
export const signInWithApple = async (): Promise<UserCredential> => {
  const authInstance = await getAuth();
  const { signInWithPopup, OAuthProvider } = await import('firebase/auth');

  const provider = new OAuthProvider('apple.com');
  provider.addScope('email');
  provider.addScope('name');

  return signInWithPopup(authInstance, provider);
};

// ============================================================================
// EMAIL AUTHENTICATION
// ============================================================================

/**
 * Sign up with email and password
 */
export const signUpWithEmail = async (email: string, password: string): Promise<UserCredential> => {
  const authInstance = await getAuth();
  const { createUserWithEmailAndPassword, sendEmailVerification } = await import('firebase/auth');

  const credential = await createUserWithEmailAndPassword(authInstance, email, password);
  if (credential.user) {
    await sendEmailVerification(credential.user);
  }
  return credential;
};

/**
 * Sign in with email and password
 */
export const signInWithEmail = async (email: string, password: string): Promise<UserCredential> => {
  const authInstance = await getAuth();
  const { signInWithEmailAndPassword } = await import('firebase/auth');

  return signInWithEmailAndPassword(authInstance, email, password);
};

/**
 * Send password reset email
 */
export const resetPassword = async (email: string): Promise<void> => {
  const authInstance = await getAuth();
  const { sendPasswordResetEmail } = await import('firebase/auth');

  return sendPasswordResetEmail(authInstance, email);
};

/**
 * Resend email verification
 */
export const resendEmailVerification = async (): Promise<void> => {
  const authInstance = await getAuth();
  const { sendEmailVerification } = await import('firebase/auth');

  const user = authInstance.currentUser;
  if (user) {
    await sendEmailVerification(user);
  } else {
    throw new Error('No user logged in');
  }
};

// ============================================================================
// COMMON UTILITIES
// ============================================================================

/**
 * Get current Firebase user
 */
export const getCurrentUser = async (): Promise<User | null> => {
  if (!isClient) return null;
  const authInstance = await getAuth();
  return authInstance.currentUser;
};

/**
 * Get Firebase ID token for backend verification
 */
export const getIdToken = async (forceRefresh: boolean = false): Promise<string | null> => {
  if (!isClient) return null;
  const authInstance = await getAuth();
  const user = authInstance.currentUser;
  if (!user) return null;
  return user.getIdToken(forceRefresh);
};

/**
 * Sign out from Firebase
 */
export const signOut = async (): Promise<void> => {
  if (!isClient) return;
  const authInstance = await getAuth();
  const { signOut: firebaseSignOut } = await import('firebase/auth');
  await firebaseSignOut(authInstance);
};

/**
 * Subscribe to auth state changes
 */
export const onAuthStateChange = async (callback: (user: User | null) => void): Promise<() => void> => {
  if (!isClient) return () => {};
  const authInstance = await getAuth();
  return authInstance.onAuthStateChanged(callback);
};
