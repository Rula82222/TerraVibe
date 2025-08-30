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
  plantThought: z
    .string()
    .describe("The thought from the plant's perspective to be converted to speech."),
});
export type GeneratePlantSoundInput = z.infer<
  typeof GeneratePlantSoundInputSchema
>;

const GeneratePlantSoundOutputSchema = z.object({
  audioDataUri: z.string().describe('The generated sound as a data URI.'),
});
export type GeneratePlantSoundOutput = z.infer<
  typeof GeneratePlantSoundOutputSchema
>;

export async function generatePlantSound(
  input: GeneratePlantSoundInput
): Promise<GeneratePlantSoundOutput> {
  return generatePlantSoundFlow(input);
}

const generatePlantSoundFlow = ai.defineFlow(
  {
    name: 'generatePlantSoundFlow',
    inputSchema: GeneratePlantSoundInputSchema,
    outputSchema: GeneratePlantSoundOutputSchema,
  },
  async input => {
    // Generate audio from the description using a TTS model.
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      prompt: input.plantThought,
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {voiceName: 'Algenib'},
          },
        },
      },
    });

    if (!media?.url) {
      throw new Error('Audio generation failed.');
    }

    // Convert PCM to WAV and return as a data URI
    const pcmData = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    const wavData = await toWav(pcmData);

    return {
      audioDataUri: `data:audio/wav;base64,${wavData}`,
    };
  }
);

// Helper function to convert raw PCM audio data to WAV format.
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: Buffer[] = [];
    writer.on('error', reject);
    writer.on('data', chunk => bufs.push(chunk));
    writer.on('end', () => resolve(Buffer.concat(bufs).toString('base64')));

    writer.write(pcmData);
    writer.end();
  });
}
