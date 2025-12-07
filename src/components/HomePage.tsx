import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { TrendingUp, Send, History, Sparkles, Map, Upload, X, Globe } from "lucide-react";
import { cn } from "../lib/utils";
import { SpiralAnimation } from "./ui/spiral-animation";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import type { FutureScenario } from "../lib/types";

interface HomePageProps {
  onStartScenario: (prompt: string, years: number) => void;
  isLoading?: boolean;
  savedScenarios?: FutureScenario[];
  isLoadingScenarios?: boolean;
  onScenarioClick?: (scenario: FutureScenario) => void;
}

export function HomePage({ onStartScenario, isLoading, savedScenarios, isLoadingScenarios, onScenarioClick }: HomePageProps) {
  const [inputValue, setInputValue] = useState("");
  const [selectedYears, setSelectedYears] = useState(12);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [inputFocused, setInputFocused] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedText, setUploadedText] = useState("");
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  const exampleScenarios = [
    "Co jeśli Atlantis zwiększy budżet obronny do 4% PKB?",
    "Co jeśli UE zablokuje import chipów AI do Atlantis?",
    "Co jeśli Niemcy i Francja utworzą unię obronną bez Atlantis?",
    "Co jeśli Atlantis pomoże Ukrainie przystąpić do NATO?"
  ];

  const placeholders = [
    "Co by było, gdyby Atlantis podwoiło budżet na OZE?",
    "Co by było, gdyby Rosja zablokowała bałtycką strefę ekonomiczną?",
    "Co by było, gdyby UE nałożyła cła na eksport z Atlantis?",
    "Co by było, gdyby USA wycofało wsparcie wojskowe dla NATO?",
  ];

  // Animate placeholder rotation
  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [placeholders.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() || uploadedText) {
      // Combine user prompt + uploaded document text
      let finalPrompt = inputValue.trim();
      
      if (uploadedText) {
        finalPrompt = finalPrompt 
          ? `${finalPrompt}\n\n--- KONTEKST Z DOKUMENTU ---\n${uploadedText}`
          : uploadedText;
      }
      
      // Convert months to years for the backend
      const yearsValue = selectedYears / 12;
      onStartScenario(finalPrompt, yearsValue);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePosition({ x: e.clientX, y: e.clientY });
  };

  // Show content after spiral animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploadedFile(file);
    setIsParsingFile(true);
    
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a8ca3b70/parse-document`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: formData,
        }
      );
      
      if (!response.ok) {
        throw new Error("Failed to parse document");
      }
      
      const data = await response.json();
      setUploadedText(data.text || "");
      console.log(`✅ Dokument sparsowany: ${data.characterCount} znaków (automatycznie dodany do kontekstu)`);
    } catch (error) {
      console.error("❌ Błąd parsowania dokumentu:", error);
      alert("Nie udało się odczytać pliku. Spróbuj ponownie.");
      setUploadedFile(null);
      setUploadedText("");
    } finally {
      setIsParsingFile(false);
    }
  };

  const handleFileRemove = () => {
    setUploadedFile(null);
    setUploadedText("");
  };

  return (
    <div 
      className="min-h-screen w-full flex flex-col items-center justify-start bg-black text-white p-6 relative"
      onMouseMove={handleMouseMove}
    >
      {/* Spiral Animation Background */}
      <div className={cn(
        "fixed inset-0 w-full h-full transition-opacity duration-2000 pointer-events-none",
        showContent ? "opacity-20" : "opacity-100"
      )}>
        <SpiralAnimation />
      </div>

      {/* Content */}
      <motion.div
        className="w-full max-w-3xl mx-auto relative z-10 py-12 pb-24"
        initial={{ opacity: 0 }}
        animate={{ opacity: showContent ? 1 : 0 }}
        transition={{ duration: 1.5 }}
      >
        <motion.div
          className="text-center space-y-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.5 }}
        >
          {/* Logo & Title */}
          <div className="space-y-4">
            <motion.div
              className="inline-flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-full"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 }}
            >
              <TrendingUp className="w-5 h-5 text-white/70" />
              <span className="text-sm text-white/70">Co Dalej</span>
            </motion.div>

            <motion.h1
              className="text-5xl font-medium tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-white/90 to-white/70 pb-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.5 }}
            >
              Scenariusze Przyszłości
            </motion.h1>

            <motion.div
              className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent max-w-md mx-auto"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: "100%", opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
            />

            <motion.p
              className="text-sm text-white/50 max-w-2xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              Eksploruj możliwe scenariusze rozwoju sytuacji międzynarodowej. Interaktywna mapa 3D, oś czasu oraz narracja głosowa przedstawiają neutralną, wyjaśnialną analizę trendów i przyszłych wydarzeń wpływających na bezpieczeństwo, gospodarkę i pozycję międzynarodową państwa Atlantis.
            </motion.p>
          </div>

          {/* Input form */}
          <motion.form
            onSubmit={handleSubmit}
            className="relative backdrop-blur-2xl bg-white/[0.02] rounded-2xl border border-white/[0.05] shadow-2xl overflow-hidden"
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="p-6">
              <div className="relative">
                <textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onFocus={() => setInputFocused(true)}
                  onBlur={() => setInputFocused(false)}
                  placeholder=""
                  className={cn(
                    "w-full px-4 py-3 bg-transparent border-none",
                    "text-white/90 text-sm resize-none relative z-10",
                    "focus:outline-none",
                    "min-h-[80px]"
                  )}
                  rows={3}
                />
                
                {/* Animated placeholder */}
                {!inputValue && (
                  <div className="absolute top-3 left-4 pointer-events-none">
                    <motion.div
                      key={placeholderIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.5 }}
                      className="text-sm text-white/20"
                    >
                      {placeholders[placeholderIndex]}
                    </motion.div>
                  </div>
                )}
              </div>
              
              {/* Time period selector */}
              <div className="mt-4 pt-4 border-t border-white/[0.05]">
                <div className="text-xs text-white/40 mb-3">Horyzont czasowy:</div>
                <div className="flex gap-2">
                  {[12, 24, 36].map((months) => (
                    <button
                      key={months}
                      type="button"
                      onClick={() => setSelectedYears(months)}
                      className={cn(
                        "flex-1 px-4 py-2 rounded-lg text-sm transition-all",
                        selectedYears === months
                          ? "bg-white text-black"
                          : "bg-white/[0.05] text-white/60 hover:bg-white/[0.1]"
                      )}
                    >
                      {months} miesięcy
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-white/[0.05] flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* File upload button */}
                <label className="relative cursor-pointer group">
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={isParsingFile || uploadedFile}
                  />
                  <div className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all",
                    isParsingFile || uploadedFile
                      ? "bg-green-500/20 text-green-300"
                      : "bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/60"
                  )}>
                    <Upload className="w-3.5 h-3.5" />
                    {isParsingFile ? (
                      <span>Przetwarzanie...</span>
                    ) : uploadedFile ? (
                      <span>✓ Załączono: {uploadedFile.name.substring(0, 20)}...</span>
                    ) : (
                      <span>Załącz dokument</span>
                    )}
                  </div>
                  {/* Tooltip */}
                  {!uploadedFile && !isParsingFile && (
                    <div className="absolute bottom-full left-0 mb-2 px-3 py-2 bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg text-xs text-white/90 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      Dodaj dokument — narzędzie uwzględni jego treść w analizie.
                    </div>
                  )}
                </label>
                
                {uploadedFile && !isParsingFile && (
                  <button
                    type="button"
                    onClick={handleFileRemove}
                    className="p-1.5 rounded-lg text-xs bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-all"
                    title="Usuń dokument"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <motion.button
                type="submit"
                disabled={!inputValue.trim() && !uploadedText || isLoading}
                whileHover={{ scale: inputValue.trim() || uploadedText ? 1.02 : 1 }}
                whileTap={{ scale: inputValue.trim() || uploadedText ? 0.98 : 1 }}
                className={cn(
                  "px-6 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
                  inputValue.trim() || uploadedText
                    ? "bg-white text-black shadow-lg shadow-white/10 hover:shadow-white/20"
                    : "bg-white/[0.05] text-white/40 cursor-not-allowed"
                )}
              >
                <span>Utwórz scenariusz</span>
                <Send className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.form>

          {/* Saved Scenarios */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mb-8"
          >
            <div className="flex items-center gap-3 mb-4">
              <History className="w-5 h-5 text-white/60" />
              <h3 className="text-lg text-white/80">Przykładowe scenariusze</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-4xl mx-auto">
              {/* Show saved scenarios if available */}
              {savedScenarios && savedScenarios.length > 0 ? (
                savedScenarios
                  .filter(scenario => 
                    !scenario.scenario_title?.includes('OZE') && 
                    !scenario.scenario_title?.includes('Dynamiczny Wzrost') &&
                    !scenario.scenario_title?.startsWith('Alternatywna historia:')
                  )
                  .map((scenario, index) => (
                  <motion.button
                    key={scenario.id || index}
                    onClick={() => onScenarioClick?.(scenario)}
                    className="p-4 bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.05] rounded-lg text-left transition-all group relative overflow-hidden"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 + index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="text-sm text-white/60 group-hover:text-white/90 transition-colors">
                      {scenario.scenario_title || scenario.user_prompt}
                    </div>
                    
                    {scenario.time_horizon && (
                      <div className="mt-2 text-[10px] text-white/30">
                        {scenario.time_horizon}
                      </div>
                    )}
                  </motion.button>
                ))
              ) : (
                /* Fallback to example scenarios if no saved scenarios */
                exampleScenarios.map((scenario, index) => (
                  <motion.button
                    key={index}
                    onClick={() => setInputValue(scenario)}
                    className="p-4 bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.05] rounded-lg text-left text-sm text-white/60 hover:text-white/90 transition-all"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 + index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {scenario}
                  </motion.button>
                ))
              )}
            </div>
          </motion.div>

          {/* Features */}
          <motion.div
            className="space-y-6 pt-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Globe, label: "Interaktywna mapa 3D" },
                { icon: History, label: "Prezentacja wizualna" },
                { icon: Sparkles, label: "Narracja audio" }
              ].map((feature, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center gap-2 p-4 bg-white/[0.02] border border-white/[0.05] rounded-lg"
                >
                  <feature.icon className="w-5 h-5 text-white/50" />
                  <span className="text-xs text-white/50 text-center">{feature.label}</span>
                </div>
              ))}
            </div>

            {/* Footer / About */}
            <motion.div
              className="pt-4 px-5 pb-4 bg-white/[0.01] border border-white/[0.03] rounded-xl mb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
            >
              <p className="text-xs text-white/40 leading-relaxed text-center">
                „Scenariusze Przyszłości" to prototyp narzędzia foresightowego MSZ, łączący analizę danych, modele językowe, mapę 3D i interaktywną oś czasu. System umożliwia generowanie wielowarstwowych, wyjaśnialnych prognoz dotyczących potencjalnych kierunków rozwoju sytuacji międzynarodowej oraz ich wpływu na interes państwa Atlantis.
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Mouse follower */}
      {inputFocused && (
        <motion.div
          className="fixed w-[50rem] h-[50rem] rounded-full pointer-events-none z-0 opacity-[0.02] bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 blur-[96px]"
          animate={{
            x: mousePosition.x - 400,
            y: mousePosition.y - 400,
          }}
          transition={{
            type: "spring",
            damping: 25,
            stiffness: 150,
            mass: 0.5,
          }}
        />
      )}
    </div>
  );
}