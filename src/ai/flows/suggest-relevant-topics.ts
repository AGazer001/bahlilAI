'use server';

/**
 * @fileOverview A flow for suggesting relevant topics based on a user's question about Indonesia.
 *
 * - suggestRelevantTopics - A function that suggests relevant topics related to the user's query.
 * - SuggestRelevantTopicsInput - The input type for the suggestRelevantTopics function.
 * - SuggestRelevantTopicsOutput - The return type for the suggestRelevantTopics function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRelevantTopicsInputSchema = z.object({
  query: z.string().describe('The user query about Indonesia.'),
});
export type SuggestRelevantTopicsInput = z.infer<typeof SuggestRelevantTopicsInputSchema>;

const SuggestRelevantTopicsOutputSchema = z.object({
  topics: z.array(z.string()).describe('An array of relevant topics related to the query.'),
});
export type SuggestRelevantTopicsOutput = z.infer<typeof SuggestRelevantTopicsOutputSchema>;

export async function suggestRelevantTopics(input: SuggestRelevantTopicsInput): Promise<SuggestRelevantTopicsOutput> {
  return suggestRelevantTopicsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRelevantTopicsPrompt',
  input: {schema: SuggestRelevantTopicsInputSchema},
  output: {schema: SuggestRelevantTopicsOutputSchema},
  prompt: `You are an AI assistant specializing in providing information about Indonesia. Based on the user's question, suggest a few related topics that the user might be interested in exploring next. Provide the topics as a list of strings.

User Question: {{{query}}}

Suggested Topics:`,
});

const suggestRelevantTopicsFlow = ai.defineFlow(
  {
    name: 'suggestRelevantTopicsFlow',
    inputSchema: SuggestRelevantTopicsInputSchema,
    outputSchema: SuggestRelevantTopicsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
