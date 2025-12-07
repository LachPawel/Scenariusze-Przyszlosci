# 🏗️ Architecture Documentation

Szczegółowa dokumentacja architektury projektu **Scenariusze Przyszłości**.

---

## 📋 Spis treści

- [High-Level Overview](#high-level-overview)
- [Frontend Architecture](#frontend-architecture)
- [Backend Architecture](#backend-architecture)
- [Data Flow](#data-flow)
- [Database Schema](#database-schema)
- [API Design](#api-design)
- [AI Integration](#ai-integration)
- [Security](#security)
- [Performance](#performance)

---

## 🌐 High-Level Overview

### System Architecture

```
┌─────────────────────────────────────────────────────┐
│                    USER BROWSER                     │
│                                                     │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │   HomePage  │  │ Visualization │  │  Loading  │ │
│  │             │→ │     Page      │← │   Screen  │ │
│  └─────────────┘  └──────────────┘  └───────────┘ │
│         │                  │                        │
└─────────┼──────────────────┼────────────────────────┘
          │                  │
          │ HTTPS            │ WebGL/Canvas
          ▼                  ▼
┌─────────────────┐   ┌─────────────────┐
│  Supabase Edge  │   │   External APIs │
│   Functions     │   │  - Globe.gl     │
│  (Hono Server)  │   │  - Motion/React │
└────────┬────────┘   └─────────────────┘
         │
         ├─────────────┬──────────────┬──────────────┐
         │             │              │              │
         ▼             ▼              ▼              ▼
   ┌──────────┐  ┌─────────┐  ┌──────────┐  ┌──────────┐
   │ OpenAI   │  │ElevenLabs│  │ Supabase │  │ Document │
   │  GPT-4   │  │   TTS    │  │    DB    │  │  Parser  │
   └──────────┘  └─────────┘  └──────────┘  └──────────┘
```

### Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18.3, TypeScript, Tailwind CSS 4.0, Motion (Framer Motion), Globe.gl |
| **Backend** | Supabase Edge Functions, Hono.js, Deno Runtime |
| **Database** | PostgreSQL (Supabase-hosted), KV Store pattern |
| **AI/ML** | OpenAI GPT-4, ElevenLabs TTS |
| **Infrastructure** | Vercel (Frontend), Supabase (Backend + DB) |
| **Build Tools** | Vite, esbuild, TypeScript Compiler |

---

## 🎨 Frontend Architecture

### Component Hierarchy

```
App.tsx (Root)
├── HomePage
│   ├── SpiralAnimation
│   ├── ScenarioForm
│   │   ├── TextArea (animated placeholder)
│   │   ├── TimeHorizonSelector
│   │   └── FileUpload
│   └── SavedScenarios
│       └── ScenarioCard[]
│
├── ScenarioLoadingScreen
│   └── AnimatedProgress
│
└── FutureVisualizationPage
    ├── LeftPanel (35%)
    │   ├── ScenarioTabs (Base/Alternative)
    │   ├── EventDetails
    │   │   ├── EventHeader
    │   │   ├── EventDescription
    │   │   ├── ImpactIndicators
    │   │   └── Recommendations
    │   └── Timeline
    │       └── TimelineNode[]
    │
    └── RightPanel (65%)
        ├── Globe3D (Globe.gl)
        │   ├── InteractiveGlobe
        │   └── RegionMarkers
        └── Controls
            ├── PlayPauseButton
            ├── MuteButton
            └── NavigationArrows
```

### State Management

**App-level state** (w `App.tsx`):
```typescript
type AppState = "home" | "loading" | "visualization";

const [appState, setAppState] = useState<AppState>("home");
const [currentScenario, setCurrentScenario] = useState<FutureScenario | null>(null);
const [savedScenarios, setSavedScenarios] = useState<FutureScenario[]>([]);
```

**Component-level state** (przykład `FutureVisualizationPage`):
```typescript
const [currentScenarioView, setCurrentScenarioView] = useState<"base" | "alternative">("base");
const [currentEventIndex, setCurrentEventIndex] = useState(0);
const [isPlaying, setIsPlaying] = useState(false);
const [isMuted, setIsMuted] = useState(false);
const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
```

**Brak Redux/Zustand** — aplikacja jest wystarczająco prosta dla React state.

### Routing

**Brak react-router** — routing oparty na state machine:
```typescript
// App.tsx
{appState === "home" && <HomePage />}
{appState === "loading" && <ScenarioLoadingScreen />}
{appState === "visualization" && <FutureVisualizationPage />}
```

**Zalety:**
- Prostota
- Kontrola nad transitions
- Łatwe animacje między ekranami (Motion)

### Styling Strategy

**Tailwind CSS 4.0:**
```tsx
// Utility-first approach
<div className="flex items-center gap-4 p-6 bg-white/5 rounded-lg">
  {/* ... */}
</div>

// Custom utilities w globals.css
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
```

**Zasady:**
- ❌ Brak inline styles (`style={{}}`)
- ❌ Brak font-size/font-weight classes (domyślne w globals.css)
- ✅ Kompozycja z `cn()` utility
- ✅ Responsive design (`md:`, `lg:`)
- ✅ Dark mode first (bg-black, text-white)

---

## ⚙️ Backend Architecture

### Supabase Edge Functions

**Architektura:**
```typescript
// supabase/functions/server/index.tsx

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

const app = new Hono();

// Middleware
app.use('*', cors({ origin: '*' }));
app.use('*', logger(console.log));

// Routes
app.post('/make-server-a8ca3b70/generate-history', generateHistoryHandler);
app.get('/make-server-a8ca3b70/get-scenarios', getScenariosHandler);
app.post('/make-server-a8ca3b70/parse-document', parseDocumentHandler);

// Start server
Deno.serve(app.fetch);
```

### Request Flow

```
1. Client → POST /generate-history
   ├─ Body: { prompt, years }
   └─ Headers: { Authorization: Bearer <anon_key> }

2. Server validates request
   ├─ Check prompt length
   └─ Validate years (0.5-3)

3. AI Generation Pipeline
   ├─ OpenAI GPT-4 → Generate base scenario
   ├─ OpenAI GPT-4 → Generate alternative scenario
   ├─ For each event:
   │   └─ ElevenLabs → Generate narration audio
   └─ Combine results

4. Database Save
   └─ Supabase KV Store → Save scenario

5. Response
   └─ Return FutureScenario JSON
```

### Error Handling

```typescript
try {
  const result = await generateScenario(prompt, years);
  return c.json(result);
} catch (error) {
  console.error('[ERROR] Generation failed:', error);
  
  return c.json({
    error: error.message || 'Unknown error',
    details: error.stack,
    timestamp: new Date().toISOString()
  }, 500);
}
```

**Structured logging:**
```typescript
console.log(`[INFO] Generating scenario for prompt: "${prompt}"`);
console.log(`[DEBUG] OpenAI request: ${JSON.stringify(payload)}`);
console.error(`[ERROR] Failed to generate audio: ${error}`);
```

---

## 🔄 Data Flow

### Scenario Generation Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant AI as OpenAI
    participant TTS as ElevenLabs
    participant DB as Supabase DB

    U->>F: Wpisuje prompt
    U->>F: Kliknie "Utwórz scenariusz"
    F->>F: Validation
    F->>B: POST /generate-history
    
    B->>AI: Generate base scenario
    AI-->>B: Timeline events (base)
    
    B->>AI: Generate alternative scenario
    AI-->>B: Timeline events (alternative)
    
    loop For each event
        B->>TTS: Generate narration
        TTS-->>B: Audio URL
    end
    
    B->>DB: Save scenario to KV store
    DB-->>B: Success
    
    B-->>F: Complete scenario JSON
    F->>F: Navigate to visualization
    F->>U: Show interactive timeline + globe
```

### Document Upload Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend

    U->>F: Select file (PDF/DOCX/TXT)
    F->>B: POST /parse-document (multipart)
    B->>B: Extract text from file
    B-->>F: { text, characterCount }
    F->>F: Store text in state
    U->>F: Submit scenario prompt
    F->>B: POST /generate-history (prompt + document text)
```

---

## 🗄️ Database Schema

### KV Store Pattern

Zamiast tradycyjnych tabel, używamy **Key-Value Store**:

```sql
CREATE TABLE kv_store_a8ca3b70 (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_kv_store_key_prefix 
ON kv_store_a8ca3b70 (key text_pattern_ops);
```

### Key Structure

```
scenario:[uuid]
```

**Przykład:**
```
key: "scenario:123e4567-e89b-12d3-a456-426614174000"
value: {
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "scenario_title": "Zwiększenie budżetu obronnego",
  "user_prompt": "Co jeśli Atlantis...",
  "time_horizon": "Horyzont: 12 miesięcy",
  "base_scenario": { ... },
  "alternative_scenario": { ... },
  "created_at": "2025-12-06T10:00:00Z"
}
```

### CRUD Operations

```typescript
// kv_store.tsx

// Create/Update
await set('scenario:uuid', scenarioData);

// Read
const scenario = await get('scenario:uuid');

// Read multiple
const scenarios = await getByPrefix('scenario:');

// Delete
await del('scenario:uuid');
```

**Zalety KV Store:**
- ✅ Szybkie zapisy/odczyty (O(1))
- ✅ Flexible schema (JSONB)
- ✅ Łatwe dodawanie pól (bez migracji)
- ✅ Dobre dla prototypów

---

## 🔌 API Design

### REST Endpoints

#### `POST /make-server-a8ca3b70/generate-history`

**Request:**
```json
{
  "prompt": "Co jeśli Atlantis zwiększy budżet obronny do 4% PKB?",
  "years": 1
}
```

**Response:**
```json
{
  "id": "uuid",
  "scenario_title": "...",
  "user_prompt": "...",
  "time_horizon": "Horyzont: 12 miesięcy (2025-2026)",
  "base_scenario": {
    "label": "Scenariusz pozytywny",
    "timeline": [
      {
        "year": "Miesiąc 3 (Mar 2025)",
        "title": "Podpisanie umów zbrojeniowych",
        "description": "...",
        "narration_text": "...",
        "impact": {
          "economy": "...",
          "society": "...",
          "politics": "...",
          "environment": "..."
        },
        "uncertainty": 75,
        "audio_url": "https://..."
      }
    ],
    "recommendations": ["..."]
  },
  "alternative_scenario": { /* ... */ },
  "created_at": "2025-12-06T10:30:00Z"
}
```

#### `GET /make-server-a8ca3b70/get-scenarios`

**Response:**
```json
{
  "scenarios": [
    { /* scenario 1 */ },
    { /* scenario 2 */ }
  ]
}
```

#### `POST /make-server-a8ca3b70/parse-document`

**Request:**
```
Content-Type: multipart/form-data
file: [binary]
```

**Response:**
```json
{
  "text": "Wyekstrahowany tekst z dokumentu...",
  "characterCount": 15234
}
```

---

## 🤖 AI Integration

### OpenAI GPT-4 Prompting

**System Prompt:**
```typescript
const systemPrompt = `
Jesteś zaawansowanym systemem analitycznym do przewidywania scenariuszy przyszłości.

KONTEKST ŚWIATA (PEWNIKI - 2025):
- Katastrofa w produkcji GPU -60% (waga: 0.9)
- Kryzys motoryzacyjny w Europie (waga: 0.85)
- Recesja strefy euro -1.5% PKB (waga: 0.95)
- Słaby rozejm na Ukrainie (waga: 0.8)
- Rewolucja energetyczna, ropa 30-35 USD/bbl (waga: 0.75)

PAŃSTWO ATLANTIS:
- Członek UE/NATO od 1997
- 28 mln populacji
- Gospodarka: przemysł ciężki, AI, OZE
- 150k armia zawodowa

ZADANIE:
Wygeneruj timeline z 5 kluczowych wydarzeń.
Każde wydarzenie musi mieć:
- year, title, description
- narration_text (60-80 słów, neutralny ton MSZ)
- impact: { economy, society, politics, environment }
- uncertainty: 0-100%

Format: JSON
`;
```

**Request structure:**
```typescript
const response = await openai.chat.completions.create({
  model: "gpt-4",
  messages: [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt }
  ],
  temperature: 0.7,
  max_tokens: 3000,
  response_format: { type: "json_object" }
});
```

### ElevenLabs TTS

**Request structure:**
```typescript
const response = await fetch(
  `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
  {
    method: "POST",
    headers: {
      "Accept": "audio/mpeg",
      "Content-Type": "application/json",
      "xi-api-key": elevenLabsApiKey
    },
    body: JSON.stringify({
      text: narrationText,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75
      }
    })
  }
);
```

**Audio storage:**
- Konwersja do base64 data URL
- Embedding w JSON response
- Browser cache przez HTMLAudioElement

---

## 🔒 Security

### API Keys Protection

**Backend (Edge Functions):**
```typescript
// ✅ Bezpieczne - server-side
const openaiKey = Deno.env.get("OPENAI_API_KEY");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
```

**Frontend:**
```typescript
// ✅ OK - public key (limited permissions)
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// ❌ NIGDY - service role key w frontendzie
// const serviceKey = import.meta.env.VITE_SERVICE_ROLE_KEY; // BAD!
```

### CORS Configuration

```typescript
// Supabase Edge Function
app.use('*', cors({
  origin: '*', // Hackathon - dla produkcji zawęź do domeny
  credentials: true
}));
```

### Row Level Security (RLS)

KV Store nie ma RLS (prototype). Dla produkcji:

```sql
-- Enable RLS
ALTER TABLE kv_store_a8ca3b70 ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read
CREATE POLICY "Public read access"
ON kv_store_a8ca3b70 FOR SELECT
USING (true);

-- Policy: Only authenticated can write
CREATE POLICY "Authenticated write access"
ON kv_store_a8ca3b70 FOR INSERT
USING (auth.role() = 'authenticated');
```

---

## ⚡ Performance

### Frontend Optimization

1. **Lazy loading:**
   ```typescript
   const FutureVisualizationPage = lazy(() => 
     import('./components/FutureVisualizationPage')
   );
   ```

2. **Memoization:**
   ```typescript
   const expensiveValue = useMemo(() => 
     computeExpensive(data), 
     [data]
   );
   ```

3. **Debouncing:**
   ```typescript
   const debouncedSearch = useDeferredValue(searchQuery);
   ```

### Backend Optimization

1. **Parallel AI requests:**
   ```typescript
   const [baseScenario, altScenario] = await Promise.all([
     generateScenario("positive"),
     generateScenario("negative")
   ]);
   ```

2. **Connection pooling:**
   ```typescript
   // Supabase client reuse
   const supabase = createClient(url, key); // singleton
   ```

3. **Response compression:**
   ```typescript
   // Hono automatic gzip/brotli
   app.use('*', compress());
   ```

### Database Optimization

1. **Indexes:**
   ```sql
   CREATE INDEX idx_kv_prefix ON kv_store_a8ca3b70 (key text_pattern_ops);
   CREATE INDEX idx_created ON kv_store_a8ca3b70 (created_at DESC);
   ```

2. **Query optimization:**
   ```typescript
   // ✅ Dobre - prefix search
   await getByPrefix('scenario:');
   
   // ❌ Złe - full table scan
   await query('SELECT * FROM kv_store_a8ca3b70');
   ```

---

## 📊 Monitoring

### Logging Strategy

**Frontend:**
```typescript
console.log('📥 Ładuję scenariusze...');
console.error('❌ Błąd:', error);
console.log('✅ Sukces!');
```

**Backend:**
```typescript
console.log(`[INFO] ${timestamp} - Request received`);
console.log(`[DEBUG] ${timestamp} - OpenAI response: ${data}`);
console.error(`[ERROR] ${timestamp} - Failed: ${error}`);
```

### Metrics (dla produkcji)

Dodaj Sentry lub LogRocket:
```typescript
Sentry.init({
  dsn: "...",
  tracesSampleRate: 1.0,
  beforeSend(event) {
    // Filter sensitive data
    return event;
  }
});
```

---

**Pytania?** Otwórz [Issue](https://github.com/YOUR_USERNAME/scenariusze-przyszlosci/issues)!
