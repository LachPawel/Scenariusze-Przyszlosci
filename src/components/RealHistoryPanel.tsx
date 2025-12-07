"use client";

import { motion } from "motion/react";
import { Book, ExternalLink, Info } from "lucide-react";
import type { RealHistory } from "../lib/types";

interface RealHistoryPanelProps {
  realHistory: RealHistory;
}

export function RealHistoryPanel({ realHistory }: RealHistoryPanelProps) {
  return (
    <motion.div
      className="bg-gray-50 border-t border-gray-200 p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-white border border-gray-200 rounded-lg">
            <Book className="w-5 h-5 text-gray-700" />
          </div>
          <div>
            <h2 className="text-base text-gray-900">Prawdziwy przebieg wydarzeń</h2>
            <p className="text-xs text-gray-500">Faktyczna historia Polski</p>
          </div>
        </div>

        {/* Summary */}
        <motion.div
          className="bg-white border border-gray-200 rounded-lg p-4 mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-start gap-2 mb-2">
            <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <h3 className="text-sm text-gray-900">Podsumowanie</h3>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            {realHistory.summary}
          </p>
        </motion.div>

        {/* Facts Timeline */}
        <div className="mb-6">
          <h3 className="text-sm text-gray-900 mb-4">Kluczowe wydarzenia</h3>
          <div className="space-y-3">
            {realHistory.facts.map((fact, index) => (
              <motion.div
                key={index}
                className="bg-white border border-gray-200 rounded-lg p-4 flex gap-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + index * 0.1 }}
              >
                <div className="flex-shrink-0">
                  <div className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                    {fact.year}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm text-gray-900 mb-1">{fact.title}</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {fact.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Sources */}
        <div>
          <h3 className="text-sm text-gray-900 mb-4">Źródła</h3>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <ul className="space-y-2">
              {realHistory.sources.map((source, index) => (
                <motion.li
                  key={index}
                  className="flex items-start gap-2 text-xs text-gray-600"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 + index * 0.05 }}
                >
                  <ExternalLink className="w-3 h-3 mt-0.5 flex-shrink-0 text-gray-400" />
                  <span>{source}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <motion.div
          className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <p className="text-xs text-blue-800">
            <strong>Uwaga:</strong> Powyższa sekcja prezentuje faktyczne wydarzenia historyczne. 
            Narrator odczytuje wyłącznie alternatywną wersję historii przedstawioną powyżej.
          </p>
        </motion.div>
      </div>
    </motion.div>
  );
}