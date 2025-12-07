# ⚡ Quick Start Guide

Uruchom **Scenariusze Przyszłości** lokalnie w **5 minut**!

---

## 📦 Wymagania

- Node.js 18+ ([pobierz](https://nodejs.org))
- npm lub yarn
- Klucz API OpenAI ([get key](https://platform.openai.com/api-keys))
- Klucz API ElevenLabs ([get key](https://elevenlabs.io))
- Konto Supabase ([zarejestruj się](https://supabase.com))

---

## 🚀 Instalacja (5 kroków)

### 1️⃣ Sklonuj repo

```bash
git clone https://github.com/YOUR_USERNAME/scenariusze-przyszlosci.git
cd scenariusze-przyszlosci
```

### 2️⃣ Zainstaluj zależności

```bash
npm install
```

### 3️⃣ Skonfiguruj Supabase

1. Utwórz projekt na [app.supabase.com](https://app.supabase.com)
2. Przejdź do **Settings** → **API**
3. Skopiuj:
   - `Project URL` → `SUPABASE_URL`
   - `anon public key` → `SUPABASE_ANON_KEY`
   - `service_role key` → `SUPABASE_SERVICE_ROLE_KEY`

### 4️⃣ Utwórz plik `.env`

```bash
cp .env.example .env
```

Wypełnij wartości w `.env`:

```env
# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Frontend (te same wartości!)
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...

# OpenAI
OPENAI_API_KEY=sk-...

# ElevenLabs
ELEVENLABS_API_KEY=...
ELEVENLABS_VOICE_ID=21m00Tcm4TlvDq8ikWAM
```

### 5️⃣ Uruchom aplikację

```bash
npm run dev
```

Aplikacja dostępna pod: **http://localhost:5173** 🎉

---

## 🧪 Test

### Stwórz pierwszy scenariusz:

1. Wpisz w formularz:
   ```
   Co jeśli Atlantis zwiększy budżet obronny do 4% PKB?
   ```

2. Wybierz horyzont: **12 miesięcy**

3. Kliknij **"Utwórz scenariusz"**

4. Poczekaj ~30-60 sekund (AI generuje scenariusze)

5. Eksploruj:
   - 🟢 **Scenariusz pozytywny** — korzystne wydarzenia
   - 🔴 **Scenariusz negatywny** — niekorzystne wydarzenia
   - 🌐 **Glob 3D** — obracaj i zobacz wpływ na regiony
   - ⏱️ **Timeline** — przejdź przez kluczowe momenty
   - 🎙️ **Narracja** — słuchaj audio komentarza

---

## 🔧 Troubleshooting

### ❌ "Failed to fetch"

**Problem:** Edge Function nie działa.

**Rozwiązanie:**
1. Sprawdź czy `SUPABASE_URL` i `SUPABASE_ANON_KEY` są ustawione w `.env`
2. Odśwież stronę (F5)
3. Sprawdź konsolę przeglądarki (F12)

### ❌ "OpenAI API error"

**Problem:** Błędny klucz API lub brak credits.

**Rozwiązanie:**
1. Sprawdź `OPENAI_API_KEY` w `.env`
2. Zweryfikuj credits na [platform.openai.com](https://platform.openai.com/account/usage)
3. Upewnij się że klucz zaczyna się od `sk-`

### ❌ "ElevenLabs 401 Unauthorized"

**Problem:** Nieprawidłowy API key.

**Rozwiązanie:**
1. Sprawdź `ELEVENLABS_API_KEY` w `.env`
2. Zweryfikuj na [elevenlabs.io](https://elevenlabs.io) → Profile → API Keys
3. Free tier ma limit 10k znaków/miesiąc

### ❌ Build error

**Problem:** TypeScript lub dependency błąd.

**Rozwiązanie:**
```bash
# Wyczyść cache
rm -rf node_modules package-lock.json
npm install

# Sprawdź TypeScript
npm run typecheck

# Build test
npm run build
```

---

## 📖 Następne kroki

- 📚 Przeczytaj pełną dokumentację w [README.md](./README.md)
- 🚀 Deploy na Vercel — [DEPLOYMENT.md](./DEPLOYMENT.md)
- 🤝 Współpraca — [CONTRIBUTING.md](./CONTRIBUTING.md)
- 🐛 Znalazłeś bug? Otwórz [Issue](https://github.com/YOUR_USERNAME/scenariusze-przyszlosci/issues)

---

## 💡 Przykładowe prompty

Wypróbuj te scenariusze:

```
Co jeśli Atlantis utworzy wspólną armię z Polską i Ukrainą?
```

```
Co jeśli UE nałoży embargo na import AI chipów do Atlantis?
```

```
Co jeśli Rosja zaatakuje podmorskie kable internetowe Atlantis?
```

```
Co jeśli Atlantis stanie się liderem OZE w Europie Środkowej?
```

```
Co jeśli USA przeniesie bazę wojskową z Niemiec do Atlantis?
```

---

## 🎯 Gotowe do hackathonu!

Masz działającą aplikację! 🚀

**Powodzenia!** 🍀
