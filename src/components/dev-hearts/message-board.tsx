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
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2, MessageSquare, Send, Heart } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { PrivateMessageDialog } from './private-message-dialog';
import { cn } from '@/lib/utils';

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
  const [pmRecipientId, setPmRecipientId] = React.useState<string | null>(null);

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
    <>
      <Card className="mt-8 border-primary/20 shadow-lg shadow-primary/10">
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <MessageSquare className="text-primary" />
            Dev Love Notes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <ScrollArea className="h-96 w-full rounded-md border p-4">
              {messagesLoading && (
                <div className="flex justify-center items-center h-full">
                  <Loader2 className="animate-spin text-primary" />
                </div>
              )}
              {!messagesLoading && (!messages || messages.length === 0) && (
                <p className="text-muted-foreground text-center pt-8">
                  No messages yet. Be the first to share some love!
                </p>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {messages?.map((msg) => (
                  <Card
                    key={msg.id}
                    className="flex flex-col bg-card/50 hover:border-primary/50 transition-colors"
                  >
                    <CardContent className="p-4 flex-grow">
                      <pre className="font-code text-sm whitespace-pre-wrap break-words">
                        <code>{msg.text}</code>
                      </pre>
                    </CardContent>
                    <CardFooter className="p-2 bg-background/50 flex justify-between items-center">
                      <p className="text-xs text-muted-foreground">
                        {msg.createdAt
                          ? formatDistanceToNow(
                              new Date(msg.createdAt.seconds * 1000),
                              { addSuffix: true }
                            )
                          : 'just now'}
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-accent/50"
                        onClick={() => setPmRecipientId(msg.userId)}
                        disabled={!user || user.uid === msg.userId}
                      >
                        <Send className="h-4 w-4 text-accent" />
                        <span className="sr-only">Send private message</span>
                      </Button>
                    </CardFooter>
                  </Card>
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
                {isSubmitting ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  'Post Note'
                )}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
      <PrivateMessageDialog
        recipientId={pmRecipientId}
        onClose={() => setPmRecipientId(null)}
      />
    </>
  );
}
