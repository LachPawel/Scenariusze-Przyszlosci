# Security Policy

## 🔒 Zgłaszanie podatności

Bezpieczeństwo projektu **Scenariusze Przyszłości** jest priorytetem.

### Jak zgłosić podatność?

**NIE** zgłaszaj podatności bezpieczeństwa jako publiczny Issue!

Zamiast tego:

1. **Email:** Wyślij szczegóły na adres maintainera projektu
2. **Opis:** Dołącz szczegółowy opis podatności, kroki reprodukcji, potencjalny wpływ
3. **Proof of Concept:** (opcjonalnie) Dodaj PoC, jeśli to możliwe

### Co się stanie po zgłoszeniu?

1. **Potwierdzenie** — odpowiemy w ciągu 48 godzin
2. **Ocena** — przeanalizujemy podatność i jej wpływ
3. **Fix** — pracujemy nad poprawką (timeframe zależy od severity)
4. **Disclosure** — po wdrożeniu poprawki, opublikujemy advisory
5. **Credits** — (opcjonalnie) uznanie dla zgłaszającego w CHANGELOG

---

## 🛡️ Wsparcie wersji

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | ✅ Supported       |
| < 1.0   | ❌ Not supported   |

---

## ⚠️ Znane problemy bezpieczeństwa

### 1. API Keys w Environment Variables

**Status:** ✅ Mitigated

**Opis:** OpenAI i ElevenLabs API keys są przechowywane w zmiennych środowiskowych.

**Mitigation:**
- Keys są **tylko** w backend (Edge Functions)
- Frontend używa **tylko** Supabase Anon Key (limited permissions)
- `SUPABASE_SERVICE_ROLE_KEY` **nigdy** nie jest exposed do frontendu

**Best practice:**
```typescript
// ✅ Backend (Edge Function) - OK
const apiKey = Deno.env.get("OPENAI_API_KEY");

// ❌ Frontend - NIGDY
// const apiKey = import.meta.env.VITE_OPENAI_KEY; // BAD!
```

### 2. CORS Open Policy

**Status:** ⚠️ Acceptable Risk (hackathon/prototype)

**Opis:** Edge Functions mają `cors({ origin: '*' })`.

**Produkcyjne rozwiązanie:**
```typescript
app.use('*', cors({
  origin: 'https://your-domain.com',
  credentials: true
}));
```

### 3. Brak Rate Limiting

**Status:** ⚠️ Acceptable Risk (hackathon)

**Opis:** Brak rate limiting na endpointach może prowadzić do abuse.

**Produkcyjne rozwiązanie:**
```typescript
import { rateLimiter } from 'hono-rate-limiter';

app.use('/generate-history', rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 10 // max 10 requests per window
}));
```

### 4. Input Validation

**Status:** ✅ Partially Implemented

**Opis:** Walidacja promptu użytkownika.

**Aktualna implementacja:**
```typescript
if (!prompt || prompt.length < 10 || prompt.length > 2000) {
  return c.json({ error: 'Invalid prompt length' }, 400);
}
```

**TODO:** Dodać sanitization dla SQL injection / XSS (low priority dla prototypu).

---

## 🔐 Best Practices dla Kontrybutorów

### 1. Nigdy nie commituj secrets

```bash
# .gitignore MUSI zawierać:
.env
.env.local
.env.*.local
```

### 2. Używaj environment variables

```typescript
// ✅ Dobre
const apiKey = Deno.env.get("API_KEY");

// ❌ Złe
const apiKey = "sk-hardcoded-key-12345";
```

### 3. Sanitize user input

```typescript
// ✅ Dobre
const cleanPrompt = prompt.trim().substring(0, 2000);

// ❌ Złe
const sql = `SELECT * FROM users WHERE name = '${userInput}'`; // SQL injection!
```

### 4. Nie loguj sensitive data

```typescript
// ✅ Dobre
console.log('[INFO] User created scenario');

// ❌ Złe
console.log('[DEBUG] API Key:', apiKey); // Leak!
```

---

## 🚨 Severity Levels

| Level | Description | Response Time |
|-------|-------------|---------------|
| **Critical** | Remote code execution, data breach | < 24h |
| **High** | Authentication bypass, privilege escalation | < 48h |
| **Medium** | XSS, CSRF, information disclosure | < 1 week |
| **Low** | Minor issues, best practice violations | < 2 weeks |

---

## 📚 Security Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Supabase Security Best Practices](https://supabase.com/docs/guides/auth/auth-helpers)
- [OpenAI API Safety](https://platform.openai.com/docs/guides/safety-best-practices)

---

## 🙏 Podziękowania

Dziękujemy wszystkim, którzy odpowiedzialnie zgłaszają podatności!

**Hall of Fame:**
- (Twoje imię tutaj po zgłoszeniu podatności)

---

**Bezpieczeństwo to proces, nie produkt.** Dziękujemy za pomoc w utrzymaniu bezpieczeństwa projektu! 🔒
