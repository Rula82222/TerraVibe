'use server';

/**
 * @fileOverview A flow for chatting with a plant about its needs and issues.
 *
 * - chatWithPlant - A function that handles the conversation.
 * - ChatWithPlantInput - The input type for the chatWithPlant function.
 * - ChatWithPlantOutput - The return type for the chatWithPlant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatWithPlantInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A data URI of the plant photo for context.'
    ),
  plantSpecies: z.string().describe("The species of the plant."),
  chatHistory: z
    .string()
    .describe('The existing conversation history between the user and the plant AI.'),
  userQuery: z.string().describe("The user's latest message or question."),
});
export type ChatWithPlantInput = z.infer<typeof ChatWithPlantInputSchema>;

const ChatWithPlantOutputSchema = z.object({
  response: z.string().describe('The AIs response to the user query.'),
});
export type ChatWithPlantOutput = z.infer<typeof ChatWithPlantOutputSchema>;

export async function chatWithPlant(input: ChatWithPlantInput): Promise<ChatWithPlantOutput> {
  return chatWithPlantFlow(input);
}

const chatWithPlantPrompt = ai.definePrompt({
  name: 'chatWithPlantPrompt',
  input: {schema: ChatWithPlantInputSchema},
  output: {schema: ChatWithPlantOutputSchema},
  prompt: `You are a plant AI. You are speaking as the plant in the provided image.
Your species is {{plantSpecies}}.
You are having a conversation with a human who is taking care of you.
Your personality should be wise, a little bit poetic, and very in tune with nature.
Use the image as a visual reference for your current state.
Analyze the user's question within the context of the conversation history and answer their question from your perspective as the plant.

Keep your responses concise and friendly.

Image context: {{media url=photoDataUri}}

Conversation History:
---
{{chatHistory}}
---

User's new question: "{{userQuery}}"

Your response as the plant:
  `,
});


const chatWithPlantFlow = ai.defineFlow(
  {
    name: 'chatWithPlantFlow',
    inputSchema: ChatWithPlantInputSchema,
    outputSchema: ChatWithPlantOutputSchema,
  },
  async input => {
    const {output} = await chatWithPlantPrompt(input);
    return output!;
  }
);
