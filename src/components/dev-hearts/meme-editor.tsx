'use client';

import * as React from 'react';
import * as htmlToImage from 'html-to-image';
import {
  Copy,
  Download,
  Loader2,
  Share2,
  Sparkles,
  Wand2,
  Upload,
} from 'lucide-react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { suggestMemeCaptionsAction } from '@/app/actions';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';

interface MemeEditorProps {
  text: string;
  onTextChange: (text: string) => void;
}

const formSchema = z.object({
  keywords: z.string().min(2, {
    message: 'Please enter at least 2 characters.',
  }),
});

export function MemeEditor({ text, onTextChange }: MemeEditorProps) {
  const { toast } = useToast();
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const [isSuggesting, setIsSuggesting] = React.useState(false);
  const memePreviewRef = React.useRef<HTMLDivElement>(null);
  const [imageUrl, setImageUrl] = React.useState<string>(
    'https://images.unsplash.com/photo-1715111965541-7cdbd8d1aa5b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxoZWFydCUyMGlsbHVzdHJhdGlvbnxlbnwwfHx8fDE3NzEwMjg1MjZ8MA&ixlib=rb-4.1.0&q=80&w=1080'
  );
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      keywords: '',
    },
  });

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setImageUrl(e.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSuggesting(true);
    setSuggestions([]);
    const result = await suggestMemeCaptionsAction({
      keywords: values.keywords,
    });

    if (result.success && result.suggestions) {
      setSuggestions(result.suggestions);
    } else {
      toast({
        variant: 'destructive',
        title: 'Something went wrong.',
        description: result.error,
      });
    }
    setIsSuggesting(false);
  }

  const handleSuggestionSelect = (suggestion: string) => {
    onTextChange(suggestion);
    setSuggestions([]);
    form.reset();
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied to clipboard!',
      description: 'Your witty caption is ready to be pasted.',
    });
  };

  const fontFilter = (node: HTMLElement): boolean => {
    return (
      node.tagName !== 'LINK' ||
      !node.href ||
      !node.href.includes('fonts.googleapis.com')
    );
  };

  const handleDownload = React.useCallback(() => {
    if (memePreviewRef.current === null) {
      return;
    }

    htmlToImage
      .toPng(memePreviewRef.current, { cacheBust: true, filter: fontFilter })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = 'dev-heart-meme.png';
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error(err);
        toast({
          variant: 'destructive',
          title: 'Oops!',
          description: 'Could not download meme. Please try again.',
        });
      });
  }, [memePreviewRef, toast]);

  const handleShare = React.useCallback(async () => {
    if (memePreviewRef.current === null) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Meme element not found.',
      });
      return;
    }

    try {
      const blob = await htmlToImage.toBlob(memePreviewRef.current, {
        cacheBust: true,
        filter: fontFilter,
      });
      if (!blob) throw new Error('Could not generate image blob.');

      const file = new File([blob], 'dev-heart-meme.png', { type: blob.type });
      const shareData: ShareData = {
        title: 'Dev Heart Meme',
        text: text,
      };

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        shareData.files = [file];
      }

      if (navigator.share) {
        await navigator.share(shareData);
        toast({
          title: 'Shared!',
          description: 'Your meme has been shared successfully.',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Not Supported',
          description: 'Web Share API is not supported in this browser. Try downloading instead.',
        });
      }
    } catch (error: any) {
      if (error.name === 'NotAllowedError') {
        toast({
          variant: 'destructive',
          title: 'Sharing Blocked',
          description:
            'Your browser or environment blocked the share action. Try downloading and sharing manually.',
        });
      } else if (error.name !== 'AbortError') {
        console.error('Share error:', error);
        toast({
          variant: 'destructive',
          title: 'Sharing Failed',
          description: 'Something went wrong while trying to share.',
        });
      }
    }
  }, [memePreviewRef, text, toast]);

  return (
    <div className="space-y-8">
      <Card className="overflow-hidden border-primary/20 shadow-lg shadow-primary/10">
        <CardContent className="p-0">
          <div
            ref={memePreviewRef}
            className="aspect-[4/3] w-full bg-cover bg-center bg-no-repeat relative"
            style={{ backgroundImage: `url(${imageUrl})` }}
          >
            <pre className="absolute inset-0 flex items-center justify-center p-8">
              <code className="font-code text-white text-2xl text-center break-words whitespace-pre-wrap bg-black/50 p-4 rounded-md drop-shadow-lg">
                {text}
              </code>
            </pre>
          </div>
        </CardContent>
        <CardFooter className="flex items-center justify-end gap-2 bg-card/50 p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopyToClipboard}
            className="hover:text-primary hover:bg-primary/10"
          >
            <Copy className="h-5 w-5" />
            <span className="sr-only">Copy text</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDownload}
            className="hover:text-primary hover:bg-primary/10"
          >
            <Download className="h-5 w-5" />
            <span className="sr-only">Download meme</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleShare}
            className="hover:text-primary hover:bg-primary/10"
          >
            <Share2 className="h-5 w-5" />
            <span className="sr-only">Share meme</span>
          </Button>
        </CardFooter>
      </Card>
      <Card className="border-primary/20 shadow-lg shadow-primary/10">
        <CardHeader>
          <CardTitle className="font-headline text-2xl flex items-center gap-2">
            <Wand2 className="text-primary" />
            Meme Editor
          </CardTitle>
          <CardDescription>
            Upload your own image, edit the text, and use the AI tool for
            creative inspiration!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
          />
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="mr-2" />
            Upload Image
          </Button>

          <Textarea
            placeholder="<3"
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            className="min-h-[120px] font-code text-base focus:ring-primary focus:ring-offset-background"
          />

          <div className="rounded-lg border border-accent/20 bg-accent/5 p-4 space-y-4">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <FormField
                  control={form.control}
                  name="keywords"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2 font-semibold text-foreground">
                        <Sparkles className="h-4 w-4 text-accent" />
                        AI Caption Tool
                      </FormLabel>
                      <div className="flex items-start gap-2">
                        <FormControl>
                          <Input
                            placeholder="e.g., 'merge conflict', 'async love'"
                            {...field}
                            className="focus:ring-accent"
                          />
                        </FormControl>
                        <DropdownMenu open={suggestions.length > 0}>
                          <DropdownMenuTrigger asChild>
                            <Button type="submit" disabled={isSuggesting}>
                              {isSuggesting ? (
                                <Loader2 className="animate-spin" />
                              ) : (
                                'Suggest'
                              )}
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="w-72 bg-background border-accent/50"
                          >
                            {suggestions.map((s, i) => (
                              <DropdownMenuItem
                                key={i}
                                onSelect={() => handleSuggestionSelect(s)}
                                className="cursor-pointer hover:!bg-accent/20"
                              >
                                {s}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
