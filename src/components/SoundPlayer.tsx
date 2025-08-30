"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Play, Pause, Save, Share2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { usePlant } from "@/context/PlantContext";
import { useToast } from "@/hooks/use-toast";
import type { Plant } from "@/lib/types";

interface SoundPlayerProps extends Omit<Plant, 'id'> {
  onReset: () => void;
}

const WaveformVisualizer = ({ isPlaying }: { isPlaying: boolean }) => {
    const barCount = 30;
    return (
      <div className="flex items-center justify-center h-16 w-full space-x-1">
        {Array.from({ length: barCount }).map((_, i) => (
          <div
            key={i}
            className="w-1 bg-primary rounded-full"
            style={{
              height: isPlaying ? `${Math.random() * 80 + 20}%` : '10%',
              transition: 'height 0.2s ease-in-out',
              animation: isPlaying ? `wave 1.5s infinite ease-in-out` : 'none',
              animationDelay: `${i * 0.05}s`,
            }}
          />
        ))}
      </div>
    );
  };

export default function SoundPlayer({ image, analysis, sound, onReset }: SoundPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { addPlant } = usePlant();
  const { toast } = useToast();

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
        audio.onended = () => setIsPlaying(false);
    }
    return () => {
        if(audio) {
            audio.onended = null;
        }
    }
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSave = () => {
    const plantData: Plant = {
        id: new Date().toISOString(), // Simple unique ID
        image,
        analysis,
        sound,
    }
    addPlant(plantData);
    toast({
        title: "Saved!",
        description: `${analysis.species} has been added to your library.`,
    });
  }

  return (
    <Card className="w-full overflow-hidden">
      <CardHeader className="p-0">
        <div className="relative w-full h-64">
            <Image
            src={image}
            alt={analysis.species || "Plant"}
            fill
            className="object-cover"
            data-ai-hint="plant"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <CardTitle className="absolute bottom-4 left-4 text-2xl font-bold text-white">
                {analysis.species}
            </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <audio ref={audioRef} src={sound.audioDataUri} />
        <div className="flex items-center justify-center space-x-4">
          <Button onClick={togglePlay} size="icon" className="w-16 h-16 rounded-full">
            {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
          </Button>
        </div>
        <WaveformVisualizer isPlaying={isPlaying} />
        <p className="text-sm text-muted-foreground text-center">
            Confidence: {(analysis.confidence * 100).toFixed(0)}%
        </p>
      </CardContent>
      <CardFooter className="grid grid-cols-3 gap-2">
        <Button variant="outline" onClick={handleSave}><Save className="mr-2 h-4 w-4" /> Save</Button>
        <Button variant="outline"><Share2 className="mr-2 h-4 w-4" /> Share</Button>
        <Button variant="secondary" onClick={onReset}><RefreshCw className="mr-2 h-4 w-4" /> New</Button>
      </CardFooter>
    </Card>
  );
}
