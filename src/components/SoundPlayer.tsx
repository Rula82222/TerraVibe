"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { Play, Pause, Save, MessageCircle, RefreshCw, Bot, User, Send, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePlant } from "@/context/PlantContext";
import { useToast } from "@/hooks/use-toast";
import type { Plant } from "@/lib/types";
import { chatWithPlant } from "@/ai/flows/chat-with-plant";
import type { ChatWithPlantInput } from "@/ai/flows/chat-with-plant";

interface SoundPlayerProps extends Omit<Plant, 'id'> {
  onReset: () => void;
}

interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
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
              animationName: isPlaying ? 'wave' : 'none',
              animationDuration: '1.5s',
              animationIterationCount: 'infinite',
              animationTimingFunction: 'ease-in-out',
              animationDelay: `${i * 0.05}s`,
            }}
          />
        ))}
      </div>
    );
  };

const ChatDialog = ({ open, onOpenChange, plantInfo, photoDataUri }: { open: boolean, onOpenChange: (open: boolean) => void, plantInfo: Plant['analysis'], photoDataUri: string }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if(open) {
            setMessages([{ role: 'assistant', content: `Hello! I'm a ${plantInfo.species}. What would you like to know about me?` }]);
            setInput('');
        }
    }, [open, plantInfo.species]);

    const scrollToBottom = () => {
        setTimeout(() => {
            if (scrollAreaRef.current) {
                const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
                if (viewport) {
                    viewport.scrollTop = viewport.scrollHeight;
                }
            }
        }, 100);
    }

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const newMessages: ChatMessage[] = [...messages, { role: 'user', content: input }];
        setMessages(newMessages);
        setInput('');
        setIsLoading(true);
        scrollToBottom();
        
        try {
            const chatHistory = newMessages.map(m => `${m.role}: ${m.content}`).join('\n');
            const chatInput: ChatWithPlantInput = {
                photoDataUri,
                plantSpecies: plantInfo.species,
                chatHistory,
                userQuery: input
            }
            const response = await chatWithPlant(chatInput);
            setMessages(prev => [...prev, { role: 'assistant', content: response.response }]);
        } catch (error) {
            console.error("Chat error:", error);
            setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble thinking right now." }]);
        } finally {
            setIsLoading(false);
            scrollToBottom();
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] flex flex-col h-[80vh]">
                <DialogHeader>
                    <DialogTitle>Chat with {plantInfo.species}</DialogTitle>
                </DialogHeader>
                <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
                    <div className="space-y-4">
                        {messages.map((message, index) => (
                            <div key={index} className={`flex items-start gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}>
                                {message.role === 'assistant' && <Bot className="w-6 h-6 text-primary flex-shrink-0" />}
                                <div className={`p-3 rounded-lg max-w-xs ${message.role === 'assistant' ? 'bg-muted' : 'bg-primary text-primary-foreground'}`}>
                                    <p className="text-sm">{message.content}</p>
                                </div>
                                {message.role === 'user' && <User className="w-6 h-6 flex-shrink-0" />}
                            </div>
                        ))}
                        {isLoading && (
                             <div className="flex items-start gap-3">
                                <Bot className="w-6 h-6 text-primary flex-shrink-0" />
                                <div className="p-3 rounded-lg max-w-xs bg-muted">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                </div>
                            </div>
                        )}
                    </div>
                </ScrollArea>
                <DialogFooter>
                    <div className="flex w-full space-x-2">
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder="Ask about your plant..."
                            disabled={isLoading}
                        />
                        <Button onClick={handleSend} disabled={isLoading}>
                            <Send className="h-4 w-4" />
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default function SoundPlayer({ image, analysis, sound, onReset }: SoundPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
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
    <>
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
            <div className="text-center p-4 bg-muted rounded-lg">
                <p className="text-sm font-medium text-foreground">Plant's Thoughts:</p>
                <p className="italic text-muted-foreground">"{analysis.plantThought}"</p>
            </div>

            <audio ref={audioRef} src={sound.audioDataUri} />
            <div className="flex items-center justify-center space-x-4">
            <Button onClick={togglePlay} size="icon" className="w-16 h-16 rounded-full">
                {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8 ml-1" />}
            </Button>
            </div>
            <WaveformVisualizer isPlaying={isPlaying} />
            <p className="text-sm text-muted-foreground text-center">
                Confidence: {(analysis.confidence * 100).toFixed(0)}%
            </p>
        </CardContent>
        <CardFooter className="grid grid-cols-3 gap-2">
            <Button variant="outline" onClick={handleSave}><Save className="mr-2 h-4 w-4" /> Save</Button>
            <Button variant="outline" onClick={() => setIsChatOpen(true)}><MessageCircle className="mr-2 h-4 w-4" /> Chat</Button>
            <Button variant="secondary" onClick={onReset}><RefreshCw className="mr-2 h-4 w-4" /> New</Button>
        </CardFooter>
        </Card>
        <ChatDialog 
            open={isChatOpen}
            onOpenChange={setIsChatOpen}
            plantInfo={analysis}
            photoDataUri={image}
        />
    </>
  );
}
