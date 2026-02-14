'use client';

import { useState } from 'react';
import { MemeEditor } from '@/components/dev-hearts/meme-editor';
import { MessageBoard } from '@/components/dev-hearts/message-board';
import { AppHeader } from '@/components/dev-hearts/header';
import { RelationshipPollDashboard } from '@/components/dev-hearts/poll-dashboard';

export default function Home() {
  const [memeText, setMemeText] = useState<string>(
    '// Your love is not a bug, it\'s a feature.\nfunction love(you, me) {\n  return you.isHappy() && me.isHappy();\n}'
  );

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-1 container max-w-screen-2xl mx-auto py-8 space-y-8">
        <MessageBoard />
        <MemeEditor text={memeText} onTextChange={setMemeText} />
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
