'use server';

/**
 * @fileOverview Analyzes a plant image to detect its species or type using AI.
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
  metadata: z
    .object({
        color: z.string().optional().describe('Primary color of the plant.'),
        size: z.string().optional().describe('Estimated size of the plant (e.g., small, medium, large).'),
    })
    .describe('Additional metadata about the plant, if available.'),
});
export type AnalyzePlantImageOutput = z.infer<typeof AnalyzePlantImageOutputSchema>;

export async function analyzePlantImage(input: AnalyzePlantImageInput): Promise<AnalyzePlantImageOutput> {
  return analyzePlantImageFlow(input);
}

const analyzePlantImagePrompt = ai.definePrompt({
  name: 'analyzePlantImagePrompt',
  input: {schema: AnalyzePlantImageInputSchema},
  output: {schema: AnalyzePlantImageOutputSchema},
  prompt: `You are an expert botanist specializing in identifying plant species from images.

  Analyze the provided plant image and extract its species, provide a confidence level (0-1), and any other relevant metadata.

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
