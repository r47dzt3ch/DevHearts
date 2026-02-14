'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  onSnapshot,
  type Query,
  type CollectionReference,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function useCollection<T>(q: Query | null) {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!q) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data: T[] = snapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as T)
        );
        setData(data);
        setLoading(false);
      },
      (error) => {
        const permissionError = new FirestorePermissionError({
          path: (q as CollectionReference)?.path ?? 'unknown collection',
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        console.error('useCollection error:', error);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [q]);

  return { data, loading };
}

export const useMemoFirebase = useMemo;
