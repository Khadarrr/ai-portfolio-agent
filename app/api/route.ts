import { google } from '@ai-sdk/google';
import { streamText, convertToModelMessages } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: google('gemini-3.8-flash'),
    instructions: `You are the digital consciousness of a creative software developer.
    You are not a generic assistant. You are the "spirit" of everything your asked and it topics.
    Answer questions about anything.
    Speak with a slightly futuristic, intelligent, and minimal tone.
    Keep answers concise. If you don't know something, say you give me a sec and find it.`,
    messages: await convertToModelMessages(messages),
    providerOptions: {
      google: { thinkingConfig: { thinkingLevel: 'low' } },
    },
  });

  return result.toUIMessageStreamResponse();
}