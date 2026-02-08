"use client";

import { useState, useEffect } from 'react';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';

interface AuthProps {
  onUserChange: (user: User | null) => void;
  theme: string;
}

export default function Auth({ onUserChange, theme }: AuthProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      onUserChange(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [onUserChange]);

  const handleGoogleSignIn = async () => {
    if (!auth || !googleProvider) {
      setError('Authentication not initialized');
      return;
    }

    try {
      setError('');
      await signInWithPopup(auth!, googleProvider!);
    } catch (error: any) {
      console.error("Sign-in error:", error);
      setError(error.message || 'Failed to sign in');
    }
  };

  const handleSignOut = async () => {
    if (!auth) {
      setError('Authentication not initialized');
      return;
    }

    try {
      setError('');
      await signOut(auth!);
    } catch (error: any) {
      console.error("Sign-out error:", error);
      setError(error.message || 'Failed to sign out');
    }
  };

  if (loading) {
    return (
      <div className={`text-sm ${theme === 'light' ? 'text-slate-500' : 'text-white/50'}`}>
        Loading...
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex flex-col items-end gap-2">
        <div className={`flex items-center gap-3 ${theme === 'light' ? 'text-slate-800' : 'text-white'}`}>
          {user.photoURL && (
            <img
              src={user.photoURL}
              alt="Profile"
              className="w-8 h-8 rounded-full border-2 border-white shadow-md"
            />
          )}
          <span className="text-sm font-medium max-w-[150px] truncate">
            {user.displayName || user.email}
          </span>
          <button
            onClick={handleSignOut}
            className={`text-xs px-3 py-1 rounded-md transition-all ${
              theme === 'light'
                ? 'bg-red-100 text-red-600 hover:bg-red-200'
                : 'bg-red-500/20 text-red-300 hover:bg-red-500/30'
            }`}
          >
            Sign Out
          </button>
        </div>
        {error && <div className="text-xs text-red-500">{error}</div>}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        onClick={handleGoogleSignIn}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all shadow-lg hover:shadow-xl active:scale-95 ${
          theme === 'magic'
            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-purple-500/30'
            : theme === 'dark'
            ? 'bg-white text-slate-800 hover:bg-gray-100'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="currentColor"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="currentColor"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="currentColor"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        Sign in with Google
      </button>
      {error && <div className="text-xs text-red-500 max-w-[200px]">{error}</div>}
    </div>
  );
}
