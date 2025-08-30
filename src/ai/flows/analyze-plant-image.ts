'use server';

/**
 * @fileOverview Analyzes a plant image to detect its species, health, and generate a thought from the plant's perspective.
 *
 * - analyzePlantImage - A function that handles the plant image analysis process.
 * - AnalyzePlantImageInput - The input type for the analyzePlantImage function.
 * - AnalyzePlantImageOutput - The return type for the analyzePlantImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzePlantImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a plant, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzePlantImageInput = z.infer<typeof AnalyzePlantImageInputSchema>;

const AnalyzePlantImageOutputSchema = z.object({
  species: z.string().describe('The identified species of the plant.'),
  confidence: z
    .number()
    .describe('The confidence level of the species identification (0-1).'),
  isHealthy: z.boolean().describe('Whether the plant appears to be healthy or not.'),
  plantThought: z
    .string()
    .describe(
      "A short thought from the plant's perspective, reflecting its current state (e.g., 'I feel great today!' or 'I'm feeling a bit thirsty...')."
    ),
});
export type AnalyzePlantImageOutput = z.infer<typeof AnalyzePlantImageOutputSchema>;

export async function analyzePlantImage(input: AnalyzePlantImageInput): Promise<AnalyzePlantImageOutput> {
  return analyzePlantImageFlow(input);
}

const analyzePlantImagePrompt = ai.definePrompt({
  name: 'analyzePlantImagePrompt',
  input: {schema: AnalyzePlantImageInputSchema},
  output: {schema: AnalyzePlantImageOutputSchema},
  prompt: `You are an expert botanist with a touch of magic. You can understand a plant's feelings from a picture.

  Analyze the provided plant image.
  1. Identify its species and your confidence level (0-1).
  2. Determine if the plant is healthy. Look for signs of wilting, discoloration, or pests.
  3. Based on its health, generate a short thought or feeling from the plant's perspective, written in the first person. For example, if it looks dry, it might say, "I'm so thirsty, a little water would be amazing right now." If it looks vibrant, it might say, "Feeling fabulous in the sunshine today!"

  Image: {{media url=photoDataUri}}
  `,
});

const analyzePlantImageFlow = ai.defineFlow(
  {
    name: 'analyzePlantImageFlow',
    inputSchema: AnalyzePlantImageInputSchema,
    outputSchema: AnalyzePlantImageOutputSchema,
  },
  async input => {
    const {output} = await analyzePlantImagePrompt(input);
    return output!;
  }
);
