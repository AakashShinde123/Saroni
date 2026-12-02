# FIREBASE AUTH AUDIT — Phase 8 (2026-12-02)

## Implementation status — NEEDS IMPROVEMENT (code implemented; config partial)

**Backend** (`backend/src/services/firebase.service.js`): firebase-admin v12; three init modes — `FIREBASE_SERVICE_ACCOUNT` JSON env, `GOOGLE_APPLICATION_CREDENTIALS` file, or projectId-only fallback hardcoded to `saroni-3cebf` (lines 35/42/48). ProjectId-only init is sufficient for `verifyIdToken` via Google public keys.

**Customer login flow** (`auth.routes.js:170-323`): POST `/api/v1/auth/firebase` verifies the ID token **server-side**, find-or-creates the user, links OAuthAccount, issues app JWT pair + httpOnly cookies. Correct multi-provider handling (phone/google/apple/email). Firebase auth alone never grants API access — every protected route re-verifies the app JWT via `authenticate` middleware. This satisfies the spec requirement that Firebase must not bypass backend authorization.

**OTP**: phone OTP via MSG91/WATI (separate from Firebase); bcrypt-hashed, 3 attempts, 3/hour send cap. Firebase phone path handled through ID tokens.

**Frontend** (`frontend/src/lib/firebase.ts`): web SDK config from NEXT_PUBLIC_* with one hardcoded fallback API key (bad practice; Firebase web keys are public but the fallback should be removed).

## Gaps / owner actions
1. **BLOCKED-ish CONFIG**: `FIREBASE_PROJECT_ID`/`FIREBASE_SERVICE_ACCOUNT` not in backend/.env → silent fallback to `saroni-3cebf`. Confirm this is the real project or set the env vars. If wrong, all Firebase logins fail.
2. Session tokens stored raw in `Session` table (hash recommended).
3. No account lockout on admin auth (customer OTP has attempt caps).
4. Remove hardcoded fallback API key in `firebase.ts:22`.

## Verified
- Email/password customer login verified live (31-assertion suite).
- Firebase token exchange endpoint exists and is signature-verified server-side; end-to-end Firebase OTP could not be exercised (no Firebase credentials/device in sandbox) — classified **implemented but not externally verified**.
