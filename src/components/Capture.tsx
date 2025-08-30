"use client";

import { useState, useRef, ChangeEvent } from "react";
import Image from "next/image";
import { Camera, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { analyzePlantImage } from "@/ai/flows/analyze-plant-image";
import { generatePlantSound } from "@/ai/flows/generate-plant-sound";
import type { AnalyzePlantImageOutput } from "@/ai/flows/analyze-plant-image";
import type { GeneratePlantSoundOutput } from "@/ai/flows/generate-plant-sound";
import { cn } from "@/lib/utils";
import SoundPlayer from "./SoundPlayer";

export default function Capture() {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalyzePlantImageOutput | null>(
    null
  );
  const [sound, setSound] = useState<GeneratePlantSoundOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const resetState = () => {
    setImage(null);
    setAnalysis(null);
    setSound(null);
    setIsLoading(false);
    setError(null);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      resetState();
      const reader = new FileReader();
      reader.onload = async (e) => {
        const dataUri = e.target?.result as string;
        setImage(dataUri);
        await handleGenerate(dataUri);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async (dataUri: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const analysisResult = await analyzePlantImage({ photoDataUri: dataUri });
      setAnalysis(analysisResult);

      const soundResult = await generatePlantSound({
        plantThought: analysisResult.plantThought,
      });
      setSound(soundResult);
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
      setError(errorMessage);
      toast({
        title: "Generation Failed",
        description: "Could not generate sound from the plant image. Please try another one.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const triggerFileSelect = () => fileInputRef.current?.click();

  if (image && sound && analysis) {
    return (
        <SoundPlayer 
            image={image}
            analysis={analysis}
            sound={sound}
            onReset={resetState}
        />
    )
  }

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        <div className="flex flex-col items-center justify-center space-y-6">
          <div
            className={cn(
              "relative w-full h-64 border-2 border-dashed rounded-lg flex items-center justify-center bg-muted/50 overflow-hidden",
              isLoading && "glowing-border"
            )}
          >
            {image ? (
              <>
                <Image
                  src={image}
                  alt="Uploaded plant"
                  fill
                  className={cn("object-cover", isLoading && "opacity-20")}
                  data-ai-hint="plant"
                />
                {isLoading && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/50 text-foreground z-10">
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                    <p className="mt-4 text-lg font-semibold">Analyzing plant...</p>
                    <p className="text-sm text-muted-foreground">This may take a moment.</p>
                  </div>
                )}
              </>
            ) : (
                <div className="text-center text-muted-foreground">
                    <Camera className="mx-auto h-12 w-12" />
                    <p className="mt-2">Upload a photo to begin</p>
                </div>
            )}
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/*"
            disabled={isLoading}
          />
          <Button
            onClick={triggerFileSelect}
            disabled={isLoading}
            size="lg"
            className="w-full"
          >
            <Camera className="mr-2 h-5 w-5" />
            {image ? "Try another plant" : "Select Photo"}
          </Button>
          {error && <p className="text-destructive text-sm text-center">{error}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
