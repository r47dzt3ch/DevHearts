'use client';

import * as React from 'react';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Heart, HeartCrack, Loader2 } from 'lucide-react';
import {
  addDoc,
  collection,
  serverTimestamp,
} from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ChartConfig, ChartContainer } from '../ui/chart';
import { useToast } from '@/hooks/use-toast';
import { useAuth, useCollection, useFirestore, useUser } from '@/firebase';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type Vote = {
  id: string;
  status: 'partnered' | 'single';
};

const chartConfig = {
  partnered: {
    label: 'Partnered',
    color: 'hsl(var(--primary))',
  },
  single: {
    label: 'Single',
    color: 'hsl(var(--accent))',
  },
} satisfies ChartConfig;

export function RelationshipPoll() {
  const firestore = useFirestore();
  const auth = useAuth();
  const { user, loading: userLoading } = useUser();
  const { toast } = useToast();

  const [voted, setVoted] = React.useState(false);
  const [isVoting, setIsVoting] = React.useState(false);

  const votesQuery = React.useMemo(() => {
    if (!firestore) return null;
    return collection(firestore, 'poll-votes');
  }, [firestore]);

  const { data: votes, loading: votesLoading } = useCollection<Vote>(votesQuery);

  const pollData = React.useMemo(() => {
    if (!votes) {
      return [{ status: 'Status', partnered: 0, single: 0 }];
    }
    const partnered = votes.filter((v) => v.status === 'partnered').length;
    const single = votes.filter((v) => v.status === 'single').length;
    return [{ status: 'Status', partnered, single }];
  }, [votes]);

  React.useEffect(() => {
      if (!userLoading && !user && auth) {
          signInAnonymously(auth).catch((error) => {
              console.error("Anonymous sign-in failed", error);
          });
      }
  }, [user, userLoading, auth]);

  const handleVote = (status: 'partnered' | 'single') => {
    if (!firestore || !auth?.currentUser) {
        toast({
            variant: "destructive",
            title: 'Error',
            description: "Cannot connect to the database. Please try again later.",
        });
        return;
    }
      
    if (voted) {
      toast({
        title: 'Already Voted!',
        description:
          'We appreciate your enthusiasm, but you can only vote once per session.',
      });
      return;
    }

    setIsVoting(true);
    const votesCollection = collection(firestore, 'poll-votes');
    addDoc(votesCollection, {
        status,
        createdAt: serverTimestamp(),
        userId: auth.currentUser.uid,
    }).then(() => {
        setVoted(true);
        toast({
            title: 'Vote Counted!',
            description: 'Thanks for participating in the dev community poll!',
        });
    }).catch((error: any) => {
        const permissionError = new FirestorePermissionError({
            path: votesCollection.path,
            operation: 'create',
            requestResourceData: { status },
          });
        errorEmitter.emit('permission-error', permissionError);
        toast({
            variant: "destructive",
            title: 'Uh oh! Something went wrong.',
            description: "Your vote couldn't be saved. Please try again.",
        });
    }).finally(() => {
        setIsVoting(false);
    });
  };
  
  const isLoading = userLoading || votesLoading;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="border-primary/50 text-primary hover:bg-primary/10 hover:text-primary"
        >
          Relationship Status Poll
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 border-primary/20 shadow-lg shadow-primary/10">
        <Card className="border-none shadow-none">
          <CardHeader>
            <CardTitle className="font-headline">Are you coding solo?</CardTitle>
            <CardDescription>
              A totally anonymous and unscientific poll for the dev community.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-around mb-4">
              <Button
                variant="outline"
                className="gap-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground"
                onClick={() => handleVote('partnered')}
                disabled={voted || isVoting || isLoading}
              >
                <Heart />
                Partnered
              </Button>
              <Button
                variant="outline"
                className="gap-2 border-accent text-accent hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                onClick={() => handleVote('single')}
                disabled={voted || isVoting || isLoading}
              >
                <HeartCrack />
                Single
              </Button>
            </div>
            {isLoading || isVoting ? (
                <div className="h-[100px] w-full flex items-center justify-center">
                    <Loader2 className="animate-spin text-primary"/>
                </div>
            ) : (
                <ChartContainer config={chartConfig} className="h-[100px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                    accessibilityLayer
                    data={pollData}
                    layout="vertical"
                    margin={{ left: 0, top: 0, right: 0, bottom: 0 }}
                    >
                    <XAxis type="number" hide />
                    <YAxis
                        dataKey="status"
                        type="category"
                        tickLine={false}
                        axisLine={false}
                        hide
                    />
                    <Bar
                        dataKey="partnered"
                        stackId="a"
                        fill="var(--color-partnered)"
                        radius={[5, 0, 0, 5]}
                    />
                    <Bar
                        dataKey="single"
                        stackId="a"
                        fill="var(--color-single)"
                        radius={[0, 5, 5, 0]}
                    />
                    </BarChart>
                </ResponsiveContainer>
                </ChartContainer>
            )}
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
}
