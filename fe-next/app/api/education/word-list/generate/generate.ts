import { Type, type Schema } from '@google/genai';
import { getAi, withTimeout } from '@/app/api/education/lesson-enrich/generate';
import { withRetry } from '@/lib/ai-service/validation';

/** Same shape `parseAiListResponse` accepts. */
const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    words: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { word: { type: Type.STRING }, definition: { type: Type.STRING } },
        required: ['word', 'definition'],
      },
    },
  },
  required: ['words'],
};

const TIMEOUT_MS = 20_000;
const MAX_OUTPUT_TOKENS = 4096;

/** One Vertex call for a word list; returns the raw JSON text. Throws when Vertex is unavailable. */
export async function generateAiListText(prompt: string): Promise<string> {
  const ai = await getAi();
  const response = await withRetry(
    () =>
      withTimeout(
        ai.models.generateContent({
          model: process.env.VERTEX_AI_MODEL || 'gemini-1.5-flash-002',
          contents: prompt,
          config: {
            maxOutputTokens: MAX_OUTPUT_TOKENS,
            temperature: 0.2,
            responseMimeType: 'application/json',
            responseSchema: RESPONSE_SCHEMA,
          },
        }),
        TIMEOUT_MS,
      ),
    'aiWordList',
  );
  return response.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
}
