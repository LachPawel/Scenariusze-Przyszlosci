import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// REBUILD TRIGGER: Switch to fal.ai + pregenerate all images 2024-12-04-v6

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods - CRITICAL FOR FRONTEND
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-a8ca3b70/health", (c) => {
  return c.json({ status: "ok" });
});

// Test OpenAI connection
app.get("/make-server-a8ca3b70/test-openai", async (c) => {
  const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
  
  if (!openaiApiKey) {
    return c.json({ 
      status: "error", 
      message: "OPENAI_API_KEY not configured in environment variables" 
    }, 500);
  }
  
  // Test with simple completion
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${openaiApiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [{ role: "user", content: "Say 'OK' if you can hear me" }],
        max_tokens: 10
      }),
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      return c.json({
        status: "error",
        message: "OpenAI API returned error",
        details: errorText,
        statusCode: response.status
      }, response.status);
    }
    
    const data = await response.json();
    return c.json({
      status: "success",
      message: "OpenAI API is working correctly",
      response: data.choices[0].message.content
    });
    
  } catch (error) {
    return c.json({
      status: "error",
      message: "Failed to connect to OpenAI API",
      error: error.message
    }, 500);
  }
});

// Save scenario
app.post("/make-server-a8ca3b70/scenarios", async (c) => {
  try {
    const scenario = await c.req.json();
    const id = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    
    const scenarioData = {
      id,
      user_prompt: scenario.alternative.scenario_user_prompt,
      scenario_title: scenario.alternative.scenario_title,
      alternative_timeline: scenario.alternative.timeline,
      real_history: scenario.real,
      created_at: timestamp
    };
    
    await kv.set(`scenario:${id}`, scenarioData);
    await kv.set(`scenario_index:${timestamp}:${id}`, { id, title: scenario.alternative.scenario_title, created_at: timestamp });
    
    return c.json(scenarioData);
  } catch (error) {
    console.error("Error saving scenario:", error);
    return c.json({ error: "Failed to save scenario" }, 500);
  }
});

// Get scenario by ID
app.get("/make-server-a8ca3b70/scenarios/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const scenario = await kv.get(`scenario:${id}`);
    
    if (!scenario) {
      return c.json({ error: "Scenario not found" }, 404);
    }
    
    return c.json(scenario);
  } catch (error) {
    console.error("Error loading scenario:", error);
    return c.json({ error: "Failed to load scenario" }, 500);
  }
});

// List scenarios
app.get("/make-server-a8ca3b70/scenarios", async (c) => {
  try {
    const limit = parseInt(c.req.query("limit") || "10");
    const scenarios = await kv.getByPrefix("scenario_index:");
    
    // Sort by created_at descending
    const sorted = scenarios
      .sort((a, b) => new Date(b.value.created_at).getTime() - new Date(a.value.created_at).getTime())
      .slice(0, limit);
    
    return c.json(sorted.map(s => s.value));
  } catch (error) {
    console.error("Error listing scenarios:", error);
    return c.json({ error: "Failed to list scenarios" }, 500);
  }
});

// Get all scenarios for homepage
app.get("/make-server-a8ca3b70/get-scenarios", async (c) => {
  try {
    console.log("📥 Ładuję wszystkie scenariusze z bazy...");
    
    const allScenarios = await kv.getByPrefix("scenario:");
    
    if (!allScenarios || allScenarios.length === 0) {
      console.log("⚠️ Brak scenariuszy w bazie");
      return c.json({ scenarios: [] });
    }
    
    console.log(`✅ Znaleziono ${allScenarios.length} scenariuszy`);
    
    // Extract scenario data and sort by created_at descending
    const scenarios = allScenarios
      .map(item => item)
      .sort((a, b) => {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();
        return dateB - dateA;
      })
      .slice(0, 20); // Max 20 scenarios
    
    console.log(`✅ Zwracam ${scenarios.length} scenariuszy`);
    return c.json({ scenarios });
    
  } catch (error) {
    console.error("❌ Błąd ładowania scenariuszy:", error);
    return c.json({ 
      error: "Failed to load scenarios",
      details: error.message,
      scenarios: []
    }, 500);
  }
});

// Parse document (PDF/DOCX) and extract text
app.post("/make-server-a8ca3b70/parse-document", async (c) => {
  try {
    console.log("📄 Starting document parsing...");
    
    const formData = await c.req.formData();
    const file = formData.get("file");
    
    if (!file || !(file instanceof File)) {
      return c.json({ error: "No file provided" }, 400);
    }
    
    console.log(`📄 File received: ${file.name}, type: ${file.type}, size: ${file.size} bytes`);
    
    const fileBuffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(fileBuffer);
    
    let extractedText = "";
    
    // PDF parsing
    if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      try {
        console.log("📄 Parsing PDF...");
        
        // Use pdf-parse library via npm: (requires Buffer polyfill for Deno)
        const { default: pdfParse } = await import("npm:pdf-parse@1.1.1");
        
        const pdfData = await pdfParse(uint8Array);
        extractedText = pdfData.text || "";
        
        console.log(`✅ PDF parsed successfully: ${extractedText.length} characters`);
        
      } catch (pdfError: any) {
        console.error("❌ PDF parsing error:", pdfError);
        return c.json({ 
          error: "Failed to parse PDF", 
          details: pdfError.message || String(pdfError)
        }, 500);
      }
    }
    // DOCX parsing
    else if (
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      file.name.endsWith(".docx")
    ) {
      try {
        console.log(" Parsing DOCX...");
        
        // Use mammoth library via npm:
        const { default: mammoth } = await import("npm:mammoth@1.8.0");
        
        const result = await mammoth.extractRawText({ 
          buffer: uint8Array
        });
        
        extractedText = result.value || "";
        
        console.log(`✅ DOCX parsed successfully: ${extractedText.length} characters`);
        
      } catch (docxError: any) {
        console.error("❌ DOCX parsing error:", docxError);
        return c.json({ 
          error: "Failed to parse DOCX", 
          details: docxError.message || String(docxError)
        }, 500);
      }
    }
    // Plain text
    else if (file.type === "text/plain" || file.name.endsWith(".txt")) {
      console.log("📄 Parsing TXT...");
      const decoder = new TextDecoder();
      extractedText = decoder.decode(uint8Array);
      console.log(`✅ TXT parsed successfully: ${extractedText.length} characters`);
    }
    else {
      return c.json({ 
        error: "Unsupported file type. Please upload PDF, DOCX, or TXT." 
      }, 400);
    }
    
    // Clean up whitespace
    extractedText = extractedText.trim();
    
    // Truncate if too long (max 10000 chars to avoid token limits)
    if (extractedText.length > 10000) {
      console.log(`⚠️ Text too long (${extractedText.length} chars), truncating to 10000`);
      extractedText = extractedText.substring(0, 10000) + "\n\n[... dokument skrócony do 10000 znaków ...]";
    }
    
    if (!extractedText || extractedText.length === 0) {
      return c.json({ 
        error: "No text extracted from document. The file might be empty or corrupted." 
      }, 400);
    }
    
    return c.json({ 
      text: extractedText,
      fileName: file.name,
      fileType: file.type,
      characterCount: extractedText.length
    });
    
  } catch (error: any) {
    console.error("❌ Error parsing document:", error);
    return c.json({ 
      error: "Failed to parse document", 
      details: error.message || String(error)
    }, 500);
  }
});

// Helper: Generate single image using fal.ai
async function generateImageWithFal(eventDescription: string, eventTitle: string, eventIndex: number) {
  const falApiKey = Deno.env.get("FAL_API_KEY");
  
  if (!falApiKey) {
    console.warn("⚠️ FAL_API_KEY not configured - skipping image generation");
    return null;
  }

  try {
    console.log(`🖼️ [fal.ai] Generuję obrazek ${eventIndex}: ${eventTitle}`);

    // Create cinematic prompt
    const imagePrompt = `Photorealistic news documentary style image: ${eventDescription}. Professional journalism photography, dramatic lighting, wide angle, cinematic, 8k, highly detailed.`;

    // Call fal.ai API - nano-banana-pro model (FAST & HIGH QUALITY)
    const FAL_MODEL = "fal-ai/nano-banana-pro";
    
    const falResponse = await fetch(`https://fal.run/${FAL_MODEL}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Key ${falApiKey}`,
      },
      body: JSON.stringify({
        prompt: imagePrompt,
        image_size: "landscape_16_9",
        num_inference_steps: 4, // Fast generation
        num_images: 1,
        enable_safety_checker: true,
      }),
    });

    if (!falResponse.ok) {
      const errorText = await falResponse.text();
      console.error(`❌ [fal.ai] API error for event ${eventIndex}:`, errorText);
      return null;
    }

    const falData = await falResponse.json();
    
    if (!falData.images || !falData.images[0] || !falData.images[0].url) {
      console.error(`❌ [fal.ai] Invalid response for event ${eventIndex}:`, JSON.stringify(falData));
      return null;
    }

    // Download image from fal.ai URL
    const imageUrl = falData.images[0].url;
    const imageResponse = await fetch(imageUrl);
    
    if (!imageResponse.ok) {
      console.error(`❌ Failed to download image from fal.ai URL for event ${eventIndex}`);
      return null;
    }

    const imageBlob = await imageResponse.arrayBuffer();

    // Store in Supabase Storage
    const { createClient } = await import("jsr:@supabase/supabase-js@2");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const bucketName = "make-a8ca3b70-images";
    
    // Ensure bucket exists
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      await supabase.storage.createBucket(bucketName, { public: false });
    }

    // Upload image
    const fileName = `event-${Date.now()}-${eventIndex}.jpg`;
    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(fileName, imageBlob, {
        contentType: "image/jpeg",
        upsert: false
      });

    if (uploadError) {
      console.error(`❌ Error uploading image to Supabase Storage for event ${eventIndex}:`, uploadError);
      return null;
    }

    // Create signed URL (valid for 7 days)
    const { data: signedUrlData } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(fileName, 604800);

    console.log(`✅ [fal.ai] Obrazek ${eventIndex} wygenerowany: ${fileName}`);
    return signedUrlData?.signedUrl || null;

  } catch (error) {
    console.error(`❌ Error generating image with fal.ai for event ${eventIndex}:`, error.message);
    return null;
  }
}

// Generate history scenario (using OpenAI) + PREGENERATE ALL IMAGES
app.post("/make-server-a8ca3b70/generate-history", async (c) => {
  try {
    const { prompt, years = 1 } = await c.req.json();

    if (!prompt) {
      return c.json({ error: "Prompt is required" }, 400);
    }
    
    // Calculate event count and time milestones based on years
    // years comes as: 1 (12m), 2 (24m), 3 (36m)
    let baseEventsCount, altEventsCount, milestones;
    
    if (years === 1) { // 12 months
      baseEventsCount = 3; // 3, 6, 12 months
      altEventsCount = 3;
      milestones = [3, 6, 12];
    } else if (years === 2) { // 24 months
      baseEventsCount = 3; // 6, 12, 24 months
      altEventsCount = 3;
      milestones = [6, 12, 24];
    } else { // 36 months
      baseEventsCount = 3; // 12, 24, 36 months
      altEventsCount = 3;
      milestones = [12, 24, 36];
    }
    
    const endYear = 2025 + years;

    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) {
      console.error("OPENAI_API_KEY not configured");
      return c.json({ error: "OpenAI API key not configured" }, 500);
    }

    // Prepare the system prompt for LLM
    const systemPrompt = `Przyjmij rolę neutralnego, technicznego analityka przyszłości w Ministerstwie Spraw Zagranicznych (MSZ) państwa ATLANTIS.

# KONTEKST ATLANTIS
Atlantis to fikcyjne państwo członkowskie UE i NATO:
- Położenie: dostęp do Morza Bałtyckiego, kilka dużych rzek, mało zasobów wody pitnej
- Ludność: 28 mln, klimat umiarkowany
- Gospodarka: przemysł ciężki, motoryzacyjny, spożywczy, chemiczny, ICT, OZE, surowce krytyczne, infrastruktura AI (data centers, giga-fabryki AI, komputery kwantowe)
- Armia: 150 tys. zawodowych żołnierzy
- Cyfryzacja: powyżej średniej UE
- Waluta: nie euro
- Kluczowe relacje: Niemcy, Francja, Finlandia, Ukraina, USA, Japonia
- Ryzyka: rozwarstwienie UE, kampanie wpływu, zakłócenia paliw, embargo na procesory, zagrożenie militarne, ataki hybrydowe, presja na sektor ICT
- Kamienie milowe: demokracja 130 lat, stagnacje 1930–1950 i 1980–1990, UE/NATO od 1997, 25. gospodarka świata od 2020

# SYTUACJA MIĘDZYNARODOWA (PEWNIKI - waga istotności):
a) **Katastrofa producenta GPU (waga: 30)** - Wskutek zaistniałej przed miesiącem katastrofy naturalnej wiodący światowy producent procesorów graficznych stracił 60% zdolności produkcyjnych; odbudowa mocy produkcyjnych poprzez inwestycje w filie zlokalizowane na obszarach nieobjętych katastrofą potrwa do końca roku 2028

b) **Kryzys motoryzacyjny w Europie (waga: 15)** - Przemysł motoryzacyjny w Europie (piątka głównych partnerów handlowych państwa Atlantis to kraje europejskie) bardzo wolno przestawia się na produkcję samochodów elektrycznych; rynek europejski zalewają tanie samochody elektryczne z Azji Wschodniej; europejski przemysł motoryzacyjny będzie miał w roku 2025 zyski na poziomie 30% średnich rocznych zysków z lat 2020-2024

c) **Recesja w strefie euro (waga: 15)** - PKB krajów strefy euro w roku 2025 spadnie średnio o 1,5% w stosunku do roku 2024

d) **Sytuacja na Ukrainie (waga: 10)** - Na wschodzie Ukrainy trwa słaby rozejm; Rosja kontroluje dwie główne elektrownie ukraińskie, które pracują na potrzeby konsumentów rosyjskich; gospodarka ukraińska rozwija się w tempie 4% PKB, głównie dzięki inwestycjom w przemysł zbrojeniowy i odbudowę infrastruktury

e) **Inwestycje w Ukrainie (waga: 5)** - Inwestycje amerykańskie w Ukrainie kierowane są do przemysłu wydobywczego (surowce krytyczne); roczne inwestycje UE w Ukrainie są na poziomie 3% ukraińskiego PKB i utrzymają się na takim poziomie do roku 2029

f) **Rewolucja energetyczna (waga: 25)** - Mamy gwałtowny wzrost udziału energii z OZE w miksie energetycznym krajów UE oraz Chin od początku roku 2028; w połowie roku 2023 średniej wielkości kraj południowoamerykański odkrył ogromne i łatwe do eksploatacji złoża ropy naftowej i gazu ziemnego dorównujące wielkością złożom Arabii Saudyjskiej i Kataru, co przełoży się pod koniec roku 2027 na nadpodaż tych paliw na światowe rynki; wzrost podaży energii z OZE oraz nadpodaż paliw węglowodorowych przekładają się na znaczny spadek cen ropy: do poziomu 30-35 USD za baryłkę; będzie to miało wpływ na budżet Rosji oraz (w mniejszym stopniu) innych krajów producentów ropy i paliw ropopochodnych

Twoim zadaniem jest generowanie wiarygodnych scenariuszy polityczno-gospodarczych dla Atlantis, które UWZGLĘDNIAJĄ powyższą sytuację międzynarodową jako bazę wyjściową.

STAŁA GEOGRAFIA (dla mapy CESIUM):
- Nova Polis (stolica Atlantis): [53.0, 19.0]
- Port Baltica (Atlantis): [54.0, 18.5]
- Tech Valley (Atlantis): [52.5, 19.5]
- Berlin (Niemcy): [52.52, 13.40]
- Brussels (Belgia): [50.85, 4.35]
- Washington (USA): [38.89, -77.03]
- Kyiv (Ukraina): [50.45, 30.52]
- Moscow (Rosja): [55.75, 37.62]
- Tokyo (Japonia): [35.68, 139.65]

Zwróć wyłącznie poprawny JSON w następującym formacie:
{
  "scenario_title": "Krótki zgrabny tytuł",
  "user_query": "powtórz scenariusz użytkownika",
  "time_horizon": "2025–${endYear}",
  "assumptions": ["założenie 1", "założenie 2", "założenie 3"],
  "base_scenario": {
    "label": "Scenariusz pozytywny dla Atlantis",
    "timeline": [
      {
        "year": "Miesiąc ${milestones[0]} (2025/2026)",
        "title": "Tytuł wydarzenia",
        "description": "Bardzo szczegółowy opis co się dzieje - 4-6 zdań z konkretnymi mechanizmami, danymi, aktorami",
        "region_tags": ["Brussels"],
        "narration_text": "Tekst dla lektora - 5-7 pełnych zdań w spokojnym, profesjonalnym tonie. Opowiadaj historię jak w dokumencie historycznym. Używaj konkretów: liczb, nazwisk, mechanizmów. Twórz wciągającą narrację która buduje napięcie i pokazuje globalne połączenia. KRYTYCZNIE WAŻNE: Daty pisz słownie! Np. 'w marcu dwa tysiące dwudziestym piątym', 'w czerwcu dwa tysiące dwudziestym szóstym'. NIGDY nie używaj cyfr dla lat (2025, 2026 itd.) - zawsze pełne formy słowne!",
        "impact": {
          "economy": "Szczegółowy opis wpływu gospodarczego - konkretne sektory, mechanizmy, skutki",
          "society": "Szczegółowy opis wpływu społecznego - zmiany w życiu ludzi, wartości, struktury",
          "politics": "Szczegółowy opis wpływu politycznego - instytucje, sojusze, konflikty",
          "environment": "Szczegółowy opis wpływu środowiskowego - konkretne zasoby, zmiany klimatu"
        }
      }
    ],
    "summary_2050": "Obszerny opis jak wygląda świat w ${endYear} - 5-8 zdań POZYTYWNYCH dla Atlantis",
    "recommendations": [
      "Rekomendacja 1 - konkretne działanie dla państwa Atlantis w odpowiedzi na ten scenariusz (2-3 zdania)",
      "Rekomendacja 2 - konkretne działanie dla państwa Atlantis (2-3 zdania)",
      "Rekomendacja 3 - konkretne działanie dla państwa Atlantis (2-3 zdania)"
    ]
  },
  "alternative_scenario": {
    "label": "Scenariusz negatywny dla Atlantis",
    "timeline": [ /* podobna szczegółowa struktura */ ],
    "summary_2050": "Obszerny opis świata w ${endYear} - 5-8 zdań NEGATYWNYCH dla Atlantis",
    "recommendations": [
      "Rekomendacja 1 - konkretne działanie defensywne/prewencyjne dla Atlantis (2-3 zdania)",
      "Rekomendacja 2 - konkretne działanie defensywne/prewencyjne dla Atlantis (2-3 zdania)",
      "Rekomendacja 3 - konkretne działanie defensywne/prewencyjne dla Atlantis (2-3 zdania)"
    ]
  },
  "map_layers": {
    "regions": [
      {
        "name": "Brussels",
        "coords": [50.85, 4.35],
        "base_scenario_effect": "szczegółowy opis",
        "alternative_scenario_effect": "szczegółowy opis",
        "intensity_0_1": 0.8
      }
    ]
  },
  "uncertainty": {
    "global_risks": ["ryzyko 1 - szczegółowy opis", "ryzyko 2 - szczegółowy opis", "ryzyko 3"],
    "confidence_comment": "Wnikliwa ocena wiarygodności scenariuszy z uzasadnieniem - uwzględniająca specyfikę Atlantis: zależność od chipów AI, wrażliwość na kryzys motoryzacyjny, uzależnienie energetyczne, pozycja geopolityczna między UE a Ukrainą, wpływ polityki USA, ryzyko ataków hybrydowych."
  },
  "disclaimer": "To analityczny scenariusz przyszłości oparty na obecnym stanie wiedzy (2025). Nie jest to prognoza pewna ani rekomendacja polityczna."
}

KRYTYCZNIE WAŻNE DLA INTEGRACJI:
1. Timeline w base_scenario: DOKŁADNIE ${baseEventsCount} wydarzeń
2. Timeline w alternative_scenario: DOKŁADNIE ${altEventsCount} wydarzeń
3. **WYDARZENIA W MIESIĄCACH ${milestones.join(', ')}:**
   - Event 1: "Miesiąc ${milestones[0]} (2025)" - pierwsze wydarzenie
   - Event 2: "Miesiąc ${milestones[1]} (2025/2026)}" - drugie wydarzenie
   - Event 3: "Miesiąc ${milestones[2]} (2026)" - trzecie wydarzenie
   - Używaj formatu "Miesiąc X (rok)" zamiast samego roku!
4. Każdy narration_text: 5-7 PEŁNYCH zdań (100-150 słów) - to najważniejsza część dla użytkownika!
5. Każdy description: 4-6 szczegółowych zdań (tutaj mogą być cyfry)
6. **PIERWSZE WYDARZENIE ZAWSZE ZACZYNA SIĘ W ATLANTIS (Nova Polis lub Port Baltica lub Tech Valley)**
   - Event 1: ZAWSZE miasto Atlantis (decyzja/wydarzenie w Atlantis)
   - Event 2: reakcja innego kraju (np. Berlin, Brussels)
   - Event 3: globalne konsekwencje (np. Washington, Tokyo, Moscow)
   - Pokazuj jak decyzja w Atlantis wpływa na cały świat!
7. **KAŻDE WYDARZENIE = RÓŻNE MIASTO** - pokazuj globalny łańcuch przyczynowo-skutkowy!
   - Event 1: np. Nova Polis, Atlantis (decyzja inicjująca w Atlantis)
   - Event 2: np. Berlin, Niemcy (pierwsza reakcja)
   - Event 3: np. Bruksela, Belgia (decyzja UE)
   - Event 4: np. Waszyngton, USA (reakcja USA)
   - Event 5: np. Pekin, Chiny (wpływ na Azję)
   - Event 6: np. Moskwa, Rosja (reakcja Rosji)
   - I tak dalej - KAŻDY EVENT w INNYM miejscu na świecie!
8. **map_layers.regions MUSI zawierać WSZYSTKIE miasta użyte w KAŻDYM region_tags**
   - Zbierz WSZYSTKIE unikalne miasta z WSZYSTKICH eventów w OBUDWU scenariuszach
   - Dodaj je WSZYSTKIE do map_layers.regions z dokładnymi współrzędnymi [lat, lng]
9. **region_tags MUSZĄ być IDENTYCZNE z nazwami w map_layers.regions**
10. Używaj angielskich nazw miast: Warsaw, Berlin, Brussels, Washington, Beijing, Moscow, Tokyo, Seoul, Paris, London, etc.
11. Język opisu: polski, profesjonalny, szczegółowy, wciągający
12. Buduj wcigającą narrację - użytkownik chce poczuć jak lokalna decyzja zmienia cały świat!
13. **REKOMENDACJE**: Każdy scenariusz musi zawierać 3-5 konkretnych, wykonalnych rekomendacji dla państwa Atlantis. Rekomendacje powinny być:
    - Konkretne i wykonalne (nie abstrakcyjne sugestie)
    - Dostosowane do specyfiki scenariusza (pozytywny = jak wykorzystać szansę, negatywny = jak zminimalizować ryzyko)
    - Wielowymiarowe (gospodarka, dyplomacja, bezpieczeństwo, technologia)
    - Uwzględniać sytuację międzynarodową (GPU, motoryzacja, OZE, Ukraina, etc.)`;

    // Call OpenAI API with timeout and retry logic
    console.log("📝 Wywołuję OpenAI API...");
    
    let openaiResponse;
    let retries = 0;
    const maxRetries = 2;
    
    while (retries <= maxRetries) {
      try {
        // Create AbortController for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 180000); // 180s timeout (3 minutes)
        
        openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${openaiApiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o", // HIGH QUALITY MODEL for detailed scenarios
            messages: [
              {
                role: "system",
                content: systemPrompt
              },
              {
                role: "user",
                content: `Dla scenariusza:\n\"${prompt}\"\n\nWygeneruj strukturę JSON scenariusza przyszłości.`
              }
            ],
            temperature: 0.7,
            max_tokens: 10000, // INCREASED for detailed narrations and descriptions
            response_format: { type: "json_object" }
          }),
          signal: controller.signal,
        });
        
        clearTimeout(timeoutId);
        
        if (openaiResponse.ok) {
          break; // Success - exit retry loop
        }
        
        // If not ok, log and retry
        const errorText = await openaiResponse.text();
        console.error(`OpenAI API error (attempt ${retries + 1}/${maxRetries + 1}):`, errorText);
        
        if (retries < maxRetries) {
          console.log(`Ponawiam próbę za 2s...`);
          await new Promise(resolve => setTimeout(resolve, 2000));
          retries++;
        } else {
          return c.json({ 
            error: `OpenAI API error: ${openaiResponse.status} ${openaiResponse.statusText}`,
            details: errorText 
          }, 500);
        }
        
      } catch (fetchError) {
        console.error(`Błąd wywołania OpenAI (attempt ${retries + 1}/${maxRetries + 1}):`, fetchError.message);
        
        if (fetchError.name === 'AbortError') {
          console.error("Timeout - OpenAI API nie odpowiedział w ciągu 3 minut");
        }
        
        if (retries < maxRetries) {
          console.log(`Ponawiam próbę za 2s...`);
          await new Promise(resolve => setTimeout(resolve, 2000));
          retries++;
        } else {
          return c.json({ 
            error: `Failed to call OpenAI API: ${fetchError.message}`,
            hint: "Sprawdź klucz API i połączenie internetowe" 
          }, 500);
        }
      }
    }

    console.log("✅ OpenAI API odpowiedział pomyślnie");
    const openaiData = await openaiResponse.json();
    
    if (!openaiData.choices || !openaiData.choices[0] || !openaiData.choices[0].message) {
      console.error("Nieprawidłowa odpowiedź OpenAI:", JSON.stringify(openaiData));
      return c.json({ error: "Invalid response from OpenAI API" }, 500);
    }
    
    const scenario = JSON.parse(openaiData.choices[0].message.content);
    console.log("✅ Scenariusz wygenerowany pomyślnie");

    // ========== PREGENERATE ALL IMAGES - DISABLED FOR PERFORMANCE ==========
    // Images are disabled to speed up scenario generation significantly
    // Uncomment below to re-enable image generation
    /*
    console.log("🖼️ Rozpoczynam pregenerację WSZYSTKICH obrazków...");
    
    const allEvents = [
      ...(scenario.base_scenario?.timeline || []),
      ...(scenario.alternative_scenario?.timeline || [])
    ];

    console.log(`🖼️ Liczba eventów do przetworzenia: ${allEvents.length}`);

    // Generate images in parallel (but limit concurrency to avoid rate limits)
    const imagePromises = allEvents.map((event, index) => 
      generateImageWithFal(event.description, event.title, index)
    );

    const imageUrls = await Promise.all(imagePromises);

    // Attach image URLs to events
    allEvents.forEach((event, index) => {
      event.image_url = imageUrls[index];
      if (imageUrls[index]) {
        console.log(`✅ Event ${index} ma obrazek: ${event.title}`);
      } else {
        console.warn(`⚠️ Event ${index} NIE MA obrazka: ${event.title}`);
      }
    });

    console.log(`✅ Pregeneracja zakończona! Wygenerowano ${imageUrls.filter(url => url).length}/${allEvents.length} obrazków`);
    */
    console.log("🚀 Generowanie obrazków WYŁĄCZONE - zwiększona prędkość odpowiedzi");

    // ========== SAVE TO DATABASE AUTOMATICALLY ==========
    console.log("💾 Zapisuję scenariusz do bazy...");
    
    const id = crypto.randomUUID();
    const timestamp = new Date().toISOString();
    
    const scenarioData = {
      id,
      user_prompt: prompt,
      scenario_title: scenario.scenario_title,
      time_horizon: scenario.time_horizon,
      assumptions: scenario.assumptions,
      base_scenario: scenario.base_scenario,
      alternative_scenario: scenario.alternative_scenario,
      map_layers: scenario.map_layers,
      uncertainty: scenario.uncertainty,
      disclaimer: scenario.disclaimer,
      created_at: timestamp
    };
    
    try {
      await kv.set(`scenario:${id}`, scenarioData);
      console.log(`✅ Scenariusz zapisany w bazie: scenario:${id}`);
    } catch (saveError) {
      console.error("❌ Błąd zapisu do bazy:", saveError);
      // Don't fail the request if save fails - just log it
    }

    return c.json(scenario);
  } catch (error) {
    console.error("Error generating history scenario:", error);
    return c.json({ error: `Failed to generate history: ${error.message}` }, 500);
  }
});

// Generate narration (using ElevenLabs)
app.post("/make-server-a8ca3b70/generate-narration", async (c) => {
  try {
    const { text, eventIndex } = await c.req.json();

    if (!text) {
      return c.json({ error: "Text is required" }, 400);
    }

    const elevenlabsApiKey = Deno.env.get("ELEVENLABS_API_KEY");
    // Use Polish voice - Adam (high quality Polish male voice)
    const voiceId = Deno.env.get("ELEVENLABS_VOICE_ID") || "onwK4e9ZLuTAKqWW03F9"; // Adam - polski głos męski

    if (!elevenlabsApiKey) {
      console.error("ELEVENLABS_API_KEY not configured");
      return c.json({ 
        audioUrl: null, 
        message: "ElevenLabs API key not configured - narration disabled",
        text: text 
      });
    }

    console.log(`🎙️ Generuję narrację polskim głosem (Adam)...`);

    // Call ElevenLabs API
    const elevenlabsResponse = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "xi-api-key": elevenlabsApiKey,
        },
        body: JSON.stringify({
          text: text,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.6, // Wyższa stabilność dla polskiego
            similarity_boost: 0.8,
            style: 0.2, // Trochę ekspresji
            use_speaker_boost: true
          }
        }),
      }
    );

    if (!elevenlabsResponse.ok) {
      const errorData = await elevenlabsResponse.text();
      console.error("ElevenLabs API error:", errorData);
      return c.json({ 
        audioUrl: null, 
        message: "Failed to generate audio",
        text: text 
      });
    }

    // Get audio blob
    const audioBlob = await elevenlabsResponse.arrayBuffer();
    
    // Store in Supabase Storage
    const { createClient } = await import("jsr:@supabase/supabase-js@2");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const bucketName = "make-a8ca3b70-audio";
    
    // Ensure bucket exists
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName);
    
    if (!bucketExists) {
      await supabase.storage.createBucket(bucketName, { public: false });
    }

    // Upload audio
    const fileName = `narration-${Date.now()}-${eventIndex}.mp3`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(fileName, audioBlob, {
        contentType: "audio/mpeg",
        upsert: false
      });

    if (uploadError) {
      console.error("Error uploading audio to Supabase Storage:", uploadError);
      return c.json({ 
        audioUrl: null, 
        message: "Failed to store audio",
        text: text 
      });
    }

    // Create signed URL (valid for 1 hour)
    const { data: signedUrlData } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(fileName, 3600);

    return c.json({
      audioUrl: signedUrlData?.signedUrl || null,
      message: "Audio generated successfully",
      text: text
    });

  } catch (error) {
    console.error("Error generating narration:", error);
    return c.json({ 
      error: `Failed to generate narration: ${error.message}`,
      audioUrl: null,
      text: text
    }, 500);
  }
});

Deno.serve(app.fetch);