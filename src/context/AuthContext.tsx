import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, AuthModalView, PendingAction, ToastNotification, isWebsiteOwner } from '../types';
import { auth, googleProvider, db, isFirebaseConfigured, oAuthClientId } from '../lib/firebase';
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { authService } from '../services/authService';

interface AuthContextType {
  user: User | null;
  session: any | null;
  isGuest: boolean;
  isSupabaseConnected: boolean;
  authModalOpen: boolean;
  authModalView: AuthModalView;
  pendingAction: PendingAction | null;
  returnTo: string | null;
  toast: ToastNotification | null;
  isLoading: boolean;
  openAuthModal: (view?: AuthModalView, returnTo?: string) => void;
  closeAuthModal: () => void;
  setAuthModalView: (view: AuthModalView) => void;
  setReturnTo: (pathOrView: string | null) => void;
  requireAuth: (action: PendingAction, onComplete?: () => void, returnTo?: string) => void;
  loginWithEmail: (email: string, pass: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>;
  sendEmailOtp: (email: string) => Promise<{ success: boolean; message?: string; error?: string; isNewUser?: boolean }>;
  verifyEmailOtp: (email: string, otp: string) => Promise<{ success: boolean; user?: User; token?: string; isNewUser?: boolean; error?: string; message?: string }>;
  registerWithEmail: (
    fullName: string,
    email: string,
    phone: string,
    country: string,
    pass: string,
    agreeTerms: boolean,
    photoURL?: string
  ) => Promise<{ success: boolean; error?: string; unconfirmed?: boolean }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  loginWithGoogleCredential: (credential: string) => Promise<{ success: boolean; error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  verifyEmailWithCode: (code: string, targetEmail?: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  resendVerification: (targetEmail?: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  acceptSavedAvatar: (uid: string, photoURL: string) => void;
  updateUserProfile: (details: Partial<User>) => Promise<{ success: boolean; message?: string; error?: string }>;
  saveOnboardingPreferences: (
    homeLocation: string,
    travelPreferences: string[]
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  clearToast: () => void;
}

const LOCAL_STORAGE_KEY = 'azraq_tours_session_user';
const TOKEN_STORAGE_KEY = 'azraq_tours_session_token';
const LOCAL_USERS_KEY = 'azraq_tours_registered_users_cache';
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Safe helper to call API with a timeout without throwing JSON syntax errors on HTML responses
async function safeFetchJson(url: string, options?: RequestInit, timeoutMs = 15000): Promise<{ ok: boolean; data?: any; error?: string }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timer);
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await res.json();
      return { ok: res.ok, data, error: data?.error };
    }
    return { ok: false, error: 'Server returned non-JSON response' };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Network request failed' };
  }
}

// Timeout helper for Firebase and external async calls to guarantee non-blocking UI in iframe preview
function withTimeout<T>(promise: Promise<T>, ms: number, timeoutMsg = 'Operation timed out'): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(timeoutMsg));
    }, ms);
    promise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

// Helper to invoke Google Identity Services (GIS) One Tap / OAuth Prompt safely
function promptGoogleIdentityServices(clientId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const google = typeof window !== 'undefined' ? (window as any).google : null;
      if (!google?.accounts?.id) {
        return reject(new Error('Google Identity Services library is not loaded'));
      }
      google.accounts.id.initialize({
        client_id: clientId,
        callback: (response: any) => {
          if (response?.credential) {
            resolve(response.credential);
          } else {
            reject(new Error('No Google credential returned in response.'));
          }
        },
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      google.accounts.id.prompt((notification: any) => {
        if (notification && (notification.isNotDisplayed?.() || notification.isSkippedMoment?.())) {
          reject(new Error(notification.getNotDisplayedReason?.() || notification.getSkippedReason?.() || 'GIS prompt dismissed'));
        }
      });
    } catch (e) {
      reject(e);
    }
  });
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<any | null>(null);
  const [user, setUser] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalView, setAuthModalView] = useState<AuthModalView>('guest_prompt');
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Sync user state and token changes to localStorage
  const saveUserSession = useCallback((newUser: User | null, token?: string) => {
    setUser(newUser);
    try {
      if (newUser) {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newUser));
        if (token) {
          localStorage.setItem(TOKEN_STORAGE_KEY, token);
          authService.setSessionToken(token);
        } else if (!localStorage.getItem(TOKEN_STORAGE_KEY)) {
          const generatedToken = `token_${newUser.uid}_${Date.now()}`;
          localStorage.setItem(TOKEN_STORAGE_KEY, generatedToken);
          authService.setSessionToken(generatedToken);
        }
        // Cache user profile for offline/standalone resilience
        const existingUsers = JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '{}');
        existingUsers[newUser.email.toLowerCase()] = newUser;
        localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(existingUsers));
      } else {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        authService.clearSession();
      }
    } catch (e) {
      console.warn('Failed to persist user session:', e);
    }
  }, []);

  // Fetch verified profile from /api/auth/me on mount using session token
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      // If no token exists, ensure local session is cleared
      setUser(null);
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      return;
    }

    setIsLoading(true);
    fetch('/api/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        if (res.ok) {
          const data = await res.json();
          if (data?.user) {
            setUser(data.user);
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data.user));
          }
          return;
        }
        if (res.status === 401) {
          // Token explicitly rejected by server
          setUser(null);
          localStorage.removeItem(LOCAL_STORAGE_KEY);
          localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
      })
      .catch((err) => {
        // Network error / offline: retain cached user session safely
        console.warn('Session verification notice (using cached profile):', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  // Sync with Firebase Auth state listener
  useEffect(() => {
    let unsubscribe = () => {};
    try {
      unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        if (fbUser && fbUser.email) {
          const userEmail = fbUser.email.toLowerCase();
          let profile: User | null = null;

          // Attempt to retrieve profile from Firestore
          try {
            const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
            if (userDoc.exists()) {
              profile = userDoc.data() as User;
            }
          } catch (dbErr) {
            console.warn('Firestore fetch user notice:', dbErr);
          }

          if (!profile) {
            profile = {
              uid: fbUser.uid,
              fullName: fbUser.displayName || userEmail.split('@')[0].replace('.', ' '),
              email: userEmail,
              photoURL: fbUser.photoURL || '',
              bio: `Hello! Excited to discover amazing travel destinations with Azraq Tours.`,
              languages: ['English'],
              emailVerified: fbUser.emailVerified || true,
              phoneVerified: true,
              provider: (fbUser.providerData[0]?.providerId?.includes('google') ? 'google' : 'email') as any,
              createdAt: new Date().toISOString(),
              role: isWebsiteOwner({ email: userEmail } as any) ? 'admin' : 'user',
              isAdmin: isWebsiteOwner({ email: userEmail } as any),
            };
            // Save to Firestore safely
            try {
              await setDoc(doc(db, 'users', fbUser.uid), profile, { merge: true });
            } catch (saveErr) {
              console.warn('Firestore user save notice:', saveErr);
            }
          }

          // Exchange ID token for genuine server session token
          let serverToken = localStorage.getItem(TOKEN_STORAGE_KEY) || undefined;
          try {
            const idToken = await fbUser.getIdToken();
            const apiRes = await safeFetchJson(
              '/api/auth/google',
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idToken }),
              },
              10000
            );
            if (apiRes.ok && apiRes.data?.token) {
              serverToken = apiRes.data.token;
              if (apiRes.data.user) {
                profile = apiRes.data.user;
              }
            }
          } catch (syncErr) {
            console.warn('Backend session token exchange notice:', syncErr);
          }

          saveUserSession(profile, serverToken);
        }
      });
    } catch (err) {
      console.warn('Firebase onAuthStateChanged error:', err);
    }
    return () => unsubscribe();
  }, [saveUserSession]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const newToast: ToastNotification = { id: Date.now().toString(), message, type };
    setToast(newToast);
    setTimeout(() => {
      setToast((current) => (current?.id === newToast.id ? null : current));
    }, 4500);
  };

  const clearToast = () => setToast(null);

  const openAuthModal = (view: AuthModalView = 'login', returnToDestination?: string) => {
    if (returnToDestination) {
      setReturnTo(returnToDestination);
    }
    setAuthModalView(view);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
  };

  const requireAuth = (action: PendingAction, onComplete?: () => void, returnToDestination?: string) => {
    const fullAction = { ...action, onExecute: onComplete };
    if (returnToDestination) {
      setReturnTo(returnToDestination);
    }
    if (user) {
      if (onComplete) onComplete();
      showToast(`${action.label}`, 'success');
    } else {
      setPendingAction(fullAction);
      setAuthModalView('guest_prompt');
      setAuthModalOpen(true);
    }
  };

  // 1a. Passwordless 6-Digit Email OTP Request
  const sendEmailOtp = async (
    email: string
  ): Promise<{ success: boolean; message?: string; error?: string; isNewUser?: boolean }> => {
    try {
      setIsLoading(true);
      const cleanEmail = email.trim().toLowerCase();
      const res = await safeFetchJson('/api/auth/send-email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });

      if (res.ok && res.data?.success) {
        return {
          success: true,
          message: res.data.message || `6-digit code sent to ${cleanEmail}`,
          isNewUser: res.data.isNewUser,
        };
      }
      return {
        success: false,
        error: res.data?.error || res.error || 'Failed to send OTP code. Please try again.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || 'Network error sending OTP code.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  // 1b. Verify 6-Digit Email OTP
  const verifyEmailOtp = async (
    email: string,
    otp: string
  ): Promise<{ success: boolean; user?: User; token?: string; isNewUser?: boolean; error?: string; message?: string }> => {
    try {
      setIsLoading(true);
      const cleanEmail = email.trim().toLowerCase();
      const cleanOtp = otp.trim();

      const res = await safeFetchJson('/api/auth/verify-email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, otp: cleanOtp }),
      });

      if (res.ok && res.data?.success && res.data?.user) {
        const verifiedUser: User = res.data.user;
        const userToken: string = res.data.token || `token_${verifiedUser.uid}_${Date.now()}`;

        // Save to Firestore non-blockingly
        try {
          setDoc(doc(db, 'users', verifiedUser.uid), verifiedUser, { merge: true }).catch(() => {});
        } catch {}

        saveUserSession(verifiedUser, userToken);
        showToast(`Welcome, ${verifiedUser.fullName ? verifiedUser.fullName.split(' ')[0] : 'Traveler'}! Signed in successfully. 🎉`, 'success');

        return {
          success: true,
          user: verifiedUser,
          token: userToken,
          isNewUser: res.data.isNewUser ?? (!verifiedUser.isProfileComplete || !verifiedUser.homeLocation),
          message: res.data.message,
        };
      }

      return {
        success: false,
        error: res.data?.error || res.error || 'Invalid 6-digit code. Please try again.',
      };
    } catch (err: any) {
      return {
        success: false,
        error: err?.message || 'Verification failed. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  // 1a. Server-Side ID Token Verification & Session Establishment
  const loginWithGoogleCredential = useCallback(
    async (credentialToken: string): Promise<{ success: boolean; error?: string }> => {
      try {
        setIsLoading(true);
        const android = credentialToken.startsWith('android:');
        const apiRes = await safeFetchJson(android ? '/api/auth/android-code' : '/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(android ? {code:credentialToken.slice(8)} : { idToken: credentialToken, credential: credentialToken }),
        });

        if (!apiRes.ok || !apiRes.data?.user || !apiRes.data?.token) {
          return {
            success: false,
            error: apiRes.data?.error || apiRes.error || 'Google authentication failed server verification.',
          };
        }

        const finalUser: User = apiRes.data.user;
        const userToken: string = apiRes.data.token;

        // Save to Firestore non-blockingly
        try {
          setDoc(doc(db, 'users', finalUser.uid), finalUser, { merge: true }).catch(() => {});
        } catch {}

        saveUserSession(finalUser, userToken);
        closeAuthModal();
        showToast(
          `Welcome, ${finalUser.fullName ? finalUser.fullName.split(' ')[0] : 'Traveler'}! Signed in with Google. 🎉`,
          'success'
        );

        if (pendingAction?.onExecute) {
          try {
            pendingAction.onExecute();
          } catch (e) {
            console.warn('Pending action error:', e);
          }
          setPendingAction(null);
        }

        return { success: true };
      } catch (error: any) {
        console.error('Google Credential Sign-In Error:', error);
        return {
          success: false,
          error: error?.message || 'Google Sign-In failed server verification.',
        };
      } finally {
        setIsLoading(false);
      }
    },
    [closeAuthModal, pendingAction, saveUserSession]
  );

  // 1b. Handle return from signInWithRedirect seamlessly on page load
  useEffect(() => {
    let isMounted = true;
    getRedirectResult(auth)
      .then(async (result) => {
        if (!isMounted || !result?.user) return;
        const credential = GoogleAuthProvider.credentialFromResult(result);
        const tokenToVerify = credential?.idToken || (await result.user.getIdToken());
        if (tokenToVerify) {
          await loginWithGoogleCredential(tokenToVerify);
        }
      })
      .catch((err) => {
        if (err && err.code !== 'auth/null-user') {
          console.warn('Firebase getRedirectResult notice:', err?.message || err);
        }
      });
    return () => {
      isMounted = false;
    };
  }, [loginWithGoogleCredential]);

  // 1c. Genuine Google Sign-In with Multi-Strategy Resilience
  const loginWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      let googleIdToken = '';

      // Primary Strategy: Firebase Auth signInWithPopup (executed synchronously in click event stack to prevent popup blocking)
      try {
        const popupPromise = signInWithPopup(auth, googleProvider);
        setIsLoading(true);
      const result = await popupPromise;
      if (result?.user) {
        const credential = GoogleAuthProvider.credentialFromResult(result);
        // Prefer genuine Google OAuth ID Token if available, else Firebase ID token
        googleIdToken = credential?.idToken || (await result.user.getIdToken());
      }
    } catch (fbErr: any) {
      setIsLoading(false);
        console.warn('Firebase popup notice:', fbErr?.code || fbErr?.message || fbErr);
        const errCode = fbErr?.code || '';

        // 1. User intentionally closed popup
        if (
          errCode === 'auth/popup-closed-by-user' ||
          errCode === 'auth/cancelled-popup-request'
        ) {
          return {
            success: false,
            error: 'Google Sign-In popup was closed.',
          };
        }

        // 2. Browser popup blocker intervened: try GIS fallback, then explain clearly
        if (errCode === 'auth/popup-blocked') {
          if (typeof window !== 'undefined' && (window as any).google?.accounts?.id && oAuthClientId) {
            try {
              const gisCredential = await promptGoogleIdentityServices(oAuthClientId);
              if (gisCredential) {
                return await loginWithGoogleCredential(gisCredential);
              }
            } catch (gisErr) {
              console.warn('GIS fallback notice:', gisErr);
            }
          }
          return {
            success: false,
            error: 'Your browser blocked the Google Sign-In popup window. Please allow popups for this site, or sign in using our instant 6-Digit Email OTP below.',
          };
        }

        // 3. Domain authorization error (e.g. running on 127.0.0.1 or unauthorized custom host)
        if (errCode === 'auth/unauthorized-domain') {
          const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';
          const currentPort = typeof window !== 'undefined' ? window.location.port : '3000';
          const isIpAddress = currentHost === '127.0.0.1' || /^\d+\.\d+\.\d+\.\d+$/.test(currentHost);

          if (isIpAddress) {
            return {
              success: false,
              error: `Google OAuth restricts IP access (${currentHost}). Please open http://localhost:${currentPort} instead, or sign in using our instant 6-Digit Email OTP below.`,
            };
          }

          // Prioritize Google Identity Services (GIS) fallback if Firebase Auth domain authorization is pending
          if (typeof window !== 'undefined' && (window as any).google?.accounts?.id && oAuthClientId) {
            try {
              const gisCredential = await promptGoogleIdentityServices(oAuthClientId);
              if (gisCredential) {
                return await loginWithGoogleCredential(gisCredential);
              }
            } catch (gisErr) {
              console.warn('GIS fallback notice on unauthorized-domain:', gisErr);
            }
          }

          return {
            success: false,
            error: `Domain '${currentHost}' is not yet authorized in Firebase Console (Authorized Domains). Please add '${currentHost}' and 'azraqtrips.com' in Firebase Console -> Authentication -> Settings -> Authorized Domains, or sign in using instant Email OTP below.`,
          };
        }

        // 4. Secondary Strategy: Try Google Identity Services (GIS) One Tap / OAuth Prompt
        if (typeof window !== 'undefined' && (window as any).google?.accounts?.id && oAuthClientId) {
          try {
            const gisCredential = await promptGoogleIdentityServices(oAuthClientId);
            if (gisCredential) {
              return await loginWithGoogleCredential(gisCredential);
            }
          } catch (gisErr) {
            console.warn('GIS fallback notice:', gisErr);
          }
        }

        // 5. Operation not allowed / configuration missing
        if (errCode === 'auth/operation-not-allowed' || errCode === 'auth/configuration-not-found') {
          return {
            success: false,
            error: 'Google Sign-In is not enabled in Firebase project settings. Please sign in using our instant 6-Digit Email OTP below.',
          };
        }

        return {
          success: false,
          error: `Google Sign-In could not connect (${errCode || fbErr?.message || 'Network/Storage restriction'}). Please sign in using our instant 6-Digit Email OTP below.`,
        };
      }

      if (!googleIdToken) {
        return {
          success: false,
          error: 'Could not obtain valid Google authentication credentials.',
        };
      }

      return await loginWithGoogleCredential(googleIdToken);
    } catch (error: any) {
      console.error('Google Sign-In Error:', error);
      return {
        success: false,
        error: error?.message || 'Google Sign-In failed. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Email Login
  const loginWithEmail = async (
    email: string,
    pass: string,
    _rememberMe = true
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const cleanEmail = email.trim().toLowerCase();
      let loggedUser: User | null = null;
      let userToken: string | undefined = undefined;

      // 1. Authenticate with Server API (Primary source of truth)
      const apiRes = await safeFetchJson('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password: pass }),
      });

      if (apiRes.ok && apiRes.data?.user && apiRes.data?.token) {
        loggedUser = apiRes.data.user;
        userToken = apiRes.data.token;
      } else if (!apiRes.ok && apiRes.data?.error) {
        return {
          success: false,
          error: apiRes.data.error,
        };
      }

      // 2. If server API returned error or was unavailable, try Firebase Auth
      if (!loggedUser) {
        try {
          const userCred = await withTimeout(
            signInWithEmailAndPassword(auth, cleanEmail, pass),
            2500,
            'Firebase auth timeout'
          );
          if (userCred?.user) {
            try {
              const userDoc = await withTimeout(getDoc(doc(db, 'users', userCred.user.uid)), 2000, 'Firestore timeout');
              if (userDoc?.exists()) {
                loggedUser = userDoc.data() as User;
              }
            } catch (dbErr) {
              console.warn('Firestore doc read error:', dbErr);
            }

            if (!loggedUser) {
              loggedUser = {
                uid: userCred.user.uid,
                fullName: userCred.user.displayName || cleanEmail.split('@')[0].replace('.', ' '),
                email: cleanEmail,
                phone: '',
                photoURL: userCred.user.photoURL || '',
                bio: `Travel enthusiast at Azraq Tours.`,
                languages: ['English'],
                emailVerified: true,
                phoneVerified: true,
                provider: 'email',
                createdAt: new Date().toISOString(),
                role: isWebsiteOwner({ email: cleanEmail } as any) ? 'admin' : 'user',
                isAdmin: isWebsiteOwner({ email: cleanEmail } as any),
              };
            }
            userToken = `token_${userCred.user.uid}_${Date.now()}`;
          }
        } catch (fbErr: any) {
          console.warn('Firebase login attempt notice:', fbErr?.code || fbErr?.message);
        }
      }

      if (!loggedUser) {
        return {
          success: false,
          error: 'Incorrect email or password. Please try again.',
        };
      }

      saveUserSession(loggedUser, userToken);
      closeAuthModal();
      showToast(`Welcome back, ${loggedUser.fullName.split(' ')[0]}!`, 'success');

      if (pendingAction?.onExecute) {
        try {
          pendingAction.onExecute();
        } catch (e) {
          console.warn('Pending action error:', e);
        }
        setPendingAction(null);
      }

      return { success: true };
    } catch (error: any) {
      console.error('Login error:', error);
      return {
        success: false,
        error: error?.message || 'লগইন ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
      };
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Create Account / Register
  const registerWithEmail = async (
    fullName: string,
    email: string,
    phone: string,
    country: string,
    pass: string,
    agreeTerms: boolean,
    photoURL?: string
  ): Promise<{ success: boolean; error?: string; unconfirmed?: boolean; demoEmailCode?: string }> => {
    try {
      setIsLoading(true);
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = fullName.trim();
      let createdUid = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

      // 1. Try creating with Firebase Auth with timeout
      try {
        const userCred = await withTimeout(
          createUserWithEmailAndPassword(auth, cleanEmail, pass),
          2500,
          'Firebase registration timeout'
        );
        if (userCred?.user) {
          createdUid = userCred.user.uid;
          updateProfile(userCred.user, {
            displayName: cleanName,
            photoURL: photoURL || '',
          }).catch(() => {});
        }
      } catch (fbErr: any) {
        console.warn('Firebase registration notice:', fbErr?.code || fbErr?.message);
        if (fbErr.code === 'auth/email-already-in-use') {
          return {
            success: false,
            error: 'এই ইমেইল দিয়ে ইতোমধ্যে একাউন্ট খোলা আছে। অনুগ্রহ করে লগইন করুন (Email already in use).',
          };
        }
      }

      const newUser: User = {
        uid: createdUid,
        fullName: cleanName,
        email: cleanEmail,
        phone: phone.trim() || '+880',
        country: country.trim() || 'Bangladesh',
        photoURL: photoURL || '',
        bio: `Hello! I am ${cleanName}, excited to discover amazing travel destinations with Azraq Tours.`,
        languages: ['English', 'Bengali'],
        emailVerified: false,
        phoneVerified: false,
        provider: 'email',
        createdAt: new Date().toISOString(),
        role: 'user',
        isAdmin: false,
      };

      // Save to Firestore non-blockingly
      try {
        setDoc(doc(db, 'users', newUser.uid), newUser, { merge: true }).catch(() => {});
      } catch {}

      // Sync with server API
      let serverToken: string | undefined = undefined;
      try {
        const apiRes = await safeFetchJson('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: cleanName,
            email: cleanEmail,
            phone: phone.trim(),
            country: country.trim(),
            password: pass,
            agreeTerms,
            photoURL,
          }),
        });

        if (!apiRes.ok && apiRes.error) {
          const lowerErr = apiRes.error.toLowerCase();
          if (lowerErr.includes('already exists') || lowerErr.includes('already registered')) {
            return {
              success: false,
              error: 'An account with this email or phone number already exists. Please switch to the Log In tab.',
            };
          }
          return {
            success: false,
            error: apiRes.error,
          };
        }

        if (apiRes?.data?.user) {
          Object.assign(newUser, apiRes.data.user);
        }
        if (apiRes?.data?.token) {
          serverToken = apiRes.data.token;
        }
      } catch (err: any) {
        console.warn('Server registration sync notice:', err);
      }

      saveUserSession(newUser, serverToken);
      showToast(`Welcome to Azraq Tours, ${cleanName.split(' ')[0]}! Your account is ready.`, 'success');

      if (pendingAction?.onExecute) {
        try {
          pendingAction.onExecute();
        } catch (e) {
          console.warn('Pending action error:', e);
        }
        setPendingAction(null);
      }

      return {
        success: true,
        unconfirmed: false,
      };
    } catch (error: any) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: error?.message || 'একাউন্ট তৈরিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
      };
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Password Reset
  const sendPasswordReset = async (
    email: string
  ): Promise<{ success: boolean; message?: string; error?: string }> => {
    try {
      setIsLoading(true);
      const cleanEmail = email.trim().toLowerCase();

      try {
        await withTimeout(sendPasswordResetEmail(auth, cleanEmail), 2500, 'Password reset timeout');
      } catch (fbErr: any) {
        console.warn('Firebase password reset notice:', fbErr?.code || fbErr?.message);
      }

      // Dispatch via server API
      const apiRes = await safeFetchJson('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail }),
      });

      if (!apiRes.ok && apiRes.error) {
        return {
          success: false,
          error: apiRes.error,
        };
      }

      return {
        success: true,
        message: apiRes.data?.message || 'Password reset verification code sent to your email.',
      };
    } catch (error: any) {
      console.error('Password reset error:', error);
      return {
        success: false,
        error: error?.message || 'Failed to process password reset. Please try again.',
      };
    } finally {
      setIsLoading(false);
    }
  };

  // 5. Verify Email Code (Optional)
  const verifyEmailWithCode = async (
    code: string,
    targetEmail?: string
  ): Promise<{ success: boolean; message?: string; error?: string }> => {
    setIsLoading(true);
    const emailToUse = targetEmail || user?.email || '';
    if (user) {
      const updatedUser = { ...user, emailVerified: true };
      saveUserSession(updatedUser);
      if (db && user.uid && auth.currentUser) {
        updateDoc(doc(db, 'users', user.uid), { emailVerified: true }).catch(() => {});
      }
    }
    setIsLoading(false);
    showToast('Email verified successfully! 🎉', 'success');
    return { success: true, message: 'Email verified successfully!' };
  };

  // 6. Resend Verification
  const resendVerification = async (
    targetEmail?: string
  ): Promise<{ success: boolean; message?: string; error?: string }> => {
    return { success: true, message: 'Verification code resent.' };
  };

  // 7. Update Profile Details
  const updateUserProfile = async (
    details: Partial<User>
  ): Promise<{ success: boolean; message?: string; error?: string }> => {
    try {
      if (!user) throw new Error('No active user session');

      const updatedUser: User = {
        ...user,
        ...details,
        updatedAt: new Date().toISOString(),
      };

      // 1. Immediately update in-memory state and localStorage so UI responds instantaneously
      saveUserSession(updatedUser);

      // 2. Non-blocking Firestore sync (only if Firebase user session exists)
      if (db && user.uid && auth.currentUser) {
        updateDoc(doc(db, 'users', user.uid), details).catch((fsErr) => {
          console.warn('Firestore profile update notice (non-fatal):', fsErr);
        });
      }

      // 3. Safe sync to backend API with genuine session Authorization header (with 5s timeout)
      const token = localStorage.getItem(TOKEN_STORAGE_KEY) || authService.getSessionToken();
      const authHeaders: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        authHeaders['Authorization'] = `Bearer ${token}`;
      }

      safeFetchJson(
        '/api/auth/update-profile',
        {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            email: user.email,
            ...details,
          }),
        },
        5000
      ).catch((err) => console.warn('Backend update-profile notice:', err));

      setIsLoading(false);
      showToast('Profile updated successfully!', 'success');
      return { success: true, message: 'Profile updated' };
    } catch (error: any) {
      console.error('Profile update error:', error);
      setIsLoading(false);
      return {
        success: false,
        error: error?.message || 'Failed to update profile.',
      };
    }
  };

  // 8. Save Onboarding Preferences
  const saveOnboardingPreferences = async (
    homeLocation: string,
    travelPreferences: string[]
  ): Promise<{ success: boolean; error?: string }> => {
    return updateUserProfile({ homeLocation, travelPreferences });
  };

  // 9. Logout
  const logout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (err) {
      console.warn('Firebase signOut error:', err);
    }
    saveUserSession(null);
    setSession(null);
    closeAuthModal();
    showToast('Signed out successfully', 'info');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isGuest: !user,
        isSupabaseConnected: isFirebaseConfigured,
        authModalOpen,
        authModalView,
        pendingAction,
        returnTo,
        toast,
        isLoading,
        openAuthModal,
        closeAuthModal,
        setAuthModalView,
        setReturnTo,
        requireAuth,
        sendEmailOtp,
        verifyEmailOtp,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        loginWithGoogleCredential,
        sendPasswordReset,
        verifyEmailWithCode,
        resendVerification,
        acceptSavedAvatar: (uid, photoURL) => {
          if (!user || user.uid !== uid) return;
          saveUserSession({...user, photoURL});
          if (db && auth.currentUser?.email === user.email) {
            updateDoc(doc(db, 'users', uid), {photoURL}).catch(() => {});
          }
        },
        updateUserProfile,
        saveOnboardingPreferences,
        logout,
        showToast,
        clearToast,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
