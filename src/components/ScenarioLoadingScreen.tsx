"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { SpiralAnimation } from "./ui/spiral-animation";

interface LoadingStage {
  text: string;
  duration: number;
}

const stages: LoadingStage[] = [
  { text: "Inicjalizuję system analizy przyszłości...", duration: 1600 },
  { text: "Rozpoznaję kluczowe zmienne geopolityczne...", duration: 1900 },
  { text: "Przetwarzam trendy ekonomiczne i społeczne...", duration: 2100 },
  { text: "Badam wpływy technologiczne i środowiskowe...", duration: 2000 },
  { text: "Modeluję łańcuchy przyczynowo-skutkowe...", duration: 2200 },
  { text: "Symuluję rozwój wydarzeń w czasie...", duration: 1800 },
  { text: "Identyfikuję punkty bifurkacji i ryzyka...", duration: 1900 },
  { text: "Generuję scenariusz pozytywny dla Atlantis...", duration: 2000 },
  { text: "Konstruuję scenariusz negatywny dla Atlantis...", duration: 2100 },
  { text: "Oceniam niepewność predykcji...", duration: 1700 },
  { text: "Mapuję wpływy regionalne i globalne...", duration: 1900 },
  { text: "Przygotowuję wizualizację danych...", duration: 1600 },
  { text: "Weryfikuję spójność scenariuszy...", duration: 1500 },
  { text: "Kompletuje analizę przyszłości...", duration: 1400 },
];

interface ScenarioLoadingScreenProps {
  onComplete?: () => void;
}

export function ScenarioLoadingScreen({ onComplete }: ScenarioLoadingScreenProps) {
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let stageTimer: NodeJS.Timeout;
    let progressInterval: NodeJS.Timeout;

    const runStages = async () => {
      for (let i = 0; i < stages.length; i++) {
        setCurrentStageIndex(i);
        setProgress(0);

        // Animate progress bar
        const stage = stages[i];
        const progressSteps = 100;
        const progressIncrement = 100 / progressSteps;
        const progressDelay = stage.duration / progressSteps;

        progressInterval = setInterval(() => {
          setProgress((prev) => {
            if (prev >= 100) {
              clearInterval(progressInterval);
              return 100;
            }
            return prev + progressIncrement;
          });
        }, progressDelay);

        // Wait for stage to complete
        await new Promise((resolve) => {
          stageTimer = setTimeout(resolve, stage.duration);
        });

        clearInterval(progressInterval);
        setProgress(100);
      }

      // All stages complete
      if (onComplete) {
        setTimeout(onComplete, 500);
      }
    };

    runStages();

    return () => {
      clearTimeout(stageTimer);
      clearInterval(progressInterval);
    };
  }, [onComplete]);

  const currentStage = stages[currentStageIndex];
  const totalProgress = ((currentStageIndex + progress / 100) / stages.length) * 100;

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden bg-black z-50">
      {/* Spiral Animation Background */}
      <div className="absolute inset-0">
        <SpiralAnimation />
      </div>

      {/* Loading Content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="z-10 text-center space-y-8 max-w-2xl px-6">
          {/* Main Title */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-2xl text-white/90">
              Tworzenie scenariusza przyszłości
            </h1>
          </motion.div>

          {/* Current Stage - Only Text */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStageIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5 }}
              className="space-y-4"
            >
              <p className="text-lg text-white/70">
                {currentStage.text}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}