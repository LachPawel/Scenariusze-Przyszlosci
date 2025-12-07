# API Integration Guide - Co Jeśli

## Przegląd

Projekt "Co Jeśli" wykorzystuje następujące API:
- **OpenAI/Claude** - generowanie alternatywnej historii
- **ElevenLabs** - synteza mowy (narrator)
- **Supabase** - opcjonalne przechowywanie scenariuszy

## 1. OpenAI/Claude Integration

### Lokalizacja
`/app/api/generate-history/route.ts`

### Implementacja

```typescript
const response = await fetch('https://api.openai.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
  },
  body: JSON.stringify({
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: `Jesteś historykiem specjalizującym się w alternatywnej historii Polski.
        
Twoim zadaniem jest generowanie realistycznych, edukacyjnych scenariuszy "co jeśli" dla historii Polski.

FORMAT ODPOWIEDZI - JSON:
{
  "alternative": {
    "scenario_title": "Tytuł scenariusza",
    "scenario_user_prompt": "Oryginalne pytanie użytkownika",
    "timeline": [
      {
        "title": "Krótki tytuł wydarzenia",
        "year": 1939,
        "location_name": "Nazwa miasta",
        "coords": [52.2297, 21.0122],
        "narration_text": "Tekst do czytania przez narratora - spokojny, dokumentalny ton",
        "description": "Dłuższy opis wydarzenia",
        "impact_summary": "Podsumowanie wpływu",
        "map_focus_radius_km": 50
      }
    ]
  },
  "real": {
    "summary": "Krótkie podsumowanie prawdziwego przebiegu wydarzeń",
    "facts": [
      {
        "year": 1939,
        "title": "Tytuł faktu",
        "description": "Opis prawdziwego wydarzenia"
      }
    ],
    "sources": [
      "Norman Davies, 'Historia Polski', Znak 2005",
      "IPN - artykuł o...",
      "Encyklopedia PWN - hasło..."
    ]
  }
}

ZASADY:
- 8-12 wydarzeń w timeline
- Każde wydarzenie ma rzeczywistą lokalizację w Polsce
- Chronologicznie poprawne
- Styl dokumentalny, edukacyjny
- WAŻNE: Prawdziwa historia zawsze z zetelnymi źródłami`
      },
      {
        role: 'user',
        content: prompt
      }
    ],
    temperature: 0.7,
    max_tokens: 3000
  })
});

const data = await response.json();
const scenario = JSON.parse(data.choices[0].message.content);
```

## 2. ElevenLabs Integration

### Lokalizacja
`/app/api/generate-narration/route.ts`

### Implementacja

```typescript
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = "pNInz6obpgDQGcFmaJgB"; // Adam - polish voice

const response = await fetch(
  `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
  {
    method: "POST",
    headers: {
      "Accept": "audio/mpeg",
      "Content-Type": "application/json",
      "xi-api-key": ELEVENLABS_API_KEY,
    },
    body: JSON.stringify({
      text: narrationText,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.6,           // Stabilność głosu (0-1)
        similarity_boost: 0.8,    // Podobieństwo do oryginalnego głosu
        style: 0.5,               // Styl narracji (dokumentalny)
        use_speaker_boost: true
      },
      language_code: "pl"         // Polski
    }),
  }
);

const audioBuffer = await response.arrayBuffer();

// Zapisz do Supabase Storage lub zwróć bezpośrednio
return new NextResponse(audioBuffer, {
  headers: {
    "Content-Type": "audio/mpeg",
  },
});
```

### Polskie głosy w ElevenLabs
- **Adam** - Męski, głęboki, dokumentalny
- **Antoni** - Męski, młodszy, energiczny
- **Kacper** - Męski, neutralny

## 3. Supabase Integration

### Setup

```bash
# Połącz z Supabase
# Figma Make wyświetli modal do połączenia
```

### Schema

```sql
-- Tabela scenariuszy
CREATE TABLE scenarios (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_prompt TEXT NOT NULL,
  scenario_title TEXT NOT NULL,
  alternative_timeline JSONB NOT NULL,
  real_history JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabela audio (opcjonalne)
CREATE TABLE narrations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  scenario_id UUID REFERENCES scenarios(id),
  event_index INTEGER NOT NULL,
  audio_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Storage bucket dla audio
INSERT INTO storage.buckets (id, name, public)
VALUES ('narrations', 'narrations', true);
```

### Użycie w kodzie

```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Zapisz scenariusz
const { data, error } = await supabase
  .from('scenarios')
  .insert({
    user_prompt: prompt,
    scenario_title: scenario.alternative.scenario_title,
    alternative_timeline: scenario.alternative.timeline,
    real_history: scenario.real
  })
  .select()
  .single();

// Zapisz audio do storage
const { data: uploadData, error: uploadError } = await supabase.storage
  .from('narrations')
  .upload(`${scenarioId}/${eventIndex}.mp3`, audioBuffer, {
    contentType: 'audio/mpeg',
  });
```

## 4. Environment Variables

Utwórz plik `.env.local`:

```bash
# OpenAI
OPENAI_API_KEY=sk-...

# ElevenLabs
ELEVENLABS_API_KEY=...
ELEVENLABS_VOICE_ID=pNInz6obpgDQGcFmaJgB

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://....supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

## 5. Przykładowy Workflow

1. Użytkownik wpisuje zapytanie "Co jeśli..."
2. Frontend wywołuje `/api/generate-history`
3. API generuje scenariusz używając OpenAI/Claude
4. Dla każdego wydarzenia w timeline:
   - Wywołaj `/api/generate-narration` z `narration_text`
   - Otrzymaj audio file
   - Opcjonalnie zapisz do Supabase Storage
5. Wyświetl wizualizację z:
   - Interaktywną mapą Polski
   - Timeline'em
   - Odtwarzaczem audio
6. Po zakończeniu alternatywnej historii, pokaż prawdziwą wersję

## 6. Rate Limiting & Caching

```typescript
// Implementuj rate limiting dla kosztownych API
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "1 h"),
});

// Cache wygenerowanych scenariuszy
const cacheKey = `scenario:${hashPrompt(prompt)}`;
const cached = await redis.get(cacheKey);
if (cached) return cached;
```

## 7. Optymalizacje

- **Streaming**: Użyj streaming dla długich tekstów (OpenAI streaming)
- **Batch processing**: Generuj wiele narracji jednocześnie
- **Preload audio**: Rozpocznij ładowanie następnego audio przed zakończeniem obecnego
- **Progressive enhancement**: Pokaż tekst natychmiast, audio ładuj w tle

## 8. Error Handling

```typescript
try {
  const response = await generateHistory(prompt);
  return response;
} catch (error) {
  if (error.code === 'rate_limit_exceeded') {
    return { error: 'Za dużo zapytań. Spróbuj ponownie za chwilę.' };
  }
  if (error.code === 'invalid_api_key') {
    return { error: 'Błąd konfiguracji. Skontaktuj się z administratorem.' };
  }
  return { error: 'Wystąpił błąd. Spróbuj ponownie.' };
}
```

## 9. Testowanie

```typescript
// Test scenariusze
const testPrompts = [
  "Co by było, gdyby Polska wygrała bitwę pod Cecorą?",
  "Co jeśli Powstanie Warszawskie zakończyło się sukcesem?",
  "Co gdyby Polska nie odzyskała niepodległości w 1918?"
];

// Weryfikuj strukturę odpowiedzi
expect(scenario.alternative.timeline).toHaveLength.greaterThan(7);
expect(scenario.real.sources).toHaveLength.greaterThan(3);
```
