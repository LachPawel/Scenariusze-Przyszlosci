# 🤝 Przewodnik Kontrybucji

Dziękujemy za zainteresowanie projektem **Scenariusze Przyszłości**! Ten dokument zawiera wytyczne dotyczące współpracy.

## 📋 Spis treści

- [Kodeks postępowania](#kodeks-postępowania)
- [Jak mogę pomóc?](#jak-mogę-pomóc)
- [Proces kontrybucji](#proces-kontrybucji)
- [Standardy kodu](#standardy-kodu)
- [Testowanie](#testowanie)
- [Zgłaszanie bugów](#zgłaszanie-bugów)
- [Propozycje funkcji](#propozycje-funkcji)

---

## 📜 Kodeks postępowania

Projekt jest otwarty dla wszystkich. Oczekujemy:
- ✅ Szacunku i profesjonalizmu
- ✅ Konstruktywnej krytyki
- ✅ Współpracy i wsparcia dla innych kontrybutorów
- ❌ Bez dyskryminacji, nękania, trollingu

---

## 🛠️ Jak mogę pomóc?

### Obszary kontrybucji:

1. **Frontend**
   - Ulepszenia UI/UX
   - Nowe komponenty wizualizacji
   - Animacje i transitions
   - Responsywność

2. **Backend**
   - Optymalizacja API
   - Nowe endpointy
   - Parsowanie dokumentów (więcej formatów)
   - Caching i performance

3. **AI/ML**
   - Ulepszenie promptów dla GPT-4
   - Integracja z innymi modelami (Claude, Gemini)
   - Fine-tuning dla scenariuszy
   - Uncertainty prediction

4. **Dokumentacja**
   - Poprawki w README
   - Tutorials i guides
   - Przykłady użycia
   - Tłumaczenia

5. **Testing**
   - Unit testy
   - Integration testy
   - E2E testy
   - Performance benchmarks

---

## 🔄 Proces kontrybucji

### 1. Fork & Clone

```bash
# Fork na GitHubie, potem:
git clone https://github.com/YOUR_USERNAME/scenariusze-przyszlosci.git
cd scenariusze-przyszlosci
```

### 2. Utwórz branch

```bash
git checkout -b feature/nazwa-funkcji
# lub
git checkout -b fix/nazwa-buga
```

**Konwencja nazewnictwa branchy:**
- `feature/nazwa` — nowe funkcje
- `fix/nazwa` — poprawki bugów
- `docs/nazwa` — zmiany w dokumentacji
- `refactor/nazwa` — refactoring kodu
- `perf/nazwa` — optymalizacje wydajności

### 3. Wprowadź zmiany

```bash
# Pracuj nad kodem...
git add .
git commit -m "feat: dodaj eksport scenariuszy do PDF"
```

**Konwencja commitów (Conventional Commits):**
```
type(scope): subject

feat: nowa funkcja
fix: poprawka buga
docs: zmiany w dokumentacji
style: formatowanie (bez zmian logiki)
refactor: refactoring kodu
perf: optymalizacja wydajności
test: dodanie testów
chore: zmiany w build/config
```

### 4. Push i Pull Request

```bash
git push origin feature/nazwa-funkcji
```

Następnie otwórz Pull Request na GitHubie:
1. Opisz zmiany szczegółowo
2. Dodaj screenshoty (jeśli to UI)
3. Wskaż czy to breaking change
4. Oznacz związane Issues

---

## 📐 Standardy kodu

### TypeScript

```typescript
// ✅ Dobre praktyki
interface UserProfile {
  id: string;
  name: string;
  email: string;
}

const getUser = async (id: string): Promise<UserProfile> => {
  // ...
};

// ❌ Unikaj
const getUser = async (id: any) => {
  // brak typów
};
```

### React Components

```tsx
// ✅ Funkcjonalny komponent z TypeScript
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export function Button({ label, onClick, disabled }: ButtonProps) {
  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className="px-4 py-2 bg-white text-black rounded-lg"
    >
      {label}
    </button>
  );
}

// ❌ Unikaj class components
class Button extends React.Component { /* ... */ }
```

### Tailwind CSS

```tsx
// ✅ Używaj Tailwind utility classes
<div className="flex items-center gap-4 p-6 bg-white/5 rounded-lg">
  {/* ... */}
</div>

// ❌ Unikaj inline styles
<div style={{ display: 'flex', padding: '24px' }}>
  {/* ... */}
</div>
```

### Konwencje nazewnictwa

| Typ | Konwencja | Przykład |
|-----|-----------|----------|
| Komponenty | PascalCase | `HomePage.tsx` |
| Funkcje | camelCase | `generateScenario()` |
| Zmienne | camelCase | `currentEvent` |
| Stałe | UPPER_SNAKE_CASE | `MAX_EVENTS` |
| Pliki | kebab-case | `future-visualization.tsx` |
| CSS klasy | kebab-case | `custom-scrollbar` |

---

## 🧪 Testowanie

### Frontend Testing

```bash
# Uruchom testy
npm run test

# Testy z pokryciem
npm run test:coverage
```

**Struktura testów:**
```typescript
// HomePage.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('should render input form', () => {
    render(<HomePage onStartScenario={jest.fn()} />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('should call onStartScenario on submit', () => {
    const mockFn = jest.fn();
    render(<HomePage onStartScenario={mockFn} />);
    
    fireEvent.change(screen.getByRole('textbox'), { 
      target: { value: 'Test prompt' } 
    });
    fireEvent.submit(screen.getByRole('form'));
    
    expect(mockFn).toHaveBeenCalledWith('Test prompt', 12);
  });
});
```

### Backend Testing

```typescript
// server.test.ts
import { describe, it, expect } from 'vitest';
import { app } from './index';

describe('API Endpoints', () => {
  it('POST /generate-history returns scenario', async () => {
    const response = await app.request('/make-server-a8ca3b70/generate-history', {
      method: 'POST',
      body: JSON.stringify({ 
        prompt: 'Test', 
        years: 1 
      }),
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data).toHaveProperty('scenario_title');
  });
});
```

---

## 🐛 Zgłaszanie bugów

### Przed zgłoszeniem:

1. ✅ Sprawdź [Issues](https://github.com/YOUR_USERNAME/scenariusze-przyszlosci/issues) — może ktoś już zgłosił
2. ✅ Zaktualizuj do najnowszej wersji
3. ✅ Sprawdź konsolę przeglądarki (F12) i logi backendu

### Szablon zgłoszenia buga:

```markdown
**Opis buga**
Krótki opis problemu.

**Kroki reprodukcji**
1. Przejdź do '...'
2. Kliknij '...'
3. Scroll down to '...'
4. Zobacz błąd

**Oczekiwane zachowanie**
Co powinno się stać.

**Aktualne zachowanie**
Co się dzieje zamiast tego.

**Screenshoty**
Jeśli dotyczy, dodaj screenshoty.

**Środowisko:**
- OS: [np. macOS 14.0]
- Przeglądarka: [np. Chrome 120]
- Wersja Node.js: [np. 18.17.0]

**Logi z konsoli**
```
[Wklej logi tutaj]
```

**Dodatkowy kontekst**
Dodatkowe informacje o problemie.
```

---

## 💡 Propozycje funkcji

### Szablon propozycji:

```markdown
**Jaki problem rozwiązuje ta funkcja?**
Opisz use case i problem.

**Proponowane rozwiązanie**
Jak widzisz implementację?

**Alternatywy**
Rozważane inne podejścia?

**Dodatkowy kontekst**
Mockupy, diagramy, przykłady z innych projektów.
```

### Proces akceptacji:

1. **Dyskusja** — community feedback w Issue
2. **Akceptacja maintainerów** — czy funkcja pasuje do roadmapy?
3. **Implementacja** — przypisanie do milestone
4. **Review** — code review PR
5. **Merge** — włączenie do głównego brancha

---

## ✅ Checklist przed PR

Przed wysłaniem Pull Requesta, upewnij się że:

- [ ] Kod działa lokalnie bez błędów
- [ ] Dodano testy (jeśli dotyczy)
- [ ] Zaktualizowano dokumentację (README, CONTRIBUTING)
- [ ] Kod przechodzi lint (`npm run lint`)
- [ ] Commity używają Conventional Commits
- [ ] PR ma opisany cel i wprowadzone zmiany
- [ ] Dodano screenshoty/GIFy dla zmian UI
- [ ] Nie ma konfliktów z main branchem

---

## 🏆 Podziękowania dla kontrybutorów

Twoje kontrybucje są bardzo cenione! Każdy contributor zostanie dodany do sekcji **Contributors** w README.

---

## 📞 Pytania?

Jeśli masz pytania dotyczące kontrybucji:
- Otwórz [Discussion](https://github.com/YOUR_USERNAME/scenariusze-przyszlosci/discussions)
- Napisz Issue z tagiem `question`
- Skontaktuj się z maintainerami

---

**Dziękujemy za współpracę! 🚀**
