"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, Play, Pause, SkipForward, SkipBack, TrendingUp, AlertTriangle, Volume2, VolumeX } from "lucide-react";
import type { FutureScenario } from "../lib/types";
import { cn } from "../lib/utils";
import { CesiumPolandMap } from "./CesiumPolandMap";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import { Lightbulb } from "lucide-react";

interface FutureVisualizationPageProps {
  scenario: FutureScenario;
  onBack: () => void;
}

export function FutureVisualizationPage({ scenario, onBack }: FutureVisualizationPageProps) {
  const [currentScenarioView, setCurrentScenarioView] = useState<"base" | "alternative">("base");
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false); // DISABLED auto-play - user must click PLAY button
  const [hasStarted, setHasStarted] = useState(false); // Track if user clicked "Rozpocznij"
  const [showUncertainty, setShowUncertainty] = useState(false);
  const [isMuted, setIsMuted] = useState(false); // Changed to false - auto-play narrator
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isNarrationPlaying, setIsNarrationPlaying] = useState(false);
  const [hasNarrationStarted, setHasNarrationStarted] = useState(false); // Track if narration has started for current event
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Validate scenario structure - show error if corrupted
  if (!scenario.base_scenario?.timeline || !scenario.alternative_scenario?.timeline) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-black text-white">
        <div className="text-center space-y-4 max-w-md">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl">Uszkodzony scenariusz</h2>
          <p className="text-white/60 text-sm">
            Ten scenariusz został nieprawidłowo zapisany i nie zawiera wymaganych danych (timeline). 
            Spróbuj wygenerować nowy scenariusz.
          </p>
          <button
            onClick={onBack}
            className="mt-6 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
          >
            Powrót do strony głównej
          </button>
        </div>
      </div>
    );
  }

  const currentTimeline = currentScenarioView === "base" 
    ? scenario.base_scenario.timeline 
    : scenario.alternative_scenario.timeline;

  const currentEvent = currentTimeline[currentEventIndex];

  // Setup audio element and event listeners
  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    // Event listeners for audio playback
    const handlePlay = () => {
      console.log("🎵 Audio event: play");
      setIsNarrationPlaying(true);
    };

    const handleEnded = () => {
      console.log("✅ Audio event: ended - narrator zakończył czytanie");
      setIsNarrationPlaying(false); // This will trigger auto-advance
    };

    const handlePause = () => {
      console.log("⏸️ Audio event: pause");
      // Don't set to false on pause - only on ended
    };

    const handleError = (e: Event) => {
      console.error("❌ Audio event: error", e);
      setIsNarrationPlaying(false);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
    };
  }, []);

  // Generate and play narration for current event
  const playNarration = async () => {
    if (!currentEvent.narration_text) return;

    try {
      setIsGeneratingAudio(true);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a8ca3b70/generate-narration`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            text: currentEvent.narration_text,
            eventIndex: currentEventIndex,
          }),
        }
      );

      const data = await response.json();
      
      if (data.audioUrl) {
        setAudioUrl(data.audioUrl);
        setIsMuted(false);
        
        console.log(`🎵 Audio URL otrzymany, rozpoczynam odtwarzanie...`);
        
        // Play audio
        if (audioRef.current) {
          audioRef.current.src = data.audioUrl;
          audioRef.current.play()
            .then(() => {
              console.log("▶️ Narrator rozpoczął czytanie");
              setHasNarrationStarted(true);
            })
            .catch(err => {
              console.error("❌ Błąd odtwarzania audio:", err);
              setIsNarrationPlaying(false); // Failed to play - allow advance
            });
        }
      } else {
        console.warn("⚠️ Brak URL audio:", data.message);
        setIsNarrationPlaying(false); // No audio - allow advance
      }
    } catch (error) {
      console.error("Error generating narration:", error);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  // Stop audio
  const stopNarration = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.src = ""; // Clear source to prevent interruption errors
    }
    setAudioUrl(null);
    setIsMuted(true);
    setIsNarrationPlaying(false);
    setHasNarrationStarted(false);
  };

  // Reset narration state when event changes
  useEffect(() => {
    console.log(`\n🔄 === ZMIANA WYDARZENIA ===`);
    console.log(`Nowe wydarzenie: ${currentEventIndex + 1}/${currentTimeline.length}`);
    console.log(`isPlaying: ${isPlaying}, isMuted: ${isMuted}`);
    
    // Stop previous audio but DON'T reset isNarrationPlaying yet
    // playNarration will set it to true, audio.onended will set to false
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    
    setIsGeneratingAudio(false);
    setHasNarrationStarted(false); // Reset - narration hasn't started for this event yet
    
    // Don't reset isNarrationPlaying here - causes race condition!
    // It will be set by audio event handlers
    
  }, [currentEventIndex, currentTimeline.length, isPlaying, isMuted]);

  // Auto-play narration when event changes and not muted
  useEffect(() => {
    // Only play narration if user clicked PLAY button
    if (!isMuted && currentEvent && isPlaying) {
      console.log(`🎙️ Rozpoczynam narrację dla wydarzenia ${currentEventIndex + 1}/${currentTimeline.length}`);
      playNarration();
    } else if (isMuted) {
      console.log(`🔇 Narrator wyłączony dla wydarzenia ${currentEventIndex + 1}/${currentTimeline.length}`);
    } else if (!isPlaying) {
      console.log(`⏸️ Auto-play wyłączony - czekam na kliknięcie PLAY`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentEventIndex, isMuted, isPlaying]);

  // Auto-advance when playing - wait for narration to finish then advance
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    
    if (isPlaying && currentEventIndex < currentTimeline.length - 1) {
      // If narrator is enabled, check narration state
      if (!isMuted) {
        // If narration is still playing, DON'T advance yet
        if (isNarrationPlaying) {
          console.log("⏸️ Narrator mówi, czekam na zakończenie...");
          return; // Exit early - narrator is speaking
        }
        
        // If narration hasn't started yet for this event, DON'T set timeout
        // This prevents race condition where timeout is set before narrator starts
        if (!hasNarrationStarted) {
          console.log("⏳ Czekam aż narrator zacznie czytać...");
          return; // Exit early - narrator hasn't started yet
        }
        
        // If we're here, narrator has finished (started and stopped)
        console.log("✅ Narrator skończył - ustawiam timer do następnego wydarzenia...");
        
        const delayMs = 1500; // 1.5s pause after narration ends (2x szybciej)
        
        console.log(`⏱️ Ustawiam timer na ${delayMs/1000}s do następnego wydarzenia...`);
        
        timeout = setTimeout(() => {
          console.log("➡️ Auto-advance: przechodzę do następnego wydarzenia");
          setCurrentEventIndex(prev => {
            if (prev < currentTimeline.length - 1) {
              return prev + 1;
            } else {
              setIsPlaying(false);
              console.log("🏁 Koniec timeline - zatrzymuję auto-play");
              return prev;
            }
          });
        }, delayMs);
      } else {
        // Narrator disabled - advance after 5s (2x szybciej)
        const delayMs = 5000;
        
        console.log(`⏱️ Ustawiam timer na ${delayMs/1000}s do następnego wydarzenia (bez narratora)...`);
        
        timeout = setTimeout(() => {
          console.log("➡️ Auto-advance: przechodzę do następnego wydarzenia");
          setCurrentEventIndex(prev => {
            if (prev < currentTimeline.length - 1) {
              return prev + 1;
            } else {
              setIsPlaying(false);
              console.log("🏁 Koniec timeline - zatrzymuję auto-play");
              return prev;
            }
          });
        }, delayMs);
      }
    }

    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [isPlaying, currentEventIndex, currentTimeline.length, isMuted, isNarrationPlaying, hasNarrationStarted]);

  const handlePlayPause = () => {
    // If not started yet, clicking PLAY should start the presentation (same as "Rozpocznij")
    if (!hasStarted) {
      setHasStarted(true);
      setIsPlaying(true);
      console.log("🚀 PLAY - użytkownik kliknął START (przez przycisk PLAY)!");
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handleNext = () => {
    if (currentEventIndex < currentTimeline.length - 1) {
      setCurrentEventIndex(currentEventIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentEventIndex > 0) {
      setCurrentEventIndex(currentEventIndex - 1);
    }
  };

  const handleScenarioSwitch = (view: "base" | "alternative") => {
    setCurrentScenarioView(view);
    setCurrentEventIndex(0);
    setIsPlaying(false);
  };

  return (
    <div className="h-screen w-full flex bg-black text-white overflow-hidden">
      {/* LEFT PANEL - Scenario Details & Timeline (SCROLLABLE) - 35% */}
      <div className="w-[35%] flex-shrink-0 border-r border-white/10 bg-black/50 backdrop-blur-sm flex flex-col overflow-hidden">
        {/* Header - FIXED */}
        <div className="flex-shrink-0 p-6 border-b border-white/10">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-white/60 hover:text-white transition-colors mb-4"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="text-sm">Powrót</span>
          </button>

          <h1 className="text-xl font-medium mb-2">{scenario.scenario_title}</h1>
          <p className="text-sm text-white/50">{scenario.time_horizon}</p>
        </div>

        {/* Scenario tabs - COMPACT at top */}
        <div className="flex-shrink-0 flex border-b border-white/10">
          <button
            onClick={() => handleScenarioSwitch("base")}
            className={cn(
              "flex-1 p-3 transition-all text-sm font-medium flex items-center gap-2 justify-center border-b-2",
              currentScenarioView === "base"
                ? "border-green-500 text-green-300 bg-green-500/10"
                : "border-transparent text-white/40 hover:text-white/60 hover:bg-white/5"
            )}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Scenariusz pozytywny</span>
          </button>
          <button
            onClick={() => handleScenarioSwitch("alternative")}
            className={cn(
              "flex-1 p-3 transition-all text-sm font-medium flex items-center gap-2 justify-center border-b-2",
              currentScenarioView === "alternative"
                ? "border-red-500 text-red-300 bg-red-500/10"
                : "border-transparent text-white/40 hover:text-white/60 hover:bg-white/5"
            )}
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Scenariusz negatywny</span>
          </button>
        </div>

        {/* SCROLLABLE CONTENT */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="p-6 space-y-6">
            {/* Event details */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentEventIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Event header */}
                <div>
                  <div className="text-sm text-white/50 mb-2">
                    Punkt {currentEventIndex + 1} z {currentTimeline.length}
                  </div>
                  <h2 className="text-2xl mb-2">{currentEvent.title}</h2>
                  <div className="text-lg text-white/70">{currentEvent.year}</div>
                </div>

                {/* Event description */}
                <div className="space-y-3">
                  <div className="text-sm text-white/80 leading-relaxed">
                    {currentEvent.description}
                  </div>
                  
                  {/* Pregenerated Event Image */}
                  {currentEvent.image_url && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4 }}
                      className="relative w-full aspect-video rounded-lg overflow-hidden border border-white/10"
                    >
                      <img 
                        src={currentEvent.image_url} 
                        alt={currentEvent.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-xs text-white/70 border border-white/20">
                        AI Generated
                      </div>
                    </motion.div>
                  )}
                  
                  {/* Narration text */}
                  <div className={cn(
                    "p-4 rounded-lg border transition-all",
                    isNarrationPlaying
                      ? "bg-green-500/10 border-green-500/30"
                      : "bg-white/5 border-white/10"
                  )}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="text-xs text-white/50">Narracja:</div>
                      {isNarrationPlaying && (
                        <div className="flex items-center gap-1">
                          <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                          <span className="text-xs text-green-400">Czytam...</span>
                        </div>
                      )}
                    </div>
                    <div className="text-sm text-white/90 italic">
                      "{currentEvent.narration_text}"
                    </div>
                  </div>
                </div>

                {/* Impact indicators */}
                <div className="space-y-3">
                  <div className="text-sm text-white/70 mb-3 font-medium">Wpływ na:</div>
                  <div className="space-y-2">
                    {Object.entries(currentEvent.impact).map(([key, value]) => (
                      <div key={key} className="space-y-1">
                        <div className="text-sm text-white/80 font-medium">
                          {key === 'economy' ? 'Gospodarkę' : key === 'society' ? 'Społeczeństwo' : key === 'politics' ? 'Politykę' : 'Środowisko'}
                        </div>
                        <div className="text-sm text-white/60 leading-relaxed pl-3 border-l-2 border-white/20">
                          {value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendations for Atlantis */}
                {(currentScenarioView === "base" ? scenario.base_scenario?.recommendations : scenario.alternative_scenario?.recommendations) && (
                  <div className="space-y-3 p-4 bg-white/[0.02] border border-white/10 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-white/70 font-medium">
                      <Lightbulb className="w-4 h-4" />
                      <span>Rekomendacje dla państwa Atlantis:</span>
                    </div>
                    <div className="space-y-2">
                      {(currentScenarioView === "base" ? scenario.base_scenario?.recommendations : scenario.alternative_scenario?.recommendations)?.map((recommendation, idx) => (
                        <div key={idx} className="flex gap-2">
                          <div className={cn(
                            "flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] mt-0.5",
                            currentScenarioView === "base"
                              ? "bg-green-500/20 text-green-300"
                              : "bg-red-500/20 text-red-300"
                          )}>
                            {idx + 1}
                          </div>
                          <div className="text-sm text-white/70 leading-relaxed">
                            {recommendation}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Regions affected */}
                {currentEvent.region_tags && currentEvent.region_tags.length > 0 && (
                  <div>
                    <div className="text-sm text-white/50 mb-2">Aktywne regiony na mapie:</div>
                    <div className="flex flex-wrap gap-2">
                      {currentEvent.region_tags.map((region, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ 
                            scale: [1, 1.05, 1],
                            opacity: 1,
                          }}
                          transition={{
                            scale: {
                              duration: 1.5,
                              repeat: Infinity,
                              ease: "easeInOut"
                            },
                            opacity: { duration: 0.3 }
                          }}
                          className={cn(
                            "px-3 py-1 rounded-full text-xs border-2",
                            currentScenarioView === "base"
                              ? "bg-green-500/20 border-green-500/50 text-green-300"
                              : "bg-red-500/20 border-red-500/50 text-red-300"
                          )}
                        >
                          {region}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL - Map and timeline */}
      <div className="flex-1 flex flex-col">
        {/* Cesium 3D Map */}
        <div className="flex-1 relative">
          <CesiumPolandMap
            currentEvent={currentEvent}
            regions={scenario.map_layers?.regions || []}
            scenarioView={currentScenarioView}
          />
          
          {/* START BUTTON - overlay na mapie */}
          <AnimatePresence>
            {!hasStarted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4 }}
                className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-20"
              >
                <div className="text-center space-y-6">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-3"
                  >
                    <h2 className="text-3xl">Gotowy na podróż przez przyszłość?</h2>
                    <p className="text-white/70 text-lg">
                      Odkryj {currentTimeline.length} wydarzeń kształtujących świat do 2050 roku
                    </p>
                  </motion.div>
                  
                  <motion.button
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setHasStarted(true);
                      setIsPlaying(true);
                      console.log("🚀 ROZPOCZNIJ - użytkownik kliknął START!");
                    }}
                    className="flex items-center gap-3 px-8 py-4 bg-white text-black rounded-xl text-xl hover:bg-white/90 transition-all shadow-2xl border-2 border-white/20 mx-auto"
                  >
                    <Play className="w-6 h-6 fill-current" />
                    <span>Rozpocznij</span>
                  </motion.button>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-sm text-white/50 flex items-center gap-2 justify-center"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Z narratorem głosowym</span>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Timeline */}
        <div className="border-t border-white/10 p-4 bg-black/50 backdrop-blur-sm">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={handlePrevious}
              disabled={currentEventIndex === 0}
              className="p-2 hover:bg-white/5 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            
            <button
              onClick={handlePlayPause}
              className={cn(
                "p-3 rounded-lg transition-all",
                isPlaying 
                  ? "bg-green-500/20 hover:bg-green-500/30 border border-green-500/50" 
                  : "bg-white/10 hover:bg-white/20"
              )}
            >
              {isPlaying ? <Pause className="w-4 h-4 text-green-300" /> : <Play className="w-4 h-4" />}
            </button>
            
            {isPlaying && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-xs text-green-300 flex items-center gap-1"
              >
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Auto-play
              </motion.div>
            )}

            <button
              onClick={handleNext}
              disabled={currentEventIndex === currentTimeline.length - 1}
              className="p-2 hover:bg-white/5 rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <div className="flex-1 flex items-center gap-2">
              {currentTimeline.map((event, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentEventIndex(idx)}
                  className={cn(
                    "flex-1 h-1 rounded-full transition-all",
                    idx === currentEventIndex
                      ? "bg-white"
                      : idx < currentEventIndex
                      ? "bg-white/50"
                      : "bg-white/10"
                  )}
                />
              ))}
            </div>
          </div>

          {/* Timeline years */}
          <div className="flex justify-between text-xs text-white/50">
            {currentTimeline.map((event, idx) => (
              <div key={idx} className="text-center">
                {event.year}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Uncertainty panel */}
      <AnimatePresence>
        {showUncertainty && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute bottom-0 left-0 right-0 bg-black/95 backdrop-blur-xl border-t border-amber-500/30 p-6 z-20"
          >
            <div className="max-w-4xl mx-auto space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-400" />
                  <h3 className="text-lg">Ocena niepewności</h3>
                </div>
                <button
                  onClick={() => setShowUncertainty(false)}
                  className="text-white/50 hover:text-white transition-colors"
                >
                  Zamknij
                </button>
              </div>

              <div className="text-sm text-white/70 leading-relaxed">
                {scenario.uncertainty.confidence_comment}
              </div>

              <div className="space-y-2">
                <div className="text-sm text-white/50">Główne ryzyka globalne:</div>
                <ul className="space-y-1">
                  {scenario.uncertainty.global_risks.map((risk, idx) => (
                    <li key={idx} className="text-sm text-white/70 pl-4 relative before:content-['•'] before:absolute before:left-0">
                      {risk}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="text-xs text-white/40 italic border-t border-white/10 pt-4">
                {scenario.disclaimer}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}