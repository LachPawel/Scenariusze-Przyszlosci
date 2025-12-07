"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Clock, MapPin } from "lucide-react";
import type { HistoricalEvent } from "../lib/types";
import { cn } from "../lib/utils";

interface TimelineProps {
  events: HistoricalEvent[];
  activeEventIndex: number;
  onEventClick: (index: number) => void;
}

export function Timeline({ events, activeEventIndex, onEventClick }: TimelineProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeRef.current && timelineRef.current) {
      activeRef.current.scrollIntoView({ 
        behavior: "smooth", 
        block: "center" 
      });
    }
  }, [activeEventIndex]);

  return (
    <div 
      ref={timelineRef}
      className="h-full overflow-y-auto bg-gray-50 border-r border-gray-200 p-6"
    >
      <div className="mb-6">
        <h2 className="text-sm text-gray-900 mb-1">Oś czasu</h2>
        <p className="text-xs text-gray-500">Historia alternatywna</p>
      </div>

      <div className="relative space-y-4">
        {/* Timeline line */}
        <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-gray-200" />
        
        {events.map((event, index) => {
          const isActive = index === activeEventIndex;
          const isPast = index < activeEventIndex;
          const isFuture = index > activeEventIndex;

          return (
            <motion.div
              key={index}
              ref={isActive ? activeRef : null}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1, duration: 0.5 }}
              className="relative"
            >
              {/* Timeline dot */}
              <div className="absolute left-0 top-2 flex items-center justify-center">
                <motion.div
                  className={cn(
                    "w-10 h-10 rounded-full border-2 flex items-center justify-center",
                    isActive && "bg-black border-black text-white shadow-lg",
                    isPast && "bg-gray-300 border-gray-300 text-gray-600",
                    isFuture && "bg-white border-gray-200 text-gray-400"
                  )}
                  animate={{
                    scale: isActive ? [1, 1.1, 1] : 1
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: isActive ? Infinity : 0,
                    ease: "easeInOut"
                  }}
                >
                  <Clock className="w-4 h-4" />
                </motion.div>
              </div>

              {/* Event card */}
              <motion.div
                className={cn(
                  "ml-16 p-4 rounded-lg border cursor-pointer transition-all",
                  isActive && "bg-white border-black shadow-md",
                  isPast && "bg-white border-gray-200",
                  isFuture && "bg-gray-100 border-gray-200 opacity-50"
                )}
                onClick={() => onEventClick(index)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className={cn(
                    "text-xs px-2 py-1 rounded",
                    isActive && "bg-black text-white",
                    isPast && "bg-gray-200 text-gray-700",
                    isFuture && "bg-gray-200 text-gray-500"
                  )}>
                    {event.year}
                  </span>
                </div>
                
                <h3 className={cn(
                  "text-sm mb-2",
                  isActive && "text-black",
                  isPast && "text-gray-900",
                  isFuture && "text-gray-500"
                )}>
                  {event.title}
                </h3>
                
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <MapPin className="w-3 h-3" />
                  <span>{event.location_name}</span>
                </div>

                {isActive && (
                  <motion.div
                    className="mt-3 pt-3 border-t border-gray-200"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{ duration: 0.3 }}
                  >
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {event.description}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}