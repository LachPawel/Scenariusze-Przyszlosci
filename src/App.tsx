"use client";

import { useState, useEffect } from "react";
import { HomePage } from "./components/HomePage";
import { FutureVisualizationPage } from "./components/FutureVisualizationPage";
import { ScenarioLoadingScreen } from "./components/ScenarioLoadingScreen";
import { motion, AnimatePresence } from "motion/react";
import type { FutureScenario } from "./lib/types";
import { projectId, publicAnonKey } from "./utils/supabase/info";

type AppState = "home" | "loading" | "visualization";

export default function App() {
  const [appState, setAppState] = useState<AppState>("home");
  const [currentScenario, setCurrentScenario] = useState<FutureScenario | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [savedScenarios, setSavedScenarios] = useState<FutureScenario[]>([]);
  const [isLoadingScenarios, setIsLoadingScenarios] = useState(true);

  // Load saved scenarios from database on mount
  useEffect(() => {
    loadSavedScenarios();
  }, []);

  const loadSavedScenarios = async () => {
    try {
      console.log("📥 Ładuję zapisane scenariusze z bazy...");
      setIsLoadingScenarios(true);

      const apiUrl = `https://${projectId}.supabase.co/functions/v1/make-server-a8ca3b70/get-scenarios`;
      
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${publicAnonKey}`,
        },
      });

      if (!response.ok) {
        console.error("Failed to load scenarios:", response.status);
        setSavedScenarios([]);
        return;
      }

      const data = await response.json();
      const scenarios = data.scenarios || [];
      
      console.log(`✅ Załadowano ${scenarios.length} scenariuszy z bazy`);
      setSavedScenarios(scenarios);
      
    } catch (error) {
      console.error("❌ Błąd ładowania scenariuszy:", error);
      setSavedScenarios([]);
    } finally {
      setIsLoadingScenarios(false);
    }
  };

  const handleStartScenario = async (prompt: string, years: number = 10) => {
    setCurrentPrompt(prompt);
    setAppState("loading");

    try {
      // Validate environment variables
      if (!projectId || !publicAnonKey) {
        throw new Error(`Missing Supabase credentials:\nprojectId: ${projectId ? 'OK' : 'MISSING'}\npublicAnonKey: ${publicAnonKey ? 'OK' : 'MISSING'}`);
      }

      const apiUrl = `https://${projectId}.supabase.co/functions/v1/make-server-a8ca3b70/generate-history`;
      console.log("Calling API:", apiUrl);
      console.log("Prompt:", prompt);
      console.log("Years:", years);

      // Call API to generate future scenario via Supabase Edge Function
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({ prompt, years }),
      });

      console.log("Response status:", response.status);
      console.log("Response ok:", response.ok);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
        console.error("API Error:", errorData);
        throw new Error(errorData.error || errorData.details || `Server returned ${response.status}: ${response.statusText}`);
      }

      const scenario: FutureScenario = await response.json();
      
      // Validate scenario has required fields
      if (!scenario.scenario_title || !scenario.base_scenario || !scenario.alternative_scenario) {
        console.error("Invalid scenario structure:", scenario);
        throw new Error("Invalid scenario structure received from API");
      }
      
      setCurrentScenario(scenario);
      console.log("Scenariusz wygenerowany pomyślnie");

      // Loading screen will handle the transition after animation completes
    } catch (error: any) {
      console.error("Error generating scenario:", error);
      
      const errorMessage = error.message || "Unknown error";
      const debugInfo = `
Błąd generowania scenariusza:
${errorMessage}

Debug info:
- projectId: ${projectId || 'MISSING'}
- publicAnonKey: ${publicAnonKey ? 'SET' : 'MISSING'}
- Network: ${error.message?.includes('fetch') ? 'FAILED - sprawdź połączenie' : 'OK'}

Sprawdź:
1. Czy backend się uruchomił (odśwież stronę)
2. Czy klucz OpenAI API jest ustawiony
3. Logi w konsoli przeglądarki
      `.trim();
      
      alert(debugInfo);
      setAppState("home");
    }
  };

  const handleLoadingComplete = () => {
    if (currentScenario) {
      setAppState("visualization");
    }
  };

  const handleBackToHome = () => {
    setAppState("home");
    setCurrentScenario(null);
    setCurrentPrompt("");
  };

  return (
    <div className="w-full h-screen overflow-y-auto bg-black">
      <AnimatePresence mode="wait">
        {appState === "home" && (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <HomePage 
              onStartScenario={handleStartScenario} 
              isLoading={appState === "loading"}
              savedScenarios={savedScenarios}
              isLoadingScenarios={isLoadingScenarios}
              onScenarioClick={(scenario) => {
                setCurrentScenario(scenario);
                setCurrentPrompt(scenario.user_prompt || scenario.scenario_title);
                setAppState("visualization");
              }}
            />
          </motion.div>
        )}

        {appState === "loading" && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <ScenarioLoadingScreen onComplete={handleLoadingComplete} />
          </motion.div>
        )}

        {appState === "visualization" && currentScenario && (
          <motion.div
            key="visualization"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <FutureVisualizationPage 
              scenario={currentScenario} 
              onBack={handleBackToHome}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}