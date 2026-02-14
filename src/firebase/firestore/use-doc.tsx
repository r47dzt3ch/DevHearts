'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  onSnapshot,
  type DocumentReference,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useDoc<T>(ref: DocumentReference | null) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ref) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsubscribe = onSnapshot(
      ref,
      (doc) => {
        const data = { id: doc.id, ...doc.data() } as T;
        setData(data);
        setLoading(false);
      },
      (error) => {
        const permissionError = new FirestorePermissionError({
          path: ref.path,
          operation: 'get',
        });
        errorEmitter.emit('permission-error', permissionError);
        console.error(`useDoc error on path: ${ref.path}`, error);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [ref]);

  return { data, loading };
}

export const useMemoFirebase = useMemo;
