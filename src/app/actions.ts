'use server';

import { answerIndonesianQuestions } from '@/ai/flows/answer-indonesian-questions';
import { suggestRelevantTopics } from '@/ai/flows/suggest-relevant-topics';
import { z } from 'zod';

const questionSchema = z.string().min(1, 'Pertanyaan tidak boleh kosong.');

export async function getAiResponse(currentState: any, formData: FormData) {
  const question = formData.get('question');
  
  const validation = questionSchema.safeParse(question);

  if (!validation.success) {
    return {
      error: validation.error.flatten().formErrors.join(', '),
      answer: null,
      topics: [],
    };
  }

  try {
    const [answerResult, topicsResult] = await Promise.all([
      answerIndonesianQuestions({ question: validation.data }),
      suggestRelevantTopics({ query: validation.data }),
    ]);

    return {
      error: null,
      answer: answerResult.answer,
      topics: topicsResult.topics,
    };
  } catch (error) {
    console.error(error);
    return {
      error: 'Terjadi kesalahan tak terduga. Silakan coba lagi.',
      answer: null,
      topics: [],
    };
  }
}
