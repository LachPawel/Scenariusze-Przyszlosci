# Changelog

Wszystkie istotne zmiany w projekcie **Scenariusze Przyszłości** będą dokumentowane w tym pliku.

Format oparty na [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
wersjonowanie zgodne z [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planowane
- Eksport scenariuszy do PDF
- Porównanie scenariuszy side-by-side
- Współdzielenie scenariuszy przez link
- Multi-tenant (więcej państw niż Atlantis)

---

## [1.0.0] - 2025-12-06

### 🎉 Pierwsza wersja hackathonowa!

#### Added
- **Generowanie scenariuszy AI** 
  - Dwa scenariusze równolegle (pozytywny + negatywny)
  - Integracja z OpenAI GPT-4
  - Ocena niepewności (0-100%)
  - Wpływ na regiony (gospodarka, społeczeństwo, polityka, środowisko)
  - Rekomendacje dla decydentów Atlantis

- **Interfejs użytkownika**
  - Strona główna z formularzem "Co jeśli?"
  - Animowana spirala w tle (SpiralAnimation)
  - Minimalistyczny design GOV.PL (biało-czarny)
  - Responsywny layout (desktop + mobile)
  - Animowane placeholdery (rotacja co 3s)

- **Wizualizacja scenariuszy**
  - Interaktywny glob 3D (Globe.gl)
  - Oś czasu z eventami (timeline)
  - Panel po lewej z szczegółami wydarzenia
  - Przełączanie między scenariuszami (pozytywny/negatywny)
  - Wskaźniki wpływu na regiony
  - Indeks niepewności dla każdego wydarzenia

- **Narracja głosowa**
  - Integracja z ElevenLabs TTS
  - Automatyczne generowanie audio dla eventów
  - Kontrola odtwarzania (play/pause/skip)
  - Możliwość wyciszenia (mute)
  - Cache narrationów

- **Upload dokumentów**
  - Wsparcie dla PDF, DOCX, TXT
  - Automatyczne ekstrahowanie tekstu (backend)
  - Dokument jako kontekst dla AI
  - Podgląd załączonego pliku
  - Możliwość usunięcia załącznika

- **Baza danych**
  - Supabase KV Store
  - Automatyczny zapis wszystkich scenariuszy
  - Instant loading zapisanych scenariuszy
  - Historia analiz na stronie głównej
  - Filtrowanie scenariuszy (ukrywanie testowych)

- **Backend (Supabase Edge Functions)**
  - Hono.js web server
  - Endpoint `/generate-history` - generowanie scenariuszy
  - Endpoint `/get-scenarios` - pobieranie zapisanych
  - Endpoint `/parse-document` - przetwarzanie plików
  - CORS configured
  - Error handling i logging

- **Pewniki sytuacji międzynarodowej**
  - Katastrofa GPU -60% produkcji (waga: 0.9)
  - Kryzys motoryzacyjny w Europie (waga: 0.85)
  - Recesja strefy euro -1.5% PKB (waga: 0.95)
  - Słaby rozejm na Ukrainie (waga: 0.8)
  - Rewolucja energetyczna, ropa 30-35 USD/bbl (waga: 0.75)

- **Państwo Atlantis**
  - Fikcyjne państwo jako case study
  - Członek UE/NATO od 1997
  - 28 mln populacji
  - Przemysł ciężki, AI, OZE
  - 150k armia zawodowa

- **Dokumentacja**
  - README.md - pełna dokumentacja projektu
  - CONTRIBUTING.md - przewodnik dla kontrybutorów
  - DEPLOYMENT.md - instrukcje wdrożenia
  - CHANGELOG.md - historia zmian
  - LICENSE - MIT License
  - .env.example - template zmiennych środowiskowych

#### Technical Stack
- React 18.3
- TypeScript 5.x
- Tailwind CSS 4.0
- Motion (Framer Motion)
- Globe.gl
- Supabase (Backend-as-a-Service)
- Hono.js (Edge Functions)
- OpenAI GPT-4
- ElevenLabs TTS
- Vite (bundler)

#### Fixed
- Błąd "fail to fetch" - podwójne backslashe w prompcie AI
- Scrollowanie strony głównej - zmienione overflow-hidden → overflow-y-auto
- Walidacja `currentEvent.impact` - obsługa undefined/null
- Filtrowanie niepotrzebnych scenariuszy testowych

---

## [0.1.0] - 2025-11-30

### Initial Development
- Setup projektu (Vite + React + TypeScript)
- Podstawowa struktura komponentów
- Integracja z Supabase
- Proof of concept dla AI generation

---

## Format zmian

### Added
Nowe funkcje.

### Changed
Zmiany w istniejących funkcjach.

### Deprecated
Funkcje które wkrótce zostaną usunięte.

### Removed
Usunięte funkcje.

### Fixed
Poprawki bugów.

### Security
Poprawki bezpieczeństwa.

---

[Unreleased]: https://github.com/YOUR_USERNAME/scenariusze-przyszlosci/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/YOUR_USERNAME/scenariusze-przyszlosci/releases/tag/v1.0.0
[0.1.0]: https://github.com/YOUR_USERNAME/scenariusze-przyszlosci/releases/tag/v0.1.0
