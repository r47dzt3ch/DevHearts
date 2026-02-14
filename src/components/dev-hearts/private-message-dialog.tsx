'use client';

import * as React from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Send, Loader2 } from 'lucide-react';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface PrivateMessageDialogProps {
  recipientId: string | null;
  onClose: () => void;
}

export function PrivateMessageDialog({
  recipientId,
  onClose,
}: PrivateMessageDialogProps) {
  const firestore = useFirestore();
  const auth = useAuth();
  const { user } = useUser();
  const { toast } = useToast();
  const [message, setMessage] = React.useState('');
  const [isSending, setIsSending] = React.useState(false);

  const handleSend = async () => {
    if (!firestore || !user || !recipientId || !message.trim()) {
      return;
    }

    setIsSending(true);
    const privateMessagesCollection = collection(firestore, 'private_messages');

    const messageData = {
      text: message,
      senderId: user.uid,
      recipientId: recipientId,
      createdAt: serverTimestamp(),
    };

    addDoc(privateMessagesCollection, messageData)
      .then(() => {
        toast({
          title: 'Message Sent!',
          description: 'Your private message has been sent successfully.',
        });
        setMessage('');
        onClose();
      })
      .catch(() => {
        const permissionError = new FirestorePermissionError({
          path: privateMessagesCollection.path,
          operation: 'create',
          requestResourceData: messageData,
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsSending(false);
      });
  };

  return (
    <Dialog open={!!recipientId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px] bg-card border-primary/20">
        <DialogHeader>
          <DialogTitle>Send a Private Message</DialogTitle>
          <DialogDescription>
            Your message will be sent privately to the author. They won't know
            who you are unless you tell them!
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Textarea
            placeholder="Type your secret admirer message here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="min-h-[100px] focus:ring-primary"
          />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <Button
            onClick={handleSend}
            disabled={isSending || !message.trim()}
          >
            {isSending ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Send
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
