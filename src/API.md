# 🔌 API Documentation

Kompletna dokumentacja API dla projektu **Scenariusze Przyszłości**.

**Base URL:** `https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-a8ca3b70`

---

## 📋 Spis treści

- [Authentication](#authentication)
- [Endpoints](#endpoints)
  - [Generate History](#post-generate-history)
  - [Get Scenarios](#get-get-scenarios)
  - [Parse Document](#post-parse-document)
- [Data Models](#data-models)
- [Error Handling](#error-handling)
- [Rate Limits](#rate-limits)
- [Examples](#examples)

---

## 🔐 Authentication

Wszystkie requesty wymagają **Supabase Anon Key** w headerze:

```http
Authorization: Bearer YOUR_SUPABASE_ANON_KEY
```

**Gdzie znaleźć klucz:**
1. Supabase Dashboard → Settings → API
2. Skopiuj **anon public** key

---

## 🛠️ Endpoints

### `POST /generate-history`

Generuje scenariusze przyszłości (pozytywny + negatywny) dla państwa Atlantis.

#### Request

**Headers:**
```http
Content-Type: application/json
Authorization: Bearer YOUR_SUPABASE_ANON_KEY
```

**Body:**
```json
{
  "prompt": "Co jeśli Atlantis zwiększy budżet obronny do 4% PKB?",
  "years": 1
}
```

**Parameters:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `prompt` | string | ✅ | Pytanie "Co jeśli?" dla AI (max 2000 znaków) |
| `years` | number | ✅ | Horyzont czasowy w latach (0.5, 1, 2, 3) |

**Validation:**
- `prompt` musi mieć min. 10 znaków
- `years` musi być w zakresie 0.5-3

#### Response

**Status:** `200 OK`

**Body:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "scenario_title": "Zwiększenie budżetu obronnego Atlantis do 4% PKB",
  "user_prompt": "Co jeśli Atlantis zwiększy budżet obronny do 4% PKB?",
  "time_horizon": "Horyzont: 12 miesięcy (2025-2026)",
  "base_scenario": {
    "label": "Scenariusz pozytywny dla Atlantis",
    "timeline": [
      {
        "year": "Miesiąc 3 (Mar 2025)",
        "title": "Podpisanie umów zbrojeniowych z USA",
        "description": "Atlantis finalizuje zakup systemów obrony powietrznej Patriot oraz myśliwców F-35...",
        "narration_text": "W marcu dwa tysiące dwudziestego piątego roku, Atlantis podpisuje strategiczne umowy zbrojeniowe z USA...",
        "impact": {
          "economy": "Wzrost inwestycji obronnych o 15 miliardów euro rocznie. Rozwój przemysłu zbrojeniowego krajowego.",
          "society": "Wzrost poczucia bezpieczeństwa w społeczeństwie. Debata publiczna o priorytetach budżetowych.",
          "politics": "Wzmocnienie pozycji Atlantis w NATO. Pogłębienie sojuszu z USA i państwami bałtyckimi.",
          "environment": "Neutralny wpływ. Możliwe inwestycje w zieloną obronność (drony solarne, bazy ekologiczne)."
        },
        "uncertainty": 65,
        "audio_url": "data:audio/mpeg;base64,//uQx..."
      },
      {
        "year": "Miesiąc 6 (Jun 2025)",
        "title": "...",
        "description": "...",
        "narration_text": "...",
        "impact": { ... },
        "uncertainty": 70,
        "audio_url": "data:audio/mpeg;base64,..."
      }
      // ... 3 więcej eventów (total: 5)
    ],
    "recommendations": [
      "Dywersyfikacja dostawców technologii obronnych (USA, UE, Izrael)",
      "Inwestycje w przemysł obronny krajowy - budowa fabryk amunicji",
      "Szkolenie rezerw do obsługi nowoczesnego sprzętu"
    ]
  },
  "alternative_scenario": {
    "label": "Scenariusz negatywny dla Atlantis",
    "timeline": [
      // 5 eventów - negatywne konsekwencje
    ],
    "recommendations": [
      // Rekomendacje dla negatywnego scenariusza
    ]
  },
  "created_at": "2025-12-06T10:30:45.123Z"
}
```

#### Error Responses

**400 Bad Request:**
```json
{
  "error": "Invalid request",
  "details": "Prompt must be at least 10 characters long"
}
```

**500 Internal Server Error:**
```json
{
  "error": "OpenAI API error",
  "details": "Insufficient credits. Please add credits to your OpenAI account.",
  "timestamp": "2025-12-06T10:30:45.123Z"
}
```

#### Timing

- **Oczekiwany czas:** 30-60 sekund
- **Timeout:** 120 sekund

---

### `GET /get-scenarios`

Pobiera wszystkie zapisane scenariusze z bazy danych.

#### Request

**Headers:**
```http
Authorization: Bearer YOUR_SUPABASE_ANON_KEY
```

**Query Parameters:** Brak

#### Response

**Status:** `200 OK`

**Body:**
```json
{
  "scenarios": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "scenario_title": "Zwiększenie budżetu obronnego",
      "user_prompt": "Co jeśli...",
      "time_horizon": "Horyzont: 12 miesięcy (2025-2026)",
      "base_scenario": { ... },
      "alternative_scenario": { ... },
      "created_at": "2025-12-06T10:30:45.123Z"
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "scenario_title": "Sankcje UE na eksport chipów",
      "user_prompt": "Co jeśli...",
      "time_horizon": "Horyzont: 24 miesiące (2025-2027)",
      "base_scenario": { ... },
      "alternative_scenario": { ... },
      "created_at": "2025-12-05T14:20:10.456Z"
    }
  ]
}
```

**Sortowanie:** Od najnowszych (`created_at DESC`)

#### Error Responses

**500 Internal Server Error:**
```json
{
  "error": "Database error",
  "details": "Failed to fetch scenarios from KV store"
}
```

---

### `POST /parse-document`

Ekstrahuje tekst z dokumentu (PDF, DOCX, TXT) dla użycia jako kontekst AI.

#### Request

**Headers:**
```http
Content-Type: multipart/form-data
Authorization: Bearer YOUR_SUPABASE_ANON_KEY
```

**Body:**
```
file: [binary data]
```

**Supported formats:**
- `.pdf` — Portable Document Format
- `.docx` — Microsoft Word Document
- `.txt` — Plain Text

**Max file size:** 10 MB

#### Response

**Status:** `200 OK`

**Body:**
```json
{
  "text": "Wyekstrahowany tekst z dokumentu. Lorem ipsum dolor sit amet...",
  "characterCount": 15234,
  "filename": "analiza_geopolityczna.pdf"
}
```

#### Error Responses

**400 Bad Request:**
```json
{
  "error": "Invalid file format",
  "details": "Only PDF, DOCX, and TXT files are supported"
}
```

**413 Payload Too Large:**
```json
{
  "error": "File too large",
  "details": "Maximum file size is 10 MB"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Failed to parse document",
  "details": "PDF parsing error: corrupted file"
}
```

---

## 📊 Data Models

### `FutureScenario`

```typescript
interface FutureScenario {
  id: string;                    // UUID
  scenario_title: string;        // Tytuł scenariusza
  user_prompt: string;           // Oryginalny prompt użytkownika
  time_horizon: string;          // Np. "Horyzont: 12 miesięcy (2025-2026)"
  base_scenario: Scenario;       // Scenariusz pozytywny
  alternative_scenario: Scenario; // Scenariusz negatywny
  created_at: string;            // ISO 8601 timestamp
}
```

### `Scenario`

```typescript
interface Scenario {
  label: string;                 // "Scenariusz pozytywny/negatywny"
  timeline: TimelineEvent[];     // Array 5 wydarzeń
  recommendations: string[];     // Array 3-5 rekomendacji
}
```

### `TimelineEvent`

```typescript
interface TimelineEvent {
  year: string;                  // "Miesiąc 3 (Mar 2025)"
  title: string;                 // Tytuł wydarzenia
  description: string;           // Szczegółowy opis (200-300 słów)
  narration_text: string;        // Tekst do narracji (60-80 słów)
  impact: ImpactIndicators;      // Wpływ na różne obszary
  uncertainty: number;           // 0-100 (%)
  audio_url?: string;            // Data URL audio (optional)
  image_url?: string;            // URL obrazu (optional, future)
}
```

### `ImpactIndicators`

```typescript
interface ImpactIndicators {
  economy: string;               // Wpływ na gospodarkę
  society: string;               // Wpływ na społeczeństwo
  politics: string;              // Wpływ na politykę
  environment: string;           // Wpływ na środowisko
}
```

---

## ❌ Error Handling

### Error Response Format

Wszystkie błędy zwracają ten sam format:

```json
{
  "error": "Krótki opis błędu",
  "details": "Szczegółowe informacje techniczne",
  "timestamp": "2025-12-06T10:30:45.123Z"
}
```

### HTTP Status Codes

| Code | Znaczenie | Przykład |
|------|-----------|----------|
| `200` | Success | Scenariusz wygenerowany pomyślnie |
| `400` | Bad Request | Nieprawidłowe parametry (prompt zbyt krótki) |
| `401` | Unauthorized | Brak lub nieprawidłowy Authorization header |
| `413` | Payload Too Large | Plik większy niż 10 MB |
| `429` | Too Many Requests | Rate limit exceeded (OpenAI) |
| `500` | Internal Server Error | Błąd serwera lub zewnętrznego API |
| `503` | Service Unavailable | OpenAI/ElevenLabs API down |

### Common Errors

#### OpenAI API Error

```json
{
  "error": "OpenAI API error",
  "details": "Rate limit exceeded. Please try again in 20 seconds.",
  "timestamp": "2025-12-06T10:30:45.123Z"
}
```

**Rozwiązanie:** Poczekaj i spróbuj ponownie.

#### ElevenLabs API Error

```json
{
  "error": "ElevenLabs TTS error",
  "details": "Quota exceeded. You've used 10,000/10,000 characters this month.",
  "timestamp": "2025-12-06T10:30:45.123Z"
}
```

**Rozwiązanie:** Upgrade plan lub poczekaj do nowego miesiąca.

#### Database Error

```json
{
  "error": "Database error",
  "details": "Connection timeout to Supabase",
  "timestamp": "2025-12-06T10:30:45.123Z"
}
```

**Rozwiązanie:** Sprawdź połączenie lub status Supabase.

---

## ⏱️ Rate Limits

### Supabase Edge Functions

- **Free tier:** 500,000 invocations/month
- **Timeout:** 120 sekund per request

### OpenAI

- **GPT-4:** 
  - Free trial: ~$5 credit
  - Rate limit: 60 requests/minute (tier 1)
  - Cost: ~$0.03 per scenario

### ElevenLabs

- **Free tier:**
  - 10,000 characters/month
  - ~125 narrationów (80 słów każda)
- **Rate limit:** 10 requests/second

---

## 📝 Examples

### Example 1: Generate Scenario (cURL)

```bash
curl -X POST \
  https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-a8ca3b70/generate-history \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPABASE_ANON_KEY" \
  -d '{
    "prompt": "Co jeśli Atlantis podwoi inwestycje w OZE?",
    "years": 1
  }'
```

### Example 2: Generate Scenario (JavaScript)

```javascript
const response = await fetch(
  `https://${projectId}.supabase.co/functions/v1/make-server-a8ca3b70/generate-history`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`
    },
    body: JSON.stringify({
      prompt: 'Co jeśli Atlantis podwoi inwestycje w OZE?',
      years: 1
    })
  }
);

const scenario = await response.json();
console.log(scenario);
```

### Example 3: Get All Scenarios (Python)

```python
import requests

response = requests.get(
    f"https://{project_id}.supabase.co/functions/v1/make-server-a8ca3b70/get-scenarios",
    headers={
        "Authorization": f"Bearer {anon_key}"
    }
)

scenarios = response.json()["scenarios"]
print(f"Found {len(scenarios)} scenarios")
```

### Example 4: Upload Document (JavaScript)

```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);

const response = await fetch(
  `https://${projectId}.supabase.co/functions/v1/make-server-a8ca3b70/parse-document`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${publicAnonKey}`
    },
    body: formData
  }
);

const { text, characterCount } = await response.json();
console.log(`Extracted ${characterCount} characters from document`);
```

---

## 🧪 Testing

### Test with Postman

1. Import collection: [Download Postman Collection](./postman_collection.json)
2. Set environment variables:
   - `base_url`: `https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-a8ca3b70`
   - `anon_key`: Your Supabase anon key

### Test with Insomnia

```json
{
  "name": "Generate Scenario",
  "method": "POST",
  "url": "{{ base_url }}/generate-history",
  "headers": {
    "Content-Type": "application/json",
    "Authorization": "Bearer {{ anon_key }}"
  },
  "body": {
    "prompt": "Co jeśli Atlantis zwiększy budżet obronny?",
    "years": 1
  }
}
```

---

## 📚 Related Documentation

- [README.md](./README.md) — Ogólny przegląd projektu
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Architektura techniczna
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Instrukcje wdrożenia

---

**Pytania?** Otwórz [Issue](https://github.com/YOUR_USERNAME/scenariusze-przyszlosci/issues) na GitHubie!
