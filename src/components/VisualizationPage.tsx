"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, Loader2 } from "lucide-react";
import { PolandMap } from "./PolandMap";
import { Timeline } from "./Timeline";
import { NarratorControls } from "./NarratorControls";
import { RealHistoryPanel } from "./RealHistoryPanel";
import type { HistoryScenario } from "../lib/types";

interface VisualizationPageProps {
  scenario: HistoryScenario;
  onBack: () => void;
}

export function VisualizationPage({ scenario, onBack }: VisualizationPageProps) {
  const [currentEventIndex, setCurrentEventIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showRealHistory, setShowRealHistory] = useState(false);

  const events = scenario.alternative.timeline;

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying && currentEventIndex < events.length - 1) {
      // Auto-advance every 8 seconds when playing
      interval = setInterval(() => {
        setCurrentEventIndex(prev => {
          if (prev < events.length - 1) {
            return prev + 1;
          } else {
            setIsPlaying(false);
            return prev;
          }
        });
      }, 8000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentEventIndex, events.length]);

  useEffect(() => {
    // Show real history panel after completing the alternative timeline
    if (currentEventIndex === events.length - 1 && !isPlaying) {
      setTimeout(() => {
        setShowRealHistory(true);
      }, 2000);
    }
  }, [currentEventIndex, events.length, isPlaying]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (currentEventIndex < events.length - 1) {
      setCurrentEventIndex(currentEventIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentEventIndex > 0) {
      setCurrentEventIndex(currentEventIndex - 1);
      setShowRealHistory(false);
    }
  };

  const handleEventClick = (index: number) => {
    setCurrentEventIndex(index);
    setIsPlaying(false);
    setShowRealHistory(false);
  };

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <motion.header
        className="border-b border-gray-200 bg-white"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.button
              onClick={onBack}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>
            <div>
              <h1 className="text-sm text-gray-900">
                {scenario.alternative.scenario_title}
              </h1>
              <p className="text-xs text-gray-500">
                Alternatywna historia Polski
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1 bg-gray-100 rounded text-xs text-gray-600">
              {events.length} wydarzeń
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left sidebar - Timeline */}
        <motion.div
          className="w-80 flex-shrink-0"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Timeline
            events={events}
            activeEventIndex={currentEventIndex}
            onEventClick={handleEventClick}
          />
        </motion.div>

        {/* Right side - Map and content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Map */}
          <motion.div
            className="flex-1 p-6"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <PolandMap
              events={events}
              activeEventIndex={currentEventIndex}
              onEventClick={handleEventClick}
            />
          </motion.div>

          {/* Narrator controls */}
          <NarratorControls
            currentEventIndex={currentEventIndex}
            totalEvents={events.length}
            isPlaying={isPlaying}
            onPlayPause={handlePlayPause}
            onNext={handleNext}
            onPrevious={handlePrevious}
          />

          {/* Real history panel */}
          <AnimatePresence>
            {showRealHistory && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.5 }}
                className="overflow-y-auto max-h-[50vh]"
              >
                <RealHistoryPanel realHistory={scenario.real} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Current event narration overlay */}
      <AnimatePresence>
        {isPlaying && events[currentEventIndex] && (
          <motion.div
            className="fixed bottom-24 left-1/2 transform -translate-x-1/2 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
          >
            <div className="bg-black/90 backdrop-blur-xl text-white p-6 rounded-2xl shadow-2xl border border-white/10">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                </div>
                <div>
                  <div className="text-xs text-white/50 mb-2">
                    {events[currentEventIndex].year} • {events[currentEventIndex].location_name}
                  </div>
                  <h3 className="text-sm mb-2">{events[currentEventIndex].title}</h3>
                  <p className="text-sm text-white/80 leading-relaxed">
                    {events[currentEventIndex].narration_text}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}