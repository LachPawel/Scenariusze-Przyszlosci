// Typy dla scenariuszy przyszłości Polski

export interface FutureEvent {
  title: string;
  year: number;
  description: string;
  region_tags: string[];
  narration_text: string;
  image_url?: string; // Pregenerated image URL from fal.ai
  impact: {
    economy: string;
    society: string;
    politics: string;
    environment: string;
  };
}

export interface MapRegion {
  name: string;
  coords: [number, number];
  base_scenario_effect: string;
  alternative_scenario_effect: string;
  intensity_0_1: number;
}

export interface BaseScenario {
  label: string;
  timeline: FutureEvent[];
  summary_2040: string;
  recommendations?: string[]; // Rekomendacje dla państwa Atlantis w tym scenariuszu
}

export interface AlternativeScenario {
  label: string;
  timeline: FutureEvent[];
  summary_2040: string;
  recommendations?: string[]; // Rekomendacje dla państwa Atlantis w tym scenariuszu
}

export interface MapLayers {
  regions: MapRegion[];
  legend: string[];
}

export interface Uncertainty {
  global_risks: string[];
  confidence_comment: string;
}

export interface FutureScenario {
  scenario_title: string;
  user_query: string;
  time_horizon: string;
  assumptions: string[];
  base_scenario: BaseScenario;
  alternative_scenario: AlternativeScenario;
  map_layers: MapLayers;
  uncertainty: Uncertainty;
  disclaimer: string;
}

// Legacy types for backward compatibility (will be removed)
export interface HistoricalEvent {
  title: string;
  year: number;
  location_name: string;
  coords: [number, number];
  narration_text: string;
  description: string;
  impact_summary: string;
  map_focus_radius_km: number;
}

export interface RealHistoryFact {
  year: number;
  title: string;
  description: string;
}

export interface AlternativeHistory {
  scenario_title: string;
  scenario_user_prompt: string;
  timeline: HistoricalEvent[];
}

export interface RealHistory {
  summary: string;
  facts: RealHistoryFact[];
  sources: string[];
}

export interface HistoryScenario {
  alternative: AlternativeHistory;
  real: RealHistory;
}