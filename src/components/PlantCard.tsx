"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Play, Pause } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Plant } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PlantCardProps {
  plant: Plant;
}

export default function PlantCard({ plant }: PlantCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      // Pause all other audio elements
      document.querySelectorAll('audio').forEach(a => a.pause());
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };
  
  if (audioRef.current) {
    audioRef.current.onpause = () => setIsPlaying(false);
    audioRef.current.onended = () => setIsPlaying(false);
  }


  return (
    <Card className="overflow-hidden group cursor-pointer transition-all hover:shadow-lg hover:scale-[1.02]">
      <CardHeader className="p-0 relative h-48">
        <Image
          src={plant.image}
          alt={plant.analysis.subject}
          fill
          className="object-cover"
          data-ai-hint="nature"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <CardTitle className="absolute bottom-2 left-4 text-white text-lg font-bold">
          {plant.analysis.subject}
        </CardTitle>
        <Button
            onClick={togglePlay}
            size="icon"
            className={cn(
                "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-accent/80 text-accent-foreground backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity",
                isPlaying && "opacity-100"
            )}
        >
            {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 ml-1" />}
        </Button>
      </CardHeader>
      <CardContent className="p-3">
        <p className="text-sm text-muted-foreground">
          Confidence: {(plant.analysis.confidence * 100).toFixed(0)}%
        </p>
        <audio ref={audioRef} src={plant.sound.audioDataUri} />
      </CardContent>
    </Card>
  );
}
