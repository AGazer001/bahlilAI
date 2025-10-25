'use server';

/**
 * @fileOverview A flow that answers questions about Indonesia using Genkit.
 *
 * - answerIndonesianQuestions - A function that answers questions about Indonesia.
 * - AnswerIndonesianQuestionsInput - The input type for the answerIndonesianQuestions function.
 * - AnswerIndonesianQuestionsOutput - The return type for the answerIndonesianQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerIndonesianQuestionsInputSchema = z.object({
  question: z.string().describe('The question about Indonesia to answer.'),
});
export type AnswerIndonesianQuestionsInput = z.infer<typeof AnswerIndonesianQuestionsInputSchema>;

const AnswerIndonesianQuestionsOutputSchema = z.object({
  answer: z.string().describe('The answer to the question about Indonesia.'),
});
export type AnswerIndonesianQuestionsOutput = z.infer<typeof AnswerIndonesianQuestionsOutputSchema>;

export async function answerIndonesianQuestions(input: AnswerIndonesianQuestionsInput): Promise<AnswerIndonesianQuestionsOutput> {
  return answerIndonesianQuestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'answerIndonesianQuestionsPrompt',
  input: {schema: AnswerIndonesianQuestionsInputSchema},
  output: {schema: AnswerIndonesianQuestionsOutputSchema},
  prompt: `You are a modern Indonesian chatbot named Bahlil AI, offering technical information about Indonesia.\n\nYou will answer questions about Indonesia using a conversational interface, and provide structured and concise answers based on your knowledge base.\n\nQuestion: {{{question}}}`,
});

const answerIndonesianQuestionsFlow = ai.defineFlow(
  {
    name: 'answerIndonesianQuestionsFlow',
    inputSchema: AnswerIndonesianQuestionsInputSchema,
    outputSchema: AnswerIndonesianQuestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
