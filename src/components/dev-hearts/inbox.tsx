'use client';

import * as React from 'react';
import {
  collection,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import { useCollection, useFirestore, useUser } from '@/firebase';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { Loader2, Inbox as InboxIcon } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { formatDistanceToNow } from 'date-fns';

type PrivateMessage = {
  id: string;
  text: string;
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
  senderId: string;
};

export function Inbox() {
  const firestore = useFirestore();
  const { user, loading: userLoading } = useUser();

  const messagesQuery = React.useMemo(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'private_messages'),
      where('recipientId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
  }, [firestore, user]);

  const { data: messages, loading: messagesLoading } =
    useCollection<PrivateMessage>(messagesQuery);

  const isLoading = userLoading || messagesLoading;

  return (
    <Card className="border-primary/20 shadow-lg shadow-primary/10">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <InboxIcon className="text-primary" />
          Your Inbox
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[70vh] w-full rounded-md border p-4">
          {isLoading && (
            <div className="flex justify-center items-center h-full">
              <Loader2 className="animate-spin text-primary" />
            </div>
          )}
          {!isLoading && (!messages || messages.length === 0) && (
            <p className="text-muted-foreground text-center pt-8">
              Your inbox is empty. No secret admirer messages yet!
            </p>
          )}
          <div className="space-y-4">
            {messages?.map((msg) => (
              <Card
                key={msg.id}
                className="flex flex-col bg-card/50"
              >
                <CardContent className="p-4 flex-grow">
                  <pre className="font-code text-sm whitespace-pre-wrap break-words">
                    <code>{msg.text}</code>
                  </pre>
                </CardContent>
                <CardFooter className="p-2 bg-background/50 flex justify-end items-center">
                  <p className="text-xs text-muted-foreground">
                    {msg.createdAt
                      ? formatDistanceToNow(
                          new Date(msg.createdAt.seconds * 1000),
                          { addSuffix: true }
                        )
                      : 'just now'}
                  </p>
                </CardFooter>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
