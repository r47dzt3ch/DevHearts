'use client';

import * as React from 'react';
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

import { FirebaseProvider } from './provider';
import { initializeFirebase } from './index';

export function FirebaseClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const firebaseRef = React.useRef<{
    firebaseApp: FirebaseApp;
    auth: Auth;
    firestore: Firestore;
  } | null>(null);

  if (typeof window !== 'undefined' && !firebaseRef.current) {
    firebaseRef.current = initializeFirebase();
  }

  if (!firebaseRef.current) {
    // During SSR and on the first client render, firebaseRef will be null.
    // The components that use the firebase hooks should handle this gracefully.
    return <>{children}</>;
  }

  return (
    <FirebaseProvider value={firebaseRef.current}>
      {children}
    </FirebaseProvider>
  );
}
