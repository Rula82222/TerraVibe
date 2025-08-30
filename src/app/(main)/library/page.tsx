"use client";

import { usePlant } from "@/context/PlantContext";
import PlantCard from "@/components/PlantCard";
import { Leaf } from "lucide-react";
import { Logo } from "@/components/icons";

export default function LibraryPage() {
  const { plants } = usePlant();

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <header className="flex items-center gap-2 mb-8">
        <Logo className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-bold font-headline text-primary">
          Your Library
        </h1>
      </header>
      
      {plants.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {plants.map((plant) => (
            <PlantCard key={plant.id} plant={plant} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-96 border-2 border-dashed rounded-lg">
            <Leaf className="w-16 h-16 mb-4" />
            <h2 className="text-xl font-semibold text-foreground">Your library is empty</h2>
            <p className="mt-2">Capture something from nature to start your collection.</p>
        </div>
      )}
    </div>
  );
}
