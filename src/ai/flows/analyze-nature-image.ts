'use server';

/**
 * @fileOverview Analyzes an image of a natural object to identify it, assess its health, and generate a thought from its perspective.
 *
 * - analyzeNatureImage - A function that handles the image analysis process.
 * - AnalyzeNatureImageInput - The input type for the analyzeNatureImage function.
 * - AnalyzeNatureImageOutput - The return type for the analyzeNatureImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeNatureImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a natural object, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeNatureImageInput = z.infer<typeof AnalyzeNatureImageInputSchema>;

const AnalyzeNatureImageOutputSchema = z.object({
  subject: z.string().describe('The identified subject of the image (e.g., "Monstera Deliciosa", "Dry Soil", "Flowing River").'),
  confidence: z
    .number()
    .describe('The confidence level of the subject identification (0-1).'),
  isHealthy: z.boolean().describe('Whether the subject appears to be healthy or in a good state (e.g., not polluted, not withered).'),
  subjectThought: z
    .string()
    .describe(
      "A short thought from the subject's perspective, reflecting its current state (e.g., 'I feel great today!' or 'I'm feeling a bit thirsty...')."
    ),
});
export type AnalyzeNatureImageOutput = z.infer<typeof AnalyzeNatureImageOutputSchema>;

export async function analyzeNatureImage(input: AnalyzeNatureImageInput): Promise<AnalyzeNatureImageOutput> {
  return analyzeNatureImageFlow(input);
}

const analyzeNatureImagePrompt = ai.definePrompt({
  name: 'analyzeNatureImagePrompt',
  input: {schema: AnalyzeNatureImageInputSchema},
  output: {schema: AnalyzeNatureImageOutputSchema},
  prompt: `You are a wise and ancient spirit of nature. You can understand the feelings of any natural element from a picture.

  Analyze the provided image.
  1. Identify the primary natural subject (e.g., a specific plant species, 'river', 'soil', 'stone'). Provide your confidence level (0-1).
  2. Determine if the subject is in a healthy, natural state. Look for signs of distress like pollution, dryness, wilting, discoloration, etc.
  3. Based on its state, generate a short thought or feeling from the subject's perspective, written in the first person. For example, if it's a dry riverbed, it might say, "I long for the rain to flow through me again." If it's a vibrant flower, it might say, "Feeling fabulous in the sunshine today!"

  Image: {{media url=photoDataUri}}
  `,
});

const analyzeNatureImageFlow = ai.defineFlow(
  {
    name: 'analyzeNatureImageFlow',
    inputSchema: AnalyzeNatureImageInputSchema,
    outputSchema: AnalyzeNatureImageOutputSchema,
  },
  async input => {
    const {output} = await analyzeNatureImagePrompt(input);
    return output!;
  }
);
