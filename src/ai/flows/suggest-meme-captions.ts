'use server';
/**
 * @fileOverview A Genkit flow for suggesting witty, tech-themed Valentine's captions or code comments.
 *
 * - suggestMemeCaptions - A function that suggests meme captions based on keywords or a template description.
 * - SuggestMemeCaptionsInput - The input type for the suggestMemeCaptions function.
 * - SuggestMemeCaptionsOutput - The return type for the suggestMemeCaptions function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SuggestMemeCaptionsInputSchema = z.object({
  keywords: z
    .string()
    .optional()
    .describe('Optional keywords to guide caption suggestions.'),
  templateDescription: z
    .string()
    .optional()
    .describe('Optional description of the selected meme template.'),
});
export type SuggestMemeCaptionsInput = z.infer<
  typeof SuggestMemeCaptionsInputSchema
>;

const SuggestMemeCaptionsOutputSchema = z
  .array(z.string())
  .describe('An array of suggested tech-themed Valentine\'s captions or code comments.');
export type SuggestMemeCaptionsOutput = z.infer<
  typeof SuggestMemeCaptionsOutputSchema
>;

export async function suggestMemeCaptions(
  input: SuggestMemeCaptionsInput
): Promise<SuggestMemeCaptionsOutput> {
  return suggestMemeCaptionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestMemeCaptionsPrompt',
  input: { schema: SuggestMemeCaptionsInputSchema },
  output: { schema: SuggestMemeCaptionsOutputSchema },
  prompt: `You are a witty AI assistant specializing in creating tech-themed Valentine's captions and code comments.

Based on the following information, suggest 5-7 unique, concise, and creative captions or code comments.
Focus on humor, programming concepts, and Valentine's themes.

{{#if templateDescription}}
Template description: {{{templateDescription}}}
{{/if}}

{{#if keywords}}
Keywords: {{{keywords}}}
{{/if}}

Provide the suggestions as a JSON array of strings, like this: ["Caption 1", "Caption 2"].`,
});

const suggestMemeCaptionsFlow = ai.defineFlow(
  {
    name: 'suggestMemeCaptionsFlow',
    inputSchema: SuggestMemeCaptionsInputSchema,
    outputSchema: SuggestMemeCaptionsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error('Failed to generate meme captions.');
    }
    return output;
  }
);
