'use client';

import * as React from 'react';
import {
  addDoc,
  collection,
  limit,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { useAuth, useCollection, useFirestore, useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, MessageSquare } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type Message = {
  id: string;
  text: string;
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
  userId: string;
};

export function MessageBoard() {
  const firestore = useFirestore();
  const auth = useAuth();
  const { user } = useUser();
  const [newMessage, setNewMessage] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const messagesQuery = React.useMemo(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'messages'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
  }, [firestore]);

  const { data: messages, loading: messagesLoading } =
    useCollection<Message>(messagesQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !auth?.currentUser || !newMessage.trim()) {
      return;
    }

    setIsSubmitting(true);
    const messagesCollection = collection(firestore, 'messages');
    addDoc(messagesCollection, {
      text: newMessage,
      createdAt: serverTimestamp(),
      userId: auth.currentUser.uid,
    })
      .then(() => {
        setNewMessage('');
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
          path: messagesCollection.path,
          operation: 'create',
          requestResourceData: {
            text: newMessage,
            userId: auth.currentUser?.uid,
          },
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <Card className="mt-8 border-primary/20 shadow-lg shadow-primary/10">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <MessageSquare className="text-primary" />
          Dev Love Notes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <ScrollArea className="h-72 w-full rounded-md border p-4">
            <div className="space-y-4">
              {messagesLoading && (
                <div className="flex justify-center items-center h-full">
                  <Loader2 className="animate-spin text-primary" />
                </div>
              )}
              {messages && messages.length === 0 && !messagesLoading && (
                <p className="text-muted-foreground text-center">
                  No messages yet. Be the first!
                </p>
              )}
              {messages
                ?.slice()
                .reverse()
                .map((msg) => (
                  <div key={msg.id} className="flex flex-col">
                    <p className="text-sm">{msg.text}</p>
                    <p className="text-xs text-muted-foreground self-end">
                      {msg.createdAt
                        ? formatDistanceToNow(
                            new Date(msg.createdAt.seconds * 1000),
                            {
                              addSuffix: true,
                            }
                          )
                        : 'just now'}
                    </p>
                  </div>
                ))}
            </div>
          </ScrollArea>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Share some love with the community..."
              disabled={!user || isSubmitting}
            />
            <Button
              type="submit"
              disabled={!user || isSubmitting || !newMessage.trim()}
            >
              {isSubmitting ? <Loader2 className="animate-spin" /> : 'Send'}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
