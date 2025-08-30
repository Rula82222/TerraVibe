import type { AnalyzeNatureImageOutput } from '@/ai/flows/analyze-nature-image';
import type { GeneratePlantSoundOutput } from '@/ai/flows/generate-plant-sound';

export interface Plant {
  id: string;
  image: string; // data URI
  analysis: AnalyzeNatureImageOutput;
  sound: GeneratePlantSoundOutput;
}
