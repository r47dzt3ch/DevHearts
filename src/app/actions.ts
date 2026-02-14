'use server';

import {
  suggestMemeCaptions,
  type SuggestMemeCaptionsInput,
} from '@/ai/flows/suggest-meme-captions';

export async function suggestMemeCaptionsAction(
  input: SuggestMemeCaptionsInput
) {
  try {
    const suggestions = await suggestMemeCaptions(input);
    if (!suggestions || suggestions.length === 0) {
      return {
        success: false,
        error: 'AI could not generate captions. Try different keywords.',
      };
    }
    return { success: true, suggestions };
  } catch (error) {
    console.error('Error suggesting meme captions:', error);
    return {
      success: false,
      error: 'An unexpected error occurred while generating captions.',
    };
  }
}
