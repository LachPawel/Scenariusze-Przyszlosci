"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import type { HistoricalEvent } from "../lib/types";

interface PolandMapProps {
  events: HistoricalEvent[];
  activeEventIndex: number;
  onEventClick?: (index: number) => void;
}

export function PolandMap({ events, activeEventIndex, onEventClick }: PolandMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, scale: 1 });

  useEffect(() => {
    if (activeEventIndex >= 0 && events[activeEventIndex]) {
      const event = events[activeEventIndex];
      // Simple coordinate transformation for Poland map
      // Poland spans approximately: lat 49-55, lon 14-24
      const x = ((event.coords[1] - 14) / (24 - 14)) * 800;
      const y = ((55 - event.coords[0]) / (55 - 49)) * 600;
      
      setViewBox({ x, y, scale: 1.5 });
    }
  }, [activeEventIndex, events]);

  return (
    <div className="relative w-full h-full bg-white rounded-lg border border-gray-200 overflow-hidden">
      <svg 
        ref={svgRef}
        className="w-full h-full"
        viewBox={`${viewBox.x - 400/viewBox.scale} ${viewBox.y - 300/viewBox.scale} ${800/viewBox.scale} ${600/viewBox.scale}`}
        style={{ transition: "all 1.5s cubic-bezier(0.4, 0, 0.2, 1)" }}
      >
        {/* Simplified Poland border outline */}
        <motion.path
          d="M 150 100 L 200 80 L 250 90 L 300 85 L 350 95 L 400 100 L 450 120 L 500 140 L 550 160 L 600 200 L 620 250 L 630 300 L 620 350 L 600 400 L 580 450 L 550 480 L 500 500 L 450 510 L 400 515 L 350 510 L 300 500 L 250 480 L 200 450 L 170 400 L 160 350 L 155 300 L 150 250 L 145 200 L 150 150 Z"
          fill="none"
          stroke="#000000"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: "easeInOut" }}
        />

        {/* Województwa - simplified internal borders */}
        <motion.g 
          stroke="#000000" 
          strokeWidth="0.5" 
          fill="none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ delay: 0.5, duration: 1 }}
        >
          <line x1="300" y1="100" x2="300" y2="500" />
          <line x1="150" y1="300" x2="600" y2="300" />
          <line x1="400" y1="150" x2="400" y2="450" />
          <line x1="200" y1="200" x2="550" y2="200" />
          <line x1="200" y1="400" x2="550" y2="400" />
        </motion.g>

        {/* Event markers */}
        {events.map((event, index) => {
          const x = ((event.coords[1] - 14) / (24 - 14)) * 800;
          const y = ((55 - event.coords[0]) / (55 - 49)) * 600;
          const isActive = index === activeEventIndex;
          const isPast = index < activeEventIndex;

          return (
            <motion.g
              key={index}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ 
                opacity: isPast || isActive ? 1 : 0.4,
                scale: isActive ? 1.2 : 1 
              }}
              transition={{ delay: index * 0.3, duration: 0.5 }}
              style={{ cursor: "pointer" }}
              onClick={() => onEventClick?.(index)}
            >
              {/* Outer ring for active event */}
              {isActive && (
                <motion.circle
                  cx={x}
                  cy={y}
                  r="25"
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="2"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 0.8, 0.5]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              )}
              
              {/* Main marker */}
              <circle
                cx={x}
                cy={y}
                r="8"
                fill={isActive ? "#D4AF37" : isPast ? "#000000" : "#666666"}
                stroke="white"
                strokeWidth="2"
              />
              
              {/* Label */}
              <text
                x={x}
                y={y - 15}
                textAnchor="middle"
                className="text-xs"
                fill="#000000"
                style={{ 
                  opacity: isActive ? 1 : 0,
                  transition: "opacity 0.3s"
                }}
              >
                {event.year}
              </text>
            </motion.g>
          );
        })}
      </svg>

      {/* Active event info overlay */}
      {activeEventIndex >= 0 && events[activeEventIndex] && (
        <motion.div
          className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm border border-gray-200 rounded-lg p-4 shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">{events[activeEventIndex].year}</div>
              <h3 className="text-sm mb-1">{events[activeEventIndex].title}</h3>
              <p className="text-xs text-gray-600">{events[activeEventIndex].location_name}</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}