'use client';

import Link from 'next/link';
import { Mail, BarChartHorizontal } from 'lucide-react';
import { DevHeartsLogo } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { useUser } from '@/firebase';

export function AppHeader() {
  const { user } = useUser();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center justify-between">
        <Link href="/" className="flex items-center gap-4">
          <DevHeartsLogo className="h-8 w-8" />
          <h1 className="text-2xl font-bold font-headline text-primary">
            Dev<span className="text-foreground">Hearts</span>
          </h1>
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/dashboard" passHref>
            <Button
              variant="outline"
              className="border-primary/50 text-primary hover:bg-primary/10 hover:text-primary"
            >
              <BarChartHorizontal className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">Dashboard</span>
            </Button>
          </Link>
          {user && (
            <Link href="/inbox" passHref>
              <Button
                variant="outline"
                className="border-primary/50 text-primary hover:bg-primary/10 hover:text-primary"
              >
                <Mail className="h-4 w-4 md:mr-2" />
                <span className="hidden md:inline">Inbox</span>
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
