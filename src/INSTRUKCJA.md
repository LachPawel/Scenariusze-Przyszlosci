# Co Jeśli - Instrukcja Użytkownika

## 🇵🇱 Polska Alternatywna Historia

Interaktywna platforma do tworzenia alternatywnych scenariuszy historii Polski z wykorzystaniem AI, interaktywnej mapy i narracji audio.

---

## 📋 Spis treści

1. [Funkcjonalności](#funkcjonalności)
2. [Jak używać](#jak-używać)
3. [Konfiguracja API](#konfiguracja-api)
4. [Architektura](#architektura)
5. [FAQ](#faq)

---

## ✨ Funkcjonalności

### 🎯 Główne możliwości

- **Generowanie alternatywnej historii** - Zadaj pytanie "Co jeśli..." i otrzymaj kompletny scenariusz alternatywnej historii Polski
- **Interaktywna mapa Polski** - Wizualizacja wydarzeń na konturowej mapie z animowanym poruszaniem kamery
- **Timeline wydarzeń** - Chronologiczna oś czasu z kluczowymi punktami alternatywnej historii
- **Narracja audio** - Narrator ElevenLabs czyta historię w stylu dokumentalnym
- **Prawdziwa historia** - Po zakończeniu alternatywnej wersji, system prezentuje rzeczywisty przebieg wydarzeń ze źródłami

### 🎨 Styl wizualny

- Minimalistyczny design inspirowany portalami rządowymi (GOV.PL)
- Czarno-białe barwy z subtelnymi akcentami
- Płynne animacje i przejścia
- Responsywny layout

---

## 🚀 Jak używać

### Krok 1: Strona główna

1. Wpisz swoje pytanie "Co jeśli..." w pole tekstowe
2. Możesz wybrać jeden z przykładowych scenariuszy lub napisać własny
3. Kliknij "Stwórz historię"

**Przykłady pytań:**
- Co by było, gdyby Polska wygrała bitwę pod Cecorą w 1620 roku?
- Co jeśli Powstanie Warszawskie zakończyło się sukcesem?
- Co by się stało, gdyby Jan III Sobieski nie wygrał bitwy pod Wiedniem?

### Krok 2: Generowanie

System przetwarza Twoje zapytanie:
1. **Analiza scenariusza** - AI rozumie Twoje pytanie
2. **Generowanie punktów czasowych** - Tworzy 8-12 kluczowych wydarzeń
3. **Tworzenie narracji** - Generuje tekst dla narratora
4. **Przygotowanie mapy** - Umieszcza wydarzenia na mapie Polski
5. **Finalizacja** - Przygotowuje pełną wizualizację

### Krok 3: Eksploracja historii

**Lewa strona - Timeline:**
- Przewiń timeline aby zobaczyć wszystkie wydarzenia
- Kliknij na wydarzenie aby skoczyć do niego
- Aktywne wydarzenie jest podświetlone

**Prawa strona - Mapa:**
- Mapa automatycznie przesuwa się do lokalizacji wydarzenia
- Czarne punkty oznaczają wydarzenia alternatywnej historii
- Złoty punkt = aktywne wydarzenie
- Możesz klikać punkty na mapie

**Panel sterowania:**
- ▶️ Play/Pause - odtwarzaj/wstrzymaj narrację
- ⏮️ Poprzednie - wróć do poprzedniego wydarzenia
- ⏭️ Następne - przejdź do następnego wydarzenia
- 🔊 Głośność - reguluj poziom dźwięku

**Podczas odtwarzania:**
- Tekst naracji pojawia się na ekranie
- Mapa automatycznie przesuwa się do lokalizacji
- Timeline przewija się synchronicznie
- Pasek postępu pokazuje status

### Krok 4: Prawdziwa historia

Po zakończeniu alternatywnego scenariusza, automatycznie pojawia się panel z prawdziwym przebiegiem wydarzeń:

- **Podsumowanie** - Krótki opis faktycznych wydarzeń
- **Kluczowe fakty** - Timeline prawdziwej historii
- **Źródła** - Bibliografia i źródła naukowe

⚠️ **Uwaga:** Narrator czyta TYLKO alternatywną wersję. Prawdziwa historia służy do edukacji i porównania.

---

## 🔧 Konfiguracja API

### Wymagane API

1. **OpenAI lub Claude**
   - Służy do generowania alternatywnej historii
   - Koszt: ~$0.03-0.10 za scenariusz
   
2. **ElevenLabs**
   - Synteza mowy w języku polskim
   - Koszt: ~1000 znaków na scenariusz
   
3. **Supabase** (opcjonalne)
   - Przechowywanie scenariuszy
   - Hosting plików audio

### Jak skonfigurować

1. **Skopiuj plik `.env.example` do `.env.local`:**
   ```bash
   cp .env.example .env.local
   ```

2. **Uzupełnij klucze API:**

   ```env
   # OpenAI
   OPENAI_API_KEY=sk-twoj-klucz-openai
   
   # ElevenLabs
   ELEVENLABS_API_KEY=twoj-klucz-elevenlabs
   ELEVENLABS_VOICE_ID=pNInz6obpgDQGcFmaJgB
   
   # Supabase (opcjonalne)
   NEXT_PUBLIC_SUPABASE_URL=https://twoj-projekt.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=twoj-anon-key
   ```

3. **Uruchom projekt w Figma Make**

### Gdzie zdobyć klucze API?

**OpenAI:**
1. Przejdź na https://platform.openai.com
2. Utwórz konto lub zaloguj się
3. Wejdź w API Keys
4. Kliknij "Create new secret key"
5. Skopiuj klucz (pojawi się tylko raz!)

**ElevenLabs:**
1. Przejdź na https://elevenlabs.io
2. Załóż konto
3. Wejdź w Profile Settings
4. Skopiuj API Key
5. Wybierz polski głos (Adam, Antoni, lub Kacper)

**Supabase (opcjonalne):**
1. Kliknij przycisk "Connect Supabase" w Figma Make
2. Postępuj zgodnie z instrukcjami na ekranie
3. Klucze zostaną automatycznie skonfigurowane

---

## 🏗️ Architektura

### Komponenty

```
/App.tsx                       # Główna aplikacja
/components/
  ├── HomePage.tsx             # Strona startowa z inputem
  ├── VisualizationPage.tsx    # Główna strona wizualizacji
  ├── PolandMap.tsx            # Interaktywna mapa Polski
  ├── Timeline.tsx             # Oś czasu wydarzeń
  ├── NarratorControls.tsx     # Panel sterowania narratorem
  └── RealHistoryPanel.tsx     # Panel z prawdziwą historią

/app/api/
  ├── generate-history/        # Endpoint generowania historii
  └── generate-narration/      # Endpoint generowania audio

/lib/
  ├── types.ts                 # TypeScript types
  └── utils.ts                 # Utility functions
```

### Flow danych

```
Użytkownik
    ↓
  Input "Co jeśli..."
    ↓
API: /generate-history → OpenAI/Claude
    ↓
Otrzymaj JSON z timeline + prawdziwa historia
    ↓
Dla każdego wydarzenia:
  → API: /generate-narration → ElevenLabs
  → Otrzymaj plik audio MP3
    ↓
Wyświetl wizualizację:
  - Mapa + Timeline + Audio
    ↓
Po zakończeniu: Pokaż prawdziwą historię
```

---

## ❓ FAQ

### Czy mogę używać projektu bez API?

Obecnie projekt zawiera mock data dla testów, ale pełna funkcjonalność wymaga:
- OpenAI lub Claude API (obowiązkowe)
- ElevenLabs API (zalecane dla audio)
- Supabase (opcjonalne dla persystencji)

### Jak długo trwa generowanie scenariusza?

- **Analiza i generowanie**: 10-30 sekund
- **Narracja audio**: dodatkowe 5-15 sekund na wydarzenie
- **Łącznie**: 1-3 minuty dla pełnego scenariusza

### Ile kosztuje wygenerowanie jednego scenariusza?

Szacunkowe koszty:
- OpenAI GPT-4: $0.03 - $0.10
- ElevenLabs: $0.02 - $0.05
- **Łącznie: ~$0.05 - $0.15 za scenariusz**

### Czy mogę używać własnych głosów?

Tak! W pliku `/app/api/generate-narration/route.ts` zmień `VOICE_ID`:
- Adam (deep, male): `pNInz6obpgDQGcFmaJgB`
- Antoni (young, male): `ErXwobaYiN019PkySvjV`
- Twój własny głos: sklonuj głos w ElevenLabs

### Czy scenariusze są zapisywane?

Jeśli skonfigurujesz Supabase:
- ✅ Scenariusze są zapisywane w bazie
- ✅ Audio może być cachowane
- ✅ Możesz przeglądać historię

Bez Supabase:
- ❌ Scenariusze są tymczasowe (sesja przeglądarki)
- ❌ Audio generowane on-demand

### Jak dodać więcej wydarzeń do timeline?

W pliku `/app/api/generate-history/route.ts` zmień instrukcję dla AI:
```typescript
"timeline": [] // 8-12 wydarzeń (domyślnie)
"timeline": [] // 12-20 wydarzeń (więcej szczegółów)
```

### Czy mogę zmienić styl mapy?

Tak! Edytuj `/components/PolandMap.tsx`:
- Zmień kolory: `stroke="#000000"` → `stroke="#twój-kolor"`
- Dodaj gradienty, cienie, animacje
- Użyj prawdziwego GeoJSON dla dokładniejszej mapy

### Jak zmienić język na angielski?

1. Zmień teksty w komponentach (UI)
2. W API zmień prompt dla OpenAI na angielski
3. W ElevenLabs użyj anglojęzycznego głosu
4. Zmień mapę Polski na inną (np. Europy, świata)

---

## 🎓 Edukacja i etyka

### Cel projektu

"Co Jeśli" to narzędzie **edukacyjne** do:
- Rozwijania myślenia krytycznego
- Zrozumienia konsekwencji historycznych decyzji
- Nauki historii przez eksplorację scenariuszy alternatywnych

### Ważne zastrzeżenia

⚠️ **Nie jest to:**
- Narzędzie do propagandy
- Rewizjonizm historyczny
- Dezinformacja

✅ **To jest:**
- Eksperyment myślowy
- Narzędzie edukacyjne
- Platforma do dyskusji historycznej

### Odpowiedzialne użycie

- Zawsze prezentuj prawdziwą historię wraz z alternatywą
- Podawaj źródła i bibliografię
- Oznaczaj jasno, że to scenariusz alternatywny
- Nie używaj do celów politycznych lub propagandowych

---

## 📞 Wsparcie

Masz pytania? Potrzebujesz pomocy?

- 📖 Przeczytaj pełną dokumentację API: `/API_INTEGRATION.md`
- 💬 Społeczność Figma Make
- 🐛 Zgłoś bug w Figma Make

---

## 📄 Licencja

Projekt edukacyjny. Używaj odpowiedzialnie i etycznie.

**Pamiętaj:** Historia jest nauczycielką życia. Ucz się od niej, ale nie próbuj jej przepisywać.

---

**Stworzono z ❤️ dla edukacji historycznej**
