import type { AnalyzePlantImageOutput } from '@/ai/flows/analyze-plant-image';
import type { GeneratePlantSoundOutput } from '@/ai/flows/generate-plant-sound';

export interface Plant {
  id: string;
  image: string; // data URI
  analysis: AnalyzePlantImageOutput;
  sound: GeneratePlantSoundOutput;
}
