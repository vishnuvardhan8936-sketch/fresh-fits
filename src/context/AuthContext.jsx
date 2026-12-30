import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth, isFirebaseConfigured, ADMIN_EMAIL } from '../lib/firebase';

const AuthContext = createContext(null);
const DEMO_AUTH_KEY = 'ff_demo_admin_session';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser && firebaseUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
          setUser(firebaseUser);
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    }

    // Demo mode session persistence
    try {
      const saved = sessionStorage.getItem(DEMO_AUTH_KEY);
      if (saved) {
        setUser(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== ADMIN_EMAIL.toLowerCase()) {
      throw new Error('Unauthorized email. Only the Fresh Fits store owner can sign in.');
    }

    if (isFirebaseConfigured && auth) {
      const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      if (cred.user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        await signOut(auth);
        throw new Error('Access denied: not an authorized owner account.');
      }
      setUser(cred.user);
      return cred.user;
    }

    // Demo mode local verification (never used when Firebase is active)
    if (password.length < 6) {
      throw new Error('Invalid credentials.');
    }
    const demoUser = { email: normalizedEmail, uid: 'demo-owner', isDemo: true };
    sessionStorage.setItem(DEMO_AUTH_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
    return demoUser;
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    } else {
      sessionStorage.removeItem(DEMO_AUTH_KEY);
    }
    setUser(null);
  };

  const resetPassword = async (email) => {
    if (isFirebaseConfigured && auth) {
      await sendPasswordResetEmail(auth, email.trim());
      return { sent: true, mode: 'firebase' };
    }
    return { sent: true, mode: 'demo' };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isDemoMode: !isFirebaseConfigured,
        adminEmail: ADMIN_EMAIL,
        login,
        logout,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
