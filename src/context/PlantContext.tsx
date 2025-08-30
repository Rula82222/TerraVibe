"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import type { Plant } from "@/lib/types";

interface PlantContextType {
  plants: Plant[];
  addPlant: (plant: Plant) => void;
}

const PlantContext = createContext<PlantContextType | undefined>(undefined);

export const PlantProvider = ({ children }: { children: ReactNode }) => {
  const [plants, setPlants] = useState<Plant[]>([]);

  const addPlant = (plant: Plant) => {
    // Avoid adding duplicates
    if (!plants.some(p => p.id === plant.id)) {
      setPlants(prevPlants => [plant, ...prevPlants]);
    }
  };

  return (
    <PlantContext.Provider value={{ plants, addPlant }}>
      {children}
    </PlantContext.Provider>
  );
};

export const usePlant = () => {
  const context = useContext(PlantContext);
  if (context === undefined) {
    throw new Error("usePlant must be used within a PlantProvider");
  }
  return context;
};
