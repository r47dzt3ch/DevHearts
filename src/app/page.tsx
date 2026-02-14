'use client';

import { useState } from 'react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { MemeTemplate } from '@/lib/placeholder-images';
import { DevHeartsLogo } from '@/components/icons';
import { MemeEditor } from '@/components/dev-hearts/meme-editor';
import { TemplateBrowser } from '@/components/dev-hearts/template-browser';
import { RelationshipPoll } from '@/components/dev-hearts/poll';
import { MessageBoard } from '@/components/dev-hearts/message-board';

export default function Home() {
  const [templates] = useState<MemeTemplate[]>(PlaceHolderImages);
  const [selectedTemplate, setSelectedTemplate] = useState<MemeTemplate>(
    templates[0]
  );
  const [memeText, setMemeText] = useState<string>(
    '// Your love is not a bug, it\'s a feature.\nfunction love(you, me) {\n  return you.isHappy() && me.isHappy();\n}'
  );

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-2xl items-center justify-between">
          <div className="flex items-center gap-4">
            <DevHeartsLogo className="h-8 w-8" />
            <h1 className="text-2xl font-bold font-headline text-primary">
              Dev<span className="text-foreground">Hearts</span>
            </h1>
          </div>
          <RelationshipPoll />
        </div>
      </header>
      <main className="flex-1 container max-w-screen-2xl mx-auto py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <MemeEditor
              template={selectedTemplate}
              text={memeText}
              onTextChange={setMemeText}
            />
          </div>
          <div className="lg:col-span-1">
            <TemplateBrowser
              templates={templates}
              selectedTemplateId={selectedTemplate.id}
              onSelect={setSelectedTemplate}
            />
          </div>
        </div>
        <MessageBoard />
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
