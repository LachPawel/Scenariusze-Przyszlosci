# 🚀 Deployment Guide

Przewodnik wdrożenia projektu **Scenariusze Przyszłości** na serwer hackathonowy lub produkcję.

## 📋 Spis treści

- [Wymagania](#wymagania)
- [Deployment na Vercel (Frontend)](#deployment-na-vercel)
- [Deployment Supabase (Backend)](#deployment-supabase)
- [Konfiguracja zmiennych środowiskowych](#konfiguracja-zmiennych-środowiskowych)
- [Deployment Edge Functions](#deployment-edge-functions)
- [Produkcyjna baza danych](#produkcyjna-baza-danych)
- [Monitoring i logi](#monitoring-i-logi)
- [Troubleshooting](#troubleshooting)

---

## ✅ Wymagania

### Przed deploymentem upewnij się, że masz:

- ✅ Konto [Vercel](https://vercel.com) (darmowe dla projektów hobby)
- ✅ Konto [Supabase](https://supabase.com) (darmowy tier wystarczy)
- ✅ Klucz API [OpenAI](https://platform.openai.com/api-keys) (płatny, ~$5-20 na hackathon)
- ✅ Klucz API [ElevenLabs](https://elevenlabs.io) (darmowy tier: 10k znaków/miesiąc)
- ✅ Repozytorium Git (GitHub/GitLab)

### Koszty (szacunkowe dla hackathonu):

| Serwis | Plan | Koszt |
|--------|------|-------|
| Vercel | Hobby | **Darmowy** |
| Supabase | Free tier | **Darmowy** (500 MB DB, 2 GB transfer) |
| OpenAI | Pay-as-you-go | **~$10-20** (zależy od użycia) |
| ElevenLabs | Free | **Darmowy** (10k znaków/mc) |
| **TOTAL** | | **~$10-20** |

---

## 🌐 Deployment na Vercel

### Metoda 1: Automatyczny deploy z GitHub

1. **Push kodu do GitHub:**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/scenariusze-przyszlosci.git
   git branch -M main
   git push -u origin main
   ```

2. **Połącz z Vercel:**
   - Wejdź na [vercel.com/new](https://vercel.com/new)
   - Kliknij **"Import Git Repository"**
   - Wybierz swoje repo
   - Framework: **Vite**
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `dist`

3. **Deploy!**
   - Kliknij **"Deploy"**
   - Vercel automatycznie zbuduje i wdroży aplikację
   - Dostaniesz URL typu: `https://scenariusze-przyszlosci.vercel.app`

### Metoda 2: Deploy z CLI

```bash
# Zainstaluj Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow the prompts:
# - Link to existing project? No
# - Project name: scenariusze-przyszlosci
# - Framework: Vite
# - Deploy? Yes

# Production deploy
vercel --prod
```

### Konfiguracja build (vercel.json):

Utwórz `vercel.json` w root projektu:

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "env": {
    "VITE_SUPABASE_URL": "@supabase-url",
    "VITE_SUPABASE_ANON_KEY": "@supabase-anon-key"
  }
}
```

---

## 🗄️ Deployment Supabase

### 1. Utwórz projekt

1. Wejdź na [app.supabase.com](https://app.supabase.com)
2. Kliknij **"New Project"**
3. Wybierz organizację (lub utwórz nową)
4. Wypełnij:
   - **Name:** `scenariusze-przyszlosci`
   - **Database Password:** (zapisz w bezpiecznym miejscu!)
   - **Region:** `Europe (Frankfurt)` lub najbliższy
5. Kliknij **"Create new project"** (займet ~2 min)

### 2. Skonfiguruj zmienne środowiskowe

Po utworzeniu projektu znajdź w **Settings** → **API**:

```env
SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**⚠️ UWAGA:** `SUPABASE_SERVICE_ROLE_KEY` to **super secret** — nigdy nie expose w frontendzie!

### 3. Tabela KV Store (automatyczna)

Tabela `kv_store_a8ca3b70` jest tworzona automatycznie przez Edge Function przy pierwszym wywołaniu. Jeśli chcesz ją utworzyć ręcznie:

1. Przejdź do **SQL Editor**
2. Uruchom:

```sql
CREATE TABLE IF NOT EXISTS kv_store_a8ca3b70 (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_kv_store_key_prefix 
ON kv_store_a8ca3b70 (key text_pattern_ops);
```

---

## 🔧 Deployment Edge Functions

### 1. Zainstaluj Supabase CLI

```bash
# macOS
brew install supabase/tap/supabase

# Windows (Scoop)
scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
scoop install supabase

# Linux
brew install supabase/tap/supabase
```

### 2. Login do Supabase

```bash
supabase login
```

Zostaniesz przekierowany do przeglądarki — zaloguj się i autoryzuj CLI.

### 3. Link do projektu

```bash
supabase link --project-ref YOUR_PROJECT_REF
```

**Gdzie znaleźć `project-ref`?**
- Dashboard → Settings → General → **Reference ID**
- Lub z URL: `https://app.supabase.com/project/[PROJECT_REF]`

### 4. Deploy Edge Function

```bash
# Deploy wszystkich functions
supabase functions deploy

# Lub tylko konkretnej
supabase functions deploy make-server-a8ca3b70
```

**Output:**
```
Deploying Function... (100%)
Function URL: https://xxxxx.supabase.co/functions/v1/make-server-a8ca3b70
```

### 5. Ustawienie secrets dla Edge Function

```bash
# OpenAI API Key
supabase secrets set OPENAI_API_KEY=sk-...

# ElevenLabs API Key
supabase secrets set ELEVENLABS_API_KEY=...

# ElevenLabs Voice ID (opcjonalne)
supabase secrets set ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM

# Verify
supabase secrets list
```

---

## 🔐 Konfiguracja zmiennych środowiskowych

### Frontend (Vercel)

Dodaj zmienne w **Vercel Dashboard** → **Settings** → **Environment Variables**:

| Key | Value | Environment |
|-----|-------|-------------|
| `VITE_SUPABASE_URL` | `https://xxxxx.supabase.co` | Production, Preview, Development |
| `VITE_SUPABASE_ANON_KEY` | `eyJ...` | Production, Preview, Development |

**⚠️ Pamiętaj o prefiksie `VITE_`** — Vite wymaga tego dla zmiennych dostępnych w przeglądarce!

### Backend (Supabase Edge Functions)

Używaj `supabase secrets set`:

```bash
# Lista wszystkich wymaganych secrets
supabase secrets set OPENAI_API_KEY=sk-...
supabase secrets set ELEVENLABS_API_KEY=...
supabase secrets set ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
supabase secrets set SUPABASE_URL=https://xxxxx.supabase.co
supabase secrets set SUPABASE_ANON_KEY=eyJ...
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

**Sprawdzenie:**
```bash
supabase secrets list
```

---

## 🗄️ Produkcyjna baza danych

### Migracja danych (opcjonalne)

Jeśli masz dane lokalne, które chcesz przenieść:

```bash
# Dump z local DB
supabase db dump -f dump.sql

# Import do production
supabase db push
```

### Backup

Supabase **automatycznie tworzy backupy** (Free tier: 7 dni retention).

Manualny backup:
```bash
# Zrzut SQL
supabase db dump > backup_$(date +%Y%m%d).sql

# Backup konkretnej tabeli
supabase db dump --data-only --table kv_store_a8ca3b70 > kv_backup.sql
```

### Indeksy dla performance

```sql
-- Przyspieszenie wyszukiwania po key prefix
CREATE INDEX IF NOT EXISTS idx_kv_prefix 
ON kv_store_a8ca3b70 (key text_pattern_ops);

-- Przyspieszenie sortowania po dacie
CREATE INDEX IF NOT EXISTS idx_kv_created 
ON kv_store_a8ca3b70 (created_at DESC);
```

---

## 📊 Monitoring i logi

### Frontend (Vercel)

1. **Logs:**
   - Dashboard → **Deployments** → kliknij deployment → **View Function Logs**

2. **Analytics:**
   - Dashboard → **Analytics** (darmowe dla Hobby tier)

3. **Real-time logs z CLI:**
   ```bash
   vercel logs <deployment-url> --follow
   ```

### Backend (Supabase)

1. **Edge Function logs:**
   ```bash
   # Real-time streaming
   supabase functions logs make-server-a8ca3b70 --follow
   
   # Last 100 lines
   supabase functions logs make-server-a8ca3b70 --limit 100
   ```

2. **Database logs:**
   - Dashboard → **Logs** → **Database Logs**

3. **Monitoring w dashboardzie:**
   - Dashboard → **Reports** — CPU, memory, requests

### Error tracking (opcjonalne)

Dodaj [Sentry](https://sentry.io) dla advanced error tracking:

```bash
npm install @sentry/react
```

```typescript
// src/main.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://xxxxx@xxxxx.ingest.sentry.io/xxxxx",
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});
```

---

## 🐛 Troubleshooting

### Problem: "Failed to fetch" przy wywołaniu API

**Przyczyna:** CORS lub zły URL do Edge Function.

**Rozwiązanie:**
1. Sprawdź czy Edge Function jest wdrożona:
   ```bash
   supabase functions list
   ```
2. Sprawdź URL w `utils/supabase/info.tsx`
3. Sprawdź CORS w `supabase/functions/server/index.tsx`:
   ```typescript
   app.use('*', cors({ origin: '*' }));
   ```

### Problem: "Missing API key" w Edge Function

**Przyczyna:** Secrets nie są ustawione.

**Rozwiązanie:**
```bash
supabase secrets set OPENAI_API_KEY=sk-...
supabase secrets set ELEVENLABS_API_KEY=...

# Re-deploy po ustawieniu secrets
supabase functions deploy make-server-a8ca3b70
```

### Problem: Build fails na Vercel

**Przyczyna:** Brakujące zmienne środowiskowe lub błąd TypeScript.

**Rozwiązanie:**
1. Sprawdź logi build w Vercel Dashboard
2. Dodaj zmienne środowiskowe (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
3. Test lokalnie:
   ```bash
   npm run build
   ```

### Problem: Scenariusze nie zapisują się w bazie

**Przyczyna:** Brak tabeli `kv_store_a8ca3b70` lub błędne credentials.

**Rozwiązanie:**
1. Sprawdź czy `SUPABASE_SERVICE_ROLE_KEY` jest ustawiony w secrets
2. Utwórz tabelę ręcznie (patrz sekcja "Tabela KV Store")
3. Sprawdź logi Edge Function:
   ```bash
   supabase functions logs make-server-a8ca3b70
   ```

### Problem: ElevenLabs zwraca 401 Unauthorized

**Przyczyna:** Nieprawidłowy API key lub brak credits.

**Rozwiązanie:**
1. Sprawdź API key na [elevenlabs.io](https://elevenlabs.io)
2. Zweryfikuj limity (Free tier: 10k znaków/mc)
3. Sprawdź secret:
   ```bash
   supabase secrets list | grep ELEVENLABS
   ```

### Problem: Slow performance / timeouts

**Przyczyna:** OpenAI API jest wolne lub limit rate.

**Rozwiązanie:**
1. Zwiększ timeout w Edge Function (domyślnie 30s):
   ```typescript
   // W Supabase Dashboard → Edge Functions → Settings
   // Max execution time: 60s
   ```
2. Użyj `gpt-4o-mini` zamiast `gpt-4` (szybszy i tańszy)
3. Dodaj cache dla powtarzających się zapytań

---

## 📈 Performance Tips

### 1. Optymalizacja bundle size

```bash
# Analyze bundle
npm run build
npx vite-bundle-visualizer
```

**Usuń nieużywane dependencies:**
```bash
npm prune
```

### 2. Caching w Edge Functions

```typescript
// Dodaj cache dla częstych zapytań
const cache = new Map<string, any>();

app.post('/generate-history', async (c) => {
  const cacheKey = JSON.stringify(await c.req.json());
  
  if (cache.has(cacheKey)) {
    return c.json(cache.get(cacheKey));
  }
  
  const result = await generateScenario(/* ... */);
  cache.set(cacheKey, result);
  
  return c.json(result);
});
```

### 3. Lazy loading komponentów

```typescript
// App.tsx
import { lazy, Suspense } from 'react';

const FutureVisualizationPage = lazy(() => 
  import('./components/FutureVisualizationPage')
);

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <FutureVisualizationPage />
    </Suspense>
  );
}
```

---

## ✅ Deployment Checklist

Przed wdrożeniem na hackathon:

- [ ] Frontend zdeployowany na Vercel
- [ ] Edge Functions wdrożone na Supabase
- [ ] Wszystkie secrets ustawione (OpenAI, ElevenLabs, Supabase)
- [ ] Tabela `kv_store_a8ca3b70` utworzona
- [ ] Test end-to-end: utworzenie scenariusza → zapis → odczyt
- [ ] CORS skonfigurowany prawidłowo
- [ ] Environment variables w Vercel
- [ ] Monitoring i logi działają
- [ ] README zaktualizowany z production URLs
- [ ] `.env` NIE jest w repozytorium (tylko `.env.example`)

---

## 🎉 Gotowe!

Aplikacja powinna być dostępna pod:
- **Frontend:** `https://scenariusze-przyszlosci.vercel.app`
- **Backend API:** `https://xxxxx.supabase.co/functions/v1/make-server-a8ca3b70`

**Powodzenia na hackathonie! 🚀**
