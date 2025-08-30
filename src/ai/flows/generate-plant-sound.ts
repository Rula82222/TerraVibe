'use server';

/**
 * @fileOverview Generates a unique sound or melody based on a plant's characteristics.
 *
 * - generatePlantSound - A function that handles the plant sound generation process.
 * - GeneratePlantSoundInput - The input type for the generatePlantSound function.
 * - GeneratePlantSoundOutput - The return type for the generatePlantSound function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const GeneratePlantSoundInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of a plant, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
  plantDescription: z.string().optional().describe('Optional description of the plant.'),
});
export type GeneratePlantSoundInput = z.infer<typeof GeneratePlantSoundInputSchema>;

const GeneratePlantSoundOutputSchema = z.object({
  audioDataUri: z.string().describe('The generated sound as a data URI.'),
});
export type GeneratePlantSoundOutput = z.infer<typeof GeneratePlantSoundOutputSchema>;

export async function generatePlantSound(input: GeneratePlantSoundInput): Promise<GeneratePlantSoundOutput> {
  return generatePlantSoundFlow(input);
}

const plantSoundPrompt = ai.definePrompt({
  name: 'plantSoundPrompt',
  input: {schema: GeneratePlantSoundInputSchema},
  output: {schema: GeneratePlantSoundOutputSchema},
  prompt: `You are an AI that generates unique sounds or melodies based on plant characteristics.

  Analyze the following information about the plant:
  {% if plantDescription %}Description: {{{plantDescription}}}{% endif %}
  Photo: {{media url=photoDataUri}}

  Based on these characteristics, create a short description of the sound to generate. The sound should represent the plant's characteristics (e.g., type, color, shape, size, etc.).
  Also take into account the users instructions, they want a unique sound or melody based on the plant's characteristics, so they can explore the sonic representation of nature.

  Respond with a description of the sound. Do not generate the audio yourself, just describe the sound.`,
});

const ttsPrompt = ai.definePrompt({
    name: 'ttsPrompt',
    input: {schema: z.object({soundDescription: z.string()})},
    output: {schema: z.object({audioDataUri: z.string()})},
    prompt: `You are an AI that generates audio from a description.
    Generate audio from the following description: {{{soundDescription}}}.
    Respond with the generated audio in base64 format as a data URI.`
});

const generatePlantSoundFlow = ai.defineFlow(
  {
    name: 'generatePlantSoundFlow',
    inputSchema: GeneratePlantSoundInputSchema,
    outputSchema: GeneratePlantSoundOutputSchema,
  },
  async input => {
    const {output: plantSoundDescription} = await plantSoundPrompt(input);
    const {output} = await ttsPrompt({
        soundDescription: plantSoundDescription!.text,
    });

    return {
      audioDataUri: output!.audioDataUri,
    };
  }
);
