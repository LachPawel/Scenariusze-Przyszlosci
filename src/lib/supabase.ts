import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../utils/supabase/info';

// Initialize Supabase client
const supabaseUrl = `https://${projectId}.supabase.co`;
const supabaseAnonKey = publicAnonKey;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// API endpoint
const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-a8ca3b70`;

// Check if Supabase is configured
export const isSupabaseConfigured = () => {
  return !!(supabaseUrl && supabaseAnonKey);
};

// Save scenario to database via API
export async function saveScenario(scenario: any) {
  try {
    const response = await fetch(`${API_BASE}/scenarios`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify(scenario),
    });

    if (!response.ok) {
      throw new Error('Failed to save scenario');
    }

    return await response.json();
  } catch (error) {
    console.error('Error saving scenario:', error);
    return null;
  }
}

// Load scenario by ID via API
export async function loadScenario(scenarioId: string) {
  try {
    const response = await fetch(`${API_BASE}/scenarios/${scenarioId}`, {
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to load scenario');
    }

    const data = await response.json();
    
    return {
      alternative: {
        scenario_title: data.scenario_title,
        scenario_user_prompt: data.user_prompt,
        timeline: data.alternative_timeline,
      },
      real: data.real_history,
    };
  } catch (error) {
    console.error('Error loading scenario:', error);
    return null;
  }
}

// List all scenarios via API
export async function listScenarios(limit = 10) {
  try {
    const response = await fetch(`${API_BASE}/scenarios?limit=${limit}`, {
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to list scenarios');
    }

    return await response.json();
  } catch (error) {
    console.error('Error listing scenarios:', error);
    return [];
  }
}