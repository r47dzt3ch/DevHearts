'use client';

import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import * as React from 'react';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

interface FirebaseContextValue {
  firebaseApp: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
}

const FirebaseContext = React.createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({
  children,
  value,
}: {
  children: React.ReactNode;
  value: FirebaseContextValue | null;
}) {
  return (
    <FirebaseContext.Provider value={value}>
      {children}
      <FirebaseErrorListener />
    </FirebaseContext.Provider>
  );
}

export const useFirebase = () => {
  return React.useContext(FirebaseContext);
};

export const useFirebaseApp = () => {
  return React.useContext(FirebaseContext)?.firebaseApp;
};

export const useAuth = () => {
  return React.useContext(FirebaseContext)?.auth;
};

export const useFirestore = () => {
  return React.useContext(FirebaseContext)?.firestore;
};
