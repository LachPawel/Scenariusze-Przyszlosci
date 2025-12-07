import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Database, CheckCircle, XCircle } from "lucide-react";
import { isSupabaseConfigured } from "../lib/supabase";

export function SupabaseStatus() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [showStatus, setShowStatus] = useState(true);

  useEffect(() => {
    setIsConfigured(isSupabaseConfigured());
    
    // Hide status after 5 seconds
    const timer = setTimeout(() => {
      setShowStatus(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  if (!showStatus) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="fixed top-4 right-4 z-50"
      >
        <div className={`
          flex items-center gap-2 px-4 py-2 rounded-lg border backdrop-blur-sm
          ${isConfigured 
            ? 'bg-green-50/90 border-green-200 text-green-800' 
            : 'bg-gray-50/90 border-gray-200 text-gray-600'
          }
        `}>
          <Database className="w-4 h-4" />
          <span className="text-xs">
            {isConfigured ? (
              <>
                <CheckCircle className="w-4 h-4 inline mr-1" />
                Supabase połączony
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 inline mr-1" />
                Supabase nieaktywny
              </>
            )}
          </span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}