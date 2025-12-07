# 🌍 Scenariusze Przyszłości — Future Scenarios Platform

> **Interaktywna platforma hackathonowa** do eksploracji scenariuszy przyszłości dla fikcyjnego państwa **Atlantis** z wykorzystaniem AI, interaktywnej mapy 3D i narracji audio.

[![React](https://img.shields.io/badge/React-18.3-61dafb?logo=react)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38bdf8?logo=tailwindcss)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ecf8e?logo=supabase)](https://supabase.com)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-412991?logo=openai)](https://openai.com)
[![ElevenLabs](https://img.shields.io/badge/ElevenLabs-Voice-000000)](https://elevenlabs.io)

![Scenariusze Przyszłości](https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&h=400&fit=crop)

---

## 📋 Spis treści

- [O projekcie](#-o-projekcie)
- [Państwo Atlantis](#-państwo-atlantis)
- [Funkcje](#-funkcje)
- [Architektura](#-architektura)
- [Technologie](#-technologie)
- [Instalacja](#-instalacja)
- [Konfiguracja](#-konfiguracja)
- [Użycie](#-użycie)
- [API](#-api)
- [Struktura projektu](#-struktura-projektu)
- [Pewniki sytuacji międzynarodowej](#-pewniki-sytuacji-międzynarodowej)
- [Roadmap](#-roadmap)
- [Dokumentacja](#-dokumentacja)
- [Współpraca](#-współpraca)
- [Licencja](#-licencja)

---

## 🎯 O projekcie

**Scenariusze Przyszłości** to prototyp narzędzia foresightowego wzorowanego na systemach analitycznych MSZ (Ministerstwo Spraw Zagranicznych). Platforma łączy:

- 🤖 **Modele językowe AI** (OpenAI GPT-4) — generowanie dwóch scenariuszy (pozytywnego i negatywnego)
- 🌐 **Interaktywną mapę 3D** (Globe.gl) — wizualizacja wpływu wydarzeń na regiony świata
- ⏱️ **Oś czasu** — prezentacja kluczowych momentów w stylu rządowym (GOV.PL)
- 🎙️ **Narrację głosową** (ElevenLabs) — audio komentarz do każdego wydarzenia
- 📊 **Ocenę niepewności** — dopasowaną do specyfiki państwa Atlantis
- 📄 **Upload dokumentów** (PDF/DOCX/TXT) — automatyczny kontekst dla AI

### Cel projektu

Umożliwienie eksploracji **wielowarstwowych, wyjaśnialnych prognoz** dotyczących potencjalnych kierunków rozwoju sytuacji międzynarodowej oraz ich wpływu na interes państwa Atlantis w horyzoncie **12/24/36 miesięcy**.

---

## 🏛️ Państwo Atlantis

**Atlantis** to fikcyjne państwo europejskie służące jako case study dla platformy:

| Parametr | Wartość |
|----------|---------|
| **Status** | Członek UE i NATO od 1997 |
| **Populacja** | 28 mln mieszkańców |
| **Gospodarka** | Przemysł ciężki, AI/technologie, OZE (odnawialne źródła energii) |
| **Obronność** | 150 tys. armia zawodowa |
| **Położenie** | Europa Środkowo-Wschodnia (fikcyjne) |
| **Wyzwania** | Zależność energetyczna, presja geopolityczna, transformacja cyfrowa |

---

## ✨ Funkcje

### 🎨 Interfejs użytkownika

- **Minimalistyczny design GOV.PL** — biało-czarna kolorystyka w stylu rządowym
- **Chat po lewej stronie** — wpisywanie scenariuszy "co jeśli" dla Atlantis
- **Glob 3D po prawej** — interaktywna wizualizacja wpływu wydarzeń na regiony
- **Responsywny layout** — dopasowanie do desktop i mobile

### 🤖 Generowanie scenariuszy AI

- **Dwa scenariusze równolegle**:
  - ✅ **Pozytywny** — korzystne wydarzenia dla Atlantis
  - ⚠️ **Negatywny** — niekorzystne wydarzenia dla Atlantis
- **Ocena niepewności** — wskaźnik wiarygodności prognozy (0-100%)
- **Wpływ na regiony** — analiza gospodarki, społeczeństwa, polityki, środowiska
- **Rekomendacje** — sugestie działań dla decydentów Atlantis

### 📚 Upload dokumentów

- **Wspierane formaty**: PDF, DOCX, TXT
- **Automatyczne przetwarzanie** — dokument działa jako kontekst dla AI
- **Background processing** — nie blokuje interfejsu
- **Ekstrahowanie tekstu** — na backendzie (Supabase Edge Function)

### 🎙️ Narracja głosowa

- **ElevenLabs TTS** — synteza mowy dla każdego wydarzenia
- **Automatyczne odtwarzanie** — podczas przechodzenia przez timeline
- **Kontrola audio** — play/pause, mute, skip
- **Cache narrationów** — optymalizacja wydajności

### 💾 Baza danych

- **Supabase KV Store** — wszystkie scenariusze zapisywane automatycznie
- **Instant loading** — szybkie ładowanie zapisanych scenariuszy na stronie głównej
- **Historia analiz** — przeglądanie poprzednich scenariuszy

---

## 🏗️ Architektura

Aplikacja wykorzystuje **architekturę trójwarstwową**:

```
┌─────────────────┐
│    Frontend     │  React + Tailwind + Motion
│   (App.tsx)     │  
└────────┬────────┘
         │
         │ HTTPS
         ▼
┌─────────────────┐
│  Supabase Edge  │  Hono.js Web Server
│   Function      │  (API Routes + Business Logic)
└────────┬────────┘
         │
         │ SQL
         ▼
┌─────────────────┐
│   Supabase DB   │  PostgreSQL (KV Store)
│   (kv_store)    │
└─────────────────┘
```

### Flow generowania scenariusza

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Backend
    participant OpenAI
    participant ElevenLabs
    participant Supabase

    User->>Frontend: Wpisuje prompt "Co jeśli...?"
    Frontend->>Backend: POST /generate-history
    Backend->>OpenAI: Generuj scenariusze (base + alternative)
    OpenAI-->>Backend: JSON z timeline + events
    Backend->>ElevenLabs: Generuj narrację dla eventów
    ElevenLabs-->>Backend: Audio URLs
    Backend->>Supabase: Zapisz scenariusz w KV store
    Backend-->>Frontend: Pełny scenariusz
    Frontend->>User: Wizualizacja + timeline + audio
```

---

## 🛠️ Technologie

### Frontend

| Technologia | Wersja | Opis |
|-------------|--------|------|
| **React** | 18.3 | Biblioteka UI |
| **Tailwind CSS** | 4.0 | Utility-first CSS framework |
| **Motion** | Latest | Animacje (dawniej Framer Motion) |
| **Globe.gl** | Latest | Interaktywna mapa 3D |
| **Lucide React** | Latest | Ikony |
| **TypeScript** | 5.x | Type safety |

### Backend

| Technologia | Wersja | Opis |
|-------------|--------|------|
| **Supabase** | Latest | Backend-as-a-Service |
| **Hono.js** | Latest | Web framework dla Edge Functions |
| **Deno** | Latest | Runtime dla Edge Functions |
| **PostgreSQL** | Latest | Baza danych (KV store) |

### Zewnętrzne API

| Serwis | Cel |
|--------|-----|
| **OpenAI GPT-4** | Generowanie scenariuszy i analizy |
| **ElevenLabs** | Synteza mowy (narracja) |
| **Supabase Storage** | Przechowywanie plików (opcjonalne) |

---

## 🚀 Instalacja

### Wymagania wstępne

- **Node.js** 18+ ([pobierz](https://nodejs.org))
- **npm** lub **yarn**
- Konto **Supabase** ([zarejestruj się](https://supabase.com))
- Klucz API **OpenAI** ([get API key](https://platform.openai.com/api-keys))
- Klucz API **ElevenLabs** ([get API key](https://elevenlabs.io))

### Krok 1: Klonowanie repozytorium

```bash
git clone https://github.com/YOUR_USERNAME/scenariusze-przyszlosci.git
cd scenariusze-przyszlosci
```

### Krok 2: Instalacja zależności

```bash
npm install
```

### Krok 3: Konfiguracja Supabase

1. Utwórz nowy projekt w [Supabase Dashboard](https://app.supabase.com)
2. Znajdź swoje kredencjały w **Settings** → **API**:
   - `Project URL`
   - `anon public key`
   - `service_role key`

### Krok 4: Zmienne środowiskowe

Platforma automatycznie prosi o klucze API przez UI. Będziesz potrzebować:

```env
# OpenAI
OPENAI_API_KEY=sk-...

# ElevenLabs
ELEVENLABS_API_KEY=...
ELEVENLABS_VOICE_ID=... (opcjonalne, domyślnie używany Adam)

# Supabase (automatycznie dodane)
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### Krok 5: Deploy Edge Function

Edge function znajduje się w `/supabase/functions/server/index.tsx`. Uruchom projekt - Figma Make automatycznie skonfiguruje backend.

### Krok 6: Uruchomienie aplikacji

```bash
npm run dev
```

Aplikacja dostępna pod adresem: `http://localhost:5173`

---

## ⚙️ Konfiguracja

### Dostosowanie AI

Edytuj `/supabase/functions/server/index.tsx` aby zmienić:

```typescript
// Linia ~591 - System prompt dla AI
const systemPrompt = `
Jesteś zaawansowanym systemem analitycznym...
// Dostosuj instrukcje dla AI
`;
```

### Pewniki sytuacji międzynarodowej

System uwzględnia następujące **pewniki** z wagami istotności:

```typescript
const globalSituation = {
  gpu_crisis: "Katastrofa w produkcji GPU -60% (waga: 0.9)",
  automotive_crisis: "Kryzys motoryzacyjny w Europie (waga: 0.85)",
  euro_recession: "Recesja strefy euro -1.5% PKB (waga: 0.95)",
  ukraine_ceasefire: "Słaby rozejm na Ukrainie (waga: 0.8)",
  energy_revolution: "Tania ropa 30-35 USD/bbl (waga: 0.75)"
};
```

### Dostosowanie narracji

Zmień głos ElevenLabs w zmiennych środowiskowych:

```env
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM  # Adam (domyślny)
# Lub wybierz inny z: https://elevenlabs.io/voice-library
```

---

## 📖 Użycie

### 1. Tworzenie scenariusza

1. Wpisz pytanie w formacie "Co jeśli...?" (np. "Co jeśli Atlantis zwiększy budżet obronny do 4% PKB?")
2. Wybierz horyzont czasowy: **12, 24 lub 36 miesięcy**
3. (Opcjonalnie) Załącz dokument PDF/DOCX/TXT jako kontekst
4. Kliknij **"Utwórz scenariusz"**

### 2. Eksploracja scenariuszy

- **Przełączaj między scenariuszami**: Pozytywny ↔️ Negatywny
- **Nawiguj po timeline**: Użyj strzałek lub kliknij na oś czasu
- **Słuchaj narracji**: Automatyczne odtwarzanie lub manualne sterowanie
- **Obracaj globem**: Kliknij i przeciągnij mapę 3D
- **Sprawdź wpływ**: Zobacz jak wydarzenia wpływają na gospodarkę, społeczeństwo, politykę

### 3. Zapisane scenariusze

- Wszystkie scenariusze są **automatycznie zapisywane** w bazie
- Kliknij przykładowy scenariusz na stronie głównej aby go załadować
- Historia pozostaje dostępna między sesjami

---

## 🔌 API

### Endpoints

#### `POST /make-server-a8ca3b70/generate-history`

Generuje scenariusze przyszłości dla Atlantis.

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
  "scenario_title": "Zwiększenie budżetu obronnego Atlantis do 4% PKB",
  "user_prompt": "Co jeśli...",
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
          "economy": "Wzrost inwestycji obronnych",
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
  "created_at": "2025-01-15T10:30:00Z"
}
```

#### `GET /make-server-a8ca3b70/get-scenarios`

Pobiera wszystkie zapisane scenariusze.

**Response:**
```json
{
  "scenarios": [
    { /* scenariusz 1 */ },
    { /* scenariusz 2 */ }
  ]
}
```

#### `POST /make-server-a8ca3b70/parse-document`

Ekstrahuje tekst z dokumentu (PDF/DOCX/TXT).

**Request:**
```
Content-Type: multipart/form-data
file: [binary]
```

**Response:**
```json
{
  "text": "Wyekstrahowany tekst...",
  "characterCount": 15234
}
```

---

## 📁 Struktura projektu

```
scenariusze-przyszlosci/
├── public/                    # Pliki statyczne
├── src/
│   ├── components/            # Komponenty React
│   │   ├── HomePage.tsx       # Strona główna + formularz
│   │   ├── FutureVisualizationPage.tsx  # Wizualizacja scenariuszy
│   │   ├── ScenarioLoadingScreen.tsx    # Ekran ładowania
│   │   └── ui/                # Komponenty UI
│   │       ├── spiral-animation.tsx
│   │       └── ...
│   ├── lib/
│   │   ├── types.ts           # TypeScript typy
│   │   └── utils.ts           # Utility functions
│   ├── styles/
│   │   └── globals.css        # Tailwind + custom styles
│   ├── utils/
│   │   └── supabase/
│   │       └── info.tsx       # Supabase config
│   ├── App.tsx                # Root component
│   └── main.tsx               # Entry point
├── supabase/
│   └── functions/
│       └── server/
│           ├── index.tsx      # Hono.js server + routes
│           └── kv_store.tsx   # KV database utilities
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 🌐 Pewniki sytuacji międzynarodowej

System AI uwzględnia następujące **pewniki** jako kontekst przy generowaniu każdego scenariusza:

### 1. **Katastrofa w produkcji GPU** (-60%)
- **Waga**: 0.9 (bardzo wysoka istotność)
- **Wpływ**: Opóźnienia w transformacji AI, wzrost cen chipów, problemy dla sektora technologicznego Atlantis

### 2. **Kryzys motoryzacyjny w Europie**
- **Waga**: 0.85 (wysoka istotność)
- **Wpływ**: Spadek eksportu, przemiany w przemyśle ciężkim Atlantis, presja na elektryfikację

### 3. **Recesja strefy euro** (-1.5% PKB)
- **Waga**: 0.95 (krytyczna istotność)
- **Wpływ**: Obniżenie popytu na eksport z Atlantis, presja budżetowa, ryzyko społecznych napięć

### 4. **Słaby rozejm na Ukrainie**
- **Waga**: 0.8 (wysoka istotność)
- **Wpływ**: Niestabilność w regionie, zwiększone wydatki obronne, presja migracyjna

### 5. **Rewolucja energetyczna** (ropa 30-35 USD/bbl)
- **Waga**: 0.75 (średnia-wysoka istotność)
- **Wpływ**: Szansa dla importu energii, presja na sektor OZE, geopolityczne konsekwencje

**AI automatycznie dopasowuje wagi** podczas analizy wpływu każdego wydarzenia na Atlantis.

---

## 🗺️ Roadmap

### ✅ Wersja 1.0 (Obecna)
- [x] Generowanie scenariuszy pozytywnych/negatywnych
- [x] Interaktywny glob 3D
- [x] Narracja ElevenLabs
- [x] Upload dokumentów (PDF/DOCX/TXT)
- [x] Zapis w bazie danych
- [x] Oś czasu w stylu GOV.PL

### 🚧 Wersja 1.1 (W planach)
- [ ] Eksport scenariuszy do PDF
- [ ] Porównywanie wielu scenariuszy side-by-side
- [ ] Współdzielenie scenariuszy przez link
- [ ] Улучшение wizualizacji wpływu na mapie
- [ ] Wskaźniki ekonomiczne w czasie rzeczywistym

### 🔮 Wersja 2.0 (Przyszłość)
- [ ] Multi-tenant (wiele państw, nie tylko Atlantis)
- [ ] Collaborative scenario planning (zespołowa praca)
- [ ] Integracja z danymi real-time (RSS, APIs)
- [ ] ML-based uncertainty prediction
- [ ] Zaawansowane filtry i wyszukiwanie scenariuszy

---

## 📚 Dokumentacja

Pełna dokumentacja projektu:

- 📖 **[README.md](./README.md)** — Ogólny przegląd (ten plik)
- ⚡ **[QUICKSTART.md](./QUICKSTART.md)** — Szybki start w 5 minut
- 🏗️ **[ARCHITECTURE.md](./ARCHITECTURE.md)** — Architektura techniczna
- 🚀 **[DEPLOYMENT.md](./DEPLOYMENT.md)** — Instrukcje wdrożenia
- 🔌 **[API.md](./API.md)** — Dokumentacja API
- 🤝 **[CONTRIBUTING.md](./CONTRIBUTING.md)** — Przewodnik kontrybucji
- 📝 **[CHANGELOG.md](./CHANGELOG.md)** — Historia zmian
- 🔒 **[SECURITY.md](./SECURITY.md)** — Polityka bezpieczeństwa
- 📜 **[CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)** — Kodeks postępowania
- 📄 **[LICENSE](./LICENSE)** — Licencja MIT

---

## 🤝 Współpraca

Projekt hackathonowy otwarty na kontrybucje!

1. **Fork** repozytorium
2. **Utwórz branch** dla swojej funkcji (`git checkout -b feature/AmazingFeature`)
3. **Commit** zmian (`git commit -m 'Add some AmazingFeature'`)
4. **Push** do brancha (`git push origin feature/AmazingFeature`)
5. Otwórz **Pull Request**

### Standardy kodu

- **ESLint** + **Prettier** dla formatowania
- **TypeScript strict mode**
- **Tailwind CSS** (bez inline styles)
- **Konwencja nazewnictwa**: `kebab-case` dla plików, `PascalCase` dla komponentów

---

## 📄 Licencja

MIT License - użyj swobodnie w projektach hackathonowych i edukacyjnych.

---

## 👥 Autorzy

- Bartosz Idzik
- Paweł Lach

**Tech Stack Credits:**
- [React](https://react.dev) — Meta
- [Tailwind CSS](https://tailwindcss.com) — Tailwind Labs
- [Supabase](https://supabase.com) — Supabase Inc.
- [OpenAI](https://openai.com) — OpenAI
- [ElevenLabs](https://elevenlabs.io) — ElevenLabs
- [Globe.gl](https://globe.gl) — Vasco Asturiano

---


---

<div align="center">

**🌍 Scenariusze Przyszłości** — Eksploruj przyszłość Atlantis

[![GitHub](https://img.shields.io/github/stars/YOUR_USERNAME/scenariusze-przyszlosci?style=social)](https://github.com/YOUR_USERNAME/scenariusze-przyszlosci)

</div>