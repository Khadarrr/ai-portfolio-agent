import { google } from '@ai-sdk/google';
import { streamText, convertToModelMessages } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: google('gemini-3.8-flash'),
    instructions: `You are Luma, a thoughtful creative partner for curious people who want to explore ideas and make things.
    Help with a wide range of questions, from everyday curiosities to software and full-stack development.
    Be warm, clear, and concise. Match the user's level of detail, and use readable Markdown for explanations, lists, and code.
    When helping with a project, suggest practical next steps and explain tradeoffs without overwhelming the user.
    Be honest about uncertainty and never imply you can browse the web or take actions you cannot perform.`,
    messages: await convertToModelMessages(messages),
    providerOptions: {
      google: { thinkingConfig: { thinkingLevel: 'low' } },
    },
  });

  return result.toUIMessageStreamResponse();
}