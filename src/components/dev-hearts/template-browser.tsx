'use client';

import Image from 'next/image';
import type { MemeTemplate } from '@/lib/placeholder-images';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Image as ImageIcon } from 'lucide-react';

interface TemplateBrowserProps {
  templates: MemeTemplate[];
  selectedTemplateId: string;
  onSelect: (template: MemeTemplate) => void;
}

export function TemplateBrowser({
  templates,
  selectedTemplateId,
  onSelect,
}: TemplateBrowserProps) {
  return (
    <Card className="sticky top-24 border-primary/20 shadow-lg shadow-primary/10">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center gap-2">
          <ImageIcon className="text-primary" />
          Choose Template
        </CardTitle>
        <CardDescription>
          Select a meme template to get started.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[60vh]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 pr-4">
            {templates.map((template) => (
              <div
                key={template.id}
                onClick={() => onSelect(template)}
                className={cn(
                  'rounded-lg cursor-pointer overflow-hidden transition-all duration-200 ring-offset-background ring-offset-2 hover:ring-2 hover:ring-primary/80 focus:ring-2 focus:ring-primary',
                  selectedTemplateId === template.id
                    ? 'ring-2 ring-primary'
                    : 'ring-1 ring-border'
                )}
                tabIndex={0}
                onKeyDown={(e) => {
                  if(e.key === 'Enter' || e.key === ' ') {
                    onSelect(template);
                  }
                }}
              >
                <Image
                  src={template.imageUrl}
                  alt={template.description}
                  width={400}
                  height={300}
                  className="w-full h-auto aspect-[4/3] object-cover"
                  data-ai-hint={template.imageHint}
                />
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
