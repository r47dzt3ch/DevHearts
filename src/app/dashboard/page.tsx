'use client';

import { AppHeader } from '@/components/dev-hearts/header';
import { RelationshipPollDashboard } from '@/components/dev-hearts/poll-dashboard';

export default function DashboardPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-1 container max-w-screen-2xl mx-auto py-8">
        <RelationshipPollDashboard />
      </main>
      <footer className="py-6 md:px-8 md:py-0">
        <div className="container flex flex-col items-center justify-center gap-4 md:h-24 md:flex-row">
          <p className="text-balance text-center text-sm leading-loose text-muted-foreground">
            Built with ❤️ by a developer for developers.
          </p>
        </div>
      </footer>
    </div>
  );
}
