"use client";

import { useEffect, useRef, useState } from "react";

interface MapRegion {
  name: string;
  coords: [number, number];
  intensity_0_1: number;
}

interface FutureEvent {
  year: string;
  title: string;
  description: string;
  region_tags: string[];
}

interface CesiumPolandMapProps {
  currentEvent: FutureEvent | null;
  regions: MapRegion[];
  scenarioView: "base" | "alternative";
}

// Mapowanie nazw miast na kraje (po polsku)
const CITY_TO_COUNTRY: Record<string, { country: string; city: string }> = {
  "Nova Polis": { country: "ATLANTIS", city: "Nova Polis" },
  "Port Baltica": { country: "ATLANTIS", city: "Port Baltica" },
  "Tech Valley": { country: "ATLANTIS", city: "Tech Valley" },
  "Berlin": { country: "NIEMCY", city: "Berlin" },
  "Brussels": { country: "BELGIA", city: "Bruksela" },
  "Washington": { country: "USA", city: "Waszyngton" },
  "Kyiv": { country: "UKRAINA", city: "Kijów" },
  "Kiev": { country: "UKRAINA", city: "Kijów" },
  "Moscow": { country: "ROSJA", city: "Moskwa" },
  "Tokyo": { country: "JAPONIA", city: "Tokio" },
  "Beijing": { country: "CHINY", city: "Pekin" },
  "Paris": { country: "FRANCJA", city: "Paryż" },
  "London": { country: "WIELKA BRYTANIA", city: "Londyn" },
  "Warsaw": { country: "POLSKA", city: "Warszawa" },
  "Prague": { country: "CZECHY", city: "Praga" },
  "Vienna": { country: "AUSTRIA", city: "Wiedeń" },
  "Rome": { country: "WŁOCHY", city: "Rzym" },
  "Madrid": { country: "HISZPANIA", city: "Madryt" },
  "Amsterdam": { country: "HOLANDIA", city: "Amsterdam" },
  "Stockholm": { country: "SZWECJA", city: "Sztokholm" },
  "Oslo": { country: "NORWEGIA", city: "Oslo" },
  "Helsinki": { country: "FINLANDIA", city: "Helsinki" },
  "Copenhagen": { country: "DANIA", city: "Kopenhaga" },
  "Seoul": { country: "KOREA POŁUDNIOWA", city: "Seul" },
  "New Delhi": { country: "INDIE", city: "Nowe Delhi" },
  "Mumbai": { country: "INDIE", city: "Bombaj" },
  "Shanghai": { country: "CHINY", city: "Szanghaj" },
  "Hong Kong": { country: "CHINY", city: "Hongkong" },
  "Singapore": { country: "SINGAPUR", city: "Singapur" },
  "Sydney": { country: "AUSTRALIA", city: "Sydney" },
  "Toronto": { country: "KANADA", city: "Toronto" },
  "Mexico City": { country: "MEKSYK", city: "Meksyk" },
  "Brasilia": { country: "BRAZYLIA", city: "Brasilia" },
  "Buenos Aires": { country: "ARGENTYNA", city: "Buenos Aires" },
  "Cairo": { country: "EGIPT", city: "Kair" },
  "Istanbul": { country: "TURCJA", city: "Stambuł" },
  "Dubai": { country: "ZEA", city: "Dubaj" },
  "Tel Aviv": { country: "IZRAEL", city: "Tel Awiw" },
  "Riyadh": { country: "ARABIA SAUDYJSKA", city: "Rijad" },
};

export function CesiumPolandMap({ currentEvent, regions, scenarioView }: CesiumPolandMapProps) {
  const viewerRef = useRef<HTMLDivElement>(null);
  const cesiumViewerRef = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState("Inicjalizacja mapy...");
  const [error, setError] = useState<string | null>(null);
  const entitiesRef = useRef<any[]>([]);
  const animationFrameRef = useRef<number | null>(null);

  // Initialize Cesium
  useEffect(() => {
    if (!viewerRef.current) return;

    const loadCesium = async () => {
      try {
        setLoadingStatus("Ładowanie biblioteki Cesium...");
        
        // Load Cesium CSS
        if (!document.getElementById("cesium-css")) {
          const link = document.createElement("link");
          link.id = "cesium-css";
          link.rel = "stylesheet";
          link.href = "https://cesium.com/downloads/cesiumjs/releases/1.112/Build/Cesium/Widgets/widgets.css";
          document.head.appendChild(link);
        }

        // Load Cesium JS
        if (!window.Cesium) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://cesium.com/downloads/cesiumjs/releases/1.112/Build/Cesium/Cesium.js";
            script.async = true;
            script.onload = () => {
              console.log("✅ Cesium loaded successfully");
              resolve();
            };
            script.onerror = (err) => {
              console.error("❌ Failed to load Cesium:", err);
              reject(new Error("Failed to load Cesium library"));
            };
            document.head.appendChild(script);
          });
        }

        setLoadingStatus("Tworzenie widoku 3D...");

        const Cesium = window.Cesium;

        // Set Cesium Ion access token
        Cesium.Ion.defaultAccessToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI5NDg2MTM3Mi1jNjFlLTQzOGEtOTBlMS03MzEzY2YxNTc1ZTEiLCJpZCI6MzYxNDU5LCJpYXQiOjE3NjM0Njc0OTh9.WgcR6teztYBA898pwmDPzYOstKhL5BshCiHIOrzT85w";
        
        console.log("Creating Cesium Viewer with Bing Maps satellite imagery...");

        setLoadingStatus("Pobieranie satelitarnych zdjęć Ziemi...");

        // Create terrain provider for 3D relief
        let terrainProvider;
        try {
          terrainProvider = await Cesium.createWorldTerrainAsync({
            requestWaterMask: true,
            requestVertexNormals: true
          });
          console.log("✅ Terrain provider załadowany");
        } catch (terrainError) {
          console.warn("⚠️ Terrain provider error, używam podstawowego:", terrainError);
          terrainProvider = new Cesium.EllipsoidTerrainProvider();
        }

        setLoadingStatus("Renderowanie globu 3D...");

        // Create viewer with default natural Earth imagery and terrain
        // Cesium Ion provides natural satellite imagery by default
        const viewer = new Cesium.Viewer(viewerRef.current, {
          terrainProvider: terrainProvider,
          baseLayerPicker: false,
          geocoder: false,
          homeButton: false,
          sceneModePicker: false,
          navigationHelpButton: false,
          animation: false,
          timeline: false,
          fullscreenButton: false,
          vrButton: false,
          infoBox: false,
          selectionIndicator: false,
        });

        console.log("✅ Cesium Viewer utworzony, konfiguracja globu z naturalnymi kolorami...");

        // Customize globe appearance for natural look
        viewer.scene.globe.enableLighting = false;
        viewer.scene.globe.showGroundAtmosphere = true;
        viewer.scene.skyBox.show = true;
        viewer.scene.sun.show = false;
        viewer.scene.moon.show = false;
        viewer.scene.fog.enabled = false;
        viewer.scene.backgroundColor = Cesium.Color.BLACK;
        
        // Enable high-quality rendering
        viewer.scene.globe.tileCacheSize = 1000;
        viewer.scene.requestRenderMode = false;
        viewer.scene.maximumRenderTimeChange = Infinity;

        setLoadingStatus("Ustawianie widoku globalnego...");

        // Set initial camera view - full Earth view
        viewer.camera.setView({
          destination: Cesium.Cartesian3.fromDegrees(0.0, 30.0, 20000000), // Global view
          orientation: {
            heading: Cesium.Math.toRadians(0),
            pitch: Cesium.Math.toRadians(-90), // Top-down view
            roll: 0.0,
          },
        });

        cesiumViewerRef.current = viewer;
        console.log("Glob 3D z naturalnymi kolorami załadowany!");
        setIsLoaded(true);
        setLoadingStatus("");

      } catch (err: any) {
        console.error("❌ Error loading Cesium:", err);
        setError(err?.message || "Nie udało się załadować mapy 3D");
        setLoadingStatus("");
      }
    };

    loadCesium();

    return () => {
      if (cesiumViewerRef.current && !cesiumViewerRef.current.isDestroyed()) {
        try {
          cesiumViewerRef.current.destroy();
        } catch (e) {
          console.error("Error destroying Cesium viewer:", e);
        }
        cesiumViewerRef.current = null;
      }
    };
  }, []);

  // Update map based on current event and scenario
  useEffect(() => {
    if (!isLoaded || !cesiumViewerRef.current || !window.Cesium) return;

    const Cesium = window.Cesium;
    const viewer = cesiumViewerRef.current;

    try {
      console.log(`\n🗺️ === RENDEROWANIE MAPY ===`);
      console.log(`Liczba regionów do wyświetlenia: ${regions.length}`);
      console.log(`Regiony:`, regions.map(r => `${r.name} [${r.coords[0]}, ${r.coords[1]}]`).join(", "));
      
      // Clear previous entities
      entitiesRef.current.forEach(entity => {
        try {
          viewer.entities.remove(entity);
        } catch (e) {
          console.warn("Could not remove entity:", e);
        }
      });
      entitiesRef.current = [];

      // Add animated connections between regions (dashed lines)
      if (regions.length > 1) {
        console.log(`📏 Dodaję ${regions.length - 1} połączeń między regionami...`);
        for (let i = 0; i < regions.length - 1; i++) {
          const region1 = regions[i];
          const region2 = regions[i + 1];
          
          const [lat1, lng1] = region1.coords;
          const [lat2, lng2] = region2.coords;
          
          const baseColor = scenarioView === "base"
            ? [34, 197, 94] // Green
            : [239, 68, 68]; // Red
          
          // Create animated polyline connection with dashed effect
          const dashMaterial = new Cesium.PolylineDashMaterialProperty({
            color: Cesium.Color.fromCssColorString(
              `rgba(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]}, 0.8)`
            ),
            gapColor: Cesium.Color.TRANSPARENT,
            dashLength: 30.0,
            dashPattern: 255,
          });
          
          const connection = viewer.entities.add({
            polyline: {
              positions: Cesium.Cartesian3.fromDegreesArray([lng1, lat1, lng2, lat2]),
              width: 4,
              material: dashMaterial,
              arcType: Cesium.ArcType.GEODESIC, // Follow Earth's curve
              clampToGround: false,
            },
          });
          
          entitiesRef.current.push(connection);
          
          // Animate the dash pattern
          let dashOffset = 0;
          const animateDash = () => {
            if (dashMaterial && dashMaterial.dashLength) {
              dashOffset = (dashOffset + 0.5) % 60;
              // Create pulsing effect by varying dash length
              const pulseDash = 30 + Math.sin(Date.now() / 500) * 5;
              dashMaterial.dashLength = new Cesium.ConstantProperty(pulseDash);
            }
          };
          
          // Store animation function
          (connection as any).animateDash = animateDash;
        }
      }

      // Add region markers with glassmorphism
      console.log(`\n=== DODAWANIE MARKERÓW ===`);
      regions.forEach((region, index) => {
        const [lat, lng] = region.coords;
        const intensity = region.intensity_0_1;
        
        console.log(`  ${index + 1}. "${region.name}" @ [${lat}°, ${lng}°] - intensity: ${intensity.toFixed(2)}`);
        
        // Color based on intensity (green for positive, red for negative in alternative)
        const baseColor = scenarioView === "base"
          ? [34, 197, 94] // Green
          : [239, 68, 68]; // Red
        
        const color = Cesium.Color.fromCssColorString(
          `rgba(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]}, ${Math.max(0.7, intensity)})`
        );
        
        const glowColor = Cesium.Color.fromCssColorString(
          `rgba(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]}, ${Math.max(0.3, intensity * 0.5)})`
        );

        // Create custom SVG pin icon
        const pinSize = 40 + intensity * 30; // 40-70px based on intensity
        const pinColor = `rgb(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]})`;
        
        const svgPin = `
          <svg width="${pinSize}" height="${pinSize * 1.2}" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <filter id="glow-${index}">
                <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                <feMerge>
                  <feMergeNode in="coloredBlur"/>
                  <feMergeNode in="SourceGraphic"/>
                </feMerge>
              </filter>
              <radialGradient id="gradient-${index}">
                <stop offset="0%" style="stop-color:${pinColor};stop-opacity:1" />
                <stop offset="100%" style="stop-color:${pinColor};stop-opacity:0.6" />
              </radialGradient>
            </defs>
            <!-- Pin shadow -->
            <ellipse cx="${pinSize/2}" cy="${pinSize * 1.15}" rx="${pinSize * 0.3}" ry="${pinSize * 0.15}" fill="rgba(0,0,0,0.3)" />
            <!-- Pin body -->
            <circle cx="${pinSize/2}" cy="${pinSize/2}" r="${pinSize * 0.35}" fill="url(#gradient-${index})" filter="url(#glow-${index})" stroke="white" stroke-width="2"/>
            <!-- Pin pointer -->
            <path d="M ${pinSize/2 - pinSize * 0.15} ${pinSize * 0.75} L ${pinSize/2} ${pinSize * 1.1} L ${pinSize/2 + pinSize * 0.15} ${pinSize * 0.75} Z" fill="${pinColor}" filter="url(#glow-${index})"/>
            <!-- Number inside pin -->
            <text x="${pinSize/2}" y="${pinSize/2 + pinSize * 0.1}" font-family="Inter, Arial" font-size="${pinSize * 0.4}" font-weight="bold" fill="white" text-anchor="middle">${index + 1}</text>
          </svg>
        `;
        
        const pinDataUri = `data:image/svg+xml;base64,${btoa(svgPin)}`;

        // Get country and city name from mapping
        const cityInfo = CITY_TO_COUNTRY[region.name] || { country: region.name.toUpperCase(), city: region.name };
        const labelText = `${cityInfo.country}\n${cityInfo.city}`;
        const isAtlantis = region.name.includes("Nova Polis") || region.name.includes("Port Baltica") || region.name.includes("Tech Valley");

        // Add custom billboard marker (replaces point)
        const billboardEntity = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(lng, lat),
          billboard: {
            image: pinDataUri,
            width: pinSize,
            height: pinSize * 1.2,
            verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            scaleByDistance: new Cesium.NearFarScalar(1.5e2, 2.0, 8.0e6, 0.4),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          },
          label: {
            text: labelText,
            font: isAtlantis ? 'bold 16px Inter, Arial, sans-serif' : 'bold 14px Inter, Arial, sans-serif',
            fillColor: Cesium.Color.WHITE,
            outlineColor: Cesium.Color.BLACK,
            outlineWidth: 3,
            style: Cesium.LabelStyle.FILL_AND_OUTLINE,
            verticalOrigin: Cesium.VerticalOrigin.TOP,
            pixelOffset: new Cesium.Cartesian2(0, 10),
            scaleByDistance: new Cesium.NearFarScalar(1.5e2, 1.5, 8.0e6, 0.3),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          },
        });

        entitiesRef.current.push(billboardEntity);
        
        // Add intensity indicator label
        const intensityLabel = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(lng, lat, 5000),
          label: {
            text: `Wpływ: ${Math.round(intensity * 100)}%`,
            font: "12px 'Inter', system-ui, sans-serif",
            fillColor: Cesium.Color.WHITE.withAlpha(0.9),
            backgroundColor: color.withAlpha(0.5),
            backgroundPadding: new Cesium.Cartesian2(6, 4),
            showBackground: true,
            verticalOrigin: Cesium.VerticalOrigin.TOP,
            horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
            pixelOffset: new Cesium.Cartesian2(0, 5),
            disableDepthTestDistance: Number.POSITIVE_INFINITY,
            scaleByDistance: new Cesium.NearFarScalar(1.5e2, 1.2, 8.0e6, 0.4),
          },
        });

        entitiesRef.current.push(intensityLabel);

        // Add glassmorphic circle/region highlight with gradient
        const circle = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(lng, lat),
          ellipse: {
            semiMinorAxis: 90000 + intensity * 80000, // Larger glassmorphic circles
            semiMajorAxis: 90000 + intensity * 80000,
            material: glowColor.withAlpha(0.15), // More transparent for glassmorphism
            outlineColor: color.withAlpha(0.7),
            outlineWidth: 2,
            height: 0,
          },
        });

        entitiesRef.current.push(circle);
        
        // Add inner glow ring for glassmorphic effect
        const innerGlow = viewer.entities.add({
          position: Cesium.Cartesian3.fromDegrees(lng, lat),
          ellipse: {
            semiMinorAxis: 50000 + intensity * 40000,
            semiMajorAxis: 50000 + intensity * 40000,
            material: color.withAlpha(0.3),
            height: 0,
          },
        });

        entitiesRef.current.push(innerGlow);
      });

      // Start animation loop for dashed lines
      const animate = () => {
        entitiesRef.current.forEach(entity => {
          if ((entity as any).animateDash) {
            (entity as any).animateDash();
          }
        });
        animationFrameRef.current = requestAnimationFrame(animate);
      };
      
      if (regions.length > 1) {
        animate();
      }

      // Auto fly to relevant region based on event region tags
      if (currentEvent && currentEvent.region_tags && currentEvent.region_tags.length > 0) {
        console.log(`\n🎯 === CAMERA FLY LOGIC ===`);
        console.log(`Event region_tags:`, currentEvent.region_tags);
        console.log(`Dostępne regiony w map_layers.regions:`, regions.map(r => `"${r.name}"`).join(", "));
        
        // Try to find matching region - check all region_tags
        let targetRegion = null;
        let matchedTag = null;
        
        for (const tag of currentEvent.region_tags) {
          console.log(`\n🔍 Sprawdzam tag: "${tag}"`);
          
          targetRegion = regions.find(r => {
            const regionName = r.name.toLowerCase().trim();
            const tagName = tag.toLowerCase().trim();
            
            const exactMatch = regionName === tagName;
            const regionContainsTag = regionName.includes(tagName);
            const tagContainsRegion = tagName.includes(regionName);
            
            console.log(`  - Porównuję z "${r.name}": exact=${exactMatch}, contains=${regionContainsTag}, reverse=${tagContainsRegion}`);
            
            return exactMatch || regionContainsTag || tagContainsRegion;
          });
          
          if (targetRegion) {
            matchedTag = tag;
            console.log(`✅ ZNALEZIONO DOPASOWANIE: "${tag}" → "${targetRegion.name}"`);
            break;
          }
        }

        if (targetRegion) {
          const [lat, lng] = targetRegion.coords;
          
          console.log(`\n=== LECĘ DO REGIONU ===`);
          console.log(`Nazwa: ${targetRegion.name}`);
          console.log(`Współrzędne: [${lat}°, ${lng}°]`);
          console.log(`Dopasowany tag: \"${matchedTag}\"`);
          
          // Calculate optimal altitude and pitch
          const altitude = 800000; // 800km
          const pitch = -75; // Steep angle
          
          // SHIFT camera target slightly south so region appears more centered (higher on screen)
          const latitudeOffset = -2.5; // Move camera focus 2.5° south = region appears higher up
          const adjustedLat = lat + latitudeOffset;
          
          // Smooth camera transition with cinematic easing
          viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(lng, adjustedLat, altitude),
            orientation: {
              heading: Cesium.Math.toRadians(0),
              pitch: Cesium.Math.toRadians(pitch),
              roll: 0.0,
            },
            duration: 4.5, // Slower, more cinematic
            easingFunction: Cesium.EasingFunction.CUBIC_IN_OUT,
          });
          
          console.log(`Camera flyTo initiated: altitude=${altitude}m, pitch=${pitch}°, lat offset=${latitudeOffset}°`);
          
          // Add pulsing highlight circle for active region
          const baseColor = scenarioView === "base"
            ? [34, 197, 94] // Green
            : [239, 68, 68]; // Red
          
          const pulsingHighlight = viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(lng, lat),
            ellipse: {
              semiMinorAxis: 250000, // 250km radius - highly visible
              semiMajorAxis: 250000,
              material: new Cesium.ColorMaterialProperty(
                new Cesium.CallbackProperty(() => {
                  const pulse = (Math.sin(Date.now() / 500) + 1) / 2; // 0-1 pulse
                  return Cesium.Color.fromCssColorString(
                    `rgba(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]}, ${0.3 + pulse * 0.4})`
                  );
                }, false)
              ),
              height: 5000,
              outline: true,
              outlineColor: Cesium.Color.fromCssColorString(
                `rgba(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]}, 0.95)`
              ),
              outlineWidth: 3,
            },
          });
          
          entitiesRef.current.push(pulsingHighlight);
          console.log(`✨ Pulsujące podświetlenie dodane\n`);
          
        } else {
          console.log(`\n⚠️ === BRAK DOPASOWANIA W REGION_TAGS ===`);
          console.log(`Żaden z tagów [${currentEvent.region_tags.join(", ")}] nie pasuje do regionów [${regions.map(r => r.name).join(", ")}]`);
          console.log(`🎯 FALLBACK: Lecę do pierwszego regionu z listy jako backup\n`);
          
          // NEVER fly to empty space - always fly to FIRST region as fallback
          if (regions.length > 0) {
            const fallbackRegion = regions[0];
            const [lat, lng] = fallbackRegion.coords;
            
            console.log(`📍 Fallback region: ${fallbackRegion.name} @ [${lat}°, ${lng}°]`);
            
            const altitude = 800000; // Same as matched region
            const pitch = -75; // Same as matched region
            
            viewer.camera.flyTo({
              destination: Cesium.Cartesian3.fromDegrees(lng, lat, altitude),
              orientation: {
                heading: Cesium.Math.toRadians(0),
                pitch: Cesium.Math.toRadians(pitch),
                roll: 0.0,
              },
              duration: 4.5,
              easingFunction: Cesium.EasingFunction.CUBIC_IN_OUT,
            });
            
            console.log(`✈️ Camera flyTo FALLBACK initiated: ${fallbackRegion.name}`);
          }
        }
      } else {
        console.log(`\n🌍 === BRAK REGION_TAGS ===`);
        console.log(`To wydarzenie nie ma region_tags`);
        console.log(`🎯 FALLBACK: Lecę do pierwszego regionu z listy\n`);
        
        // NEVER show empty view - always fly to FIRST region as fallback
        if (regions.length > 0) {
          const fallbackRegion = regions[0];
          const [lat, lng] = fallbackRegion.coords;
          
          console.log(`📍 Fallback region: ${fallbackRegion.name} @ [${lat}°, ${lng}°]`);
          
          const altitude = 800000; // Same as matched region
          const pitch = -75; // Same as matched region
          
          viewer.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(lng, lat, altitude),
            orientation: {
              heading: Cesium.Math.toRadians(0),
              pitch: Cesium.Math.toRadians(pitch),
              roll: 0.0,
            },
            duration: 4.5,
            easingFunction: Cesium.EasingFunction.CUBIC_IN_OUT,
          });
          
          console.log(`✈️ Camera flyTo FALLBACK initiated: ${fallbackRegion.name}`);
        }
      }
    } catch (err) {
      console.error("Error updating map entities:", err);
    }

    // Cleanup animation on unmount
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };

  }, [currentEvent, regions, scenarioView, isLoaded]);

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="text-center space-y-4">
          <div className="text-red-400 text-sm">{error}</div>
          <div className="text-white/30 text-xs">Mapa 3D nie mogła zostać załadowana</div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div ref={viewerRef} className="w-full h-full" />
      
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <div className="text-center space-y-4">
            <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto" />
            <div className="text-white/50 text-sm">{loadingStatus}</div>
          </div>
        </div>
      )}

      {/* Legend overlay - Glassmorphic PRO */}
      {isLoaded && (
        <div className="absolute bottom-4 left-4 bg-white/[0.03] backdrop-blur-xl p-5 rounded-2xl border border-white/[0.08] shadow-2xl max-w-xs">
          <div className="text-xs text-white/40 mb-3 uppercase tracking-wider">Legenda intensywności</div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.02] hover:bg-white/[0.05] transition-all">
              <div className="w-4 h-4 rounded-full shadow-lg" style={{ 
                backgroundColor: scenarioView === "base" 
                  ? "rgba(34, 197, 94, 0.4)" 
                  : "rgba(239, 68, 68, 0.4)",
                boxShadow: scenarioView === "base"
                  ? "0 0 12px rgba(34, 197, 94, 0.3)"
                  : "0 0 12px rgba(239, 68, 68, 0.3)"
              }} />
              <span className="text-white/80">Niski wpływ (0.2-0.4)</span>
            </div>
            <div className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.02] hover:bg-white/[0.05] transition-all">
              <div className="w-4 h-4 rounded-full shadow-lg" style={{ 
                backgroundColor: scenarioView === "base" 
                  ? "rgba(34, 197, 94, 0.7)" 
                  : "rgba(239, 68, 68, 0.7)",
                boxShadow: scenarioView === "base"
                  ? "0 0 16px rgba(34, 197, 94, 0.5)"
                  : "0 0 16px rgba(239, 68, 68, 0.5)"
              }} />
              <span className="text-white/80">Średni wpływ (0.5-0.7)</span>
            </div>
            <div className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.02] hover:bg-white/[0.05] transition-all">
              <div className="w-4 h-4 rounded-full shadow-lg" style={{ 
                backgroundColor: scenarioView === "base" 
                  ? "rgba(34, 197, 94, 1)" 
                  : "rgba(239, 68, 68, 1)",
                boxShadow: scenarioView === "base"
                  ? "0 0 20px rgba(34, 197, 94, 0.7)"
                  : "0 0 20px rgba(239, 68, 68, 0.7)"
              }} />
              <span className="text-white/80">Wysoki wpływ (0.8-1.0)</span>
            </div>
          </div>
        </div>
      )}

      {/* Scenario indicator - Glassmorphic PRO */}
      {isLoaded && (
        <div className="absolute top-4 left-4 bg-white/[0.03] backdrop-blur-xl px-5 py-3 rounded-2xl border border-white/[0.08] shadow-2xl">
          <div className="text-xs text-white/40 uppercase tracking-wider mb-1">Widok</div>
          <div className="text-sm font-medium text-white/90 flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full shadow-lg ${
              scenarioView === "base" 
                ? "bg-green-500 shadow-green-500/50" 
                : "bg-red-500 shadow-red-500/50"
            }`} />
            {scenarioView === "base" ? "Scenariusz pozytywny" : "Scenariusz negatywny"}
          </div>
        </div>
      )}

      {/* Current location box - Glassmorphic PRO */}
      {isLoaded && currentEvent && currentEvent.region_tags && currentEvent.region_tags.length > 0 && (() => {
        // Find the current region from region_tags
        let currentRegion = null;
        for (const tag of currentEvent.region_tags) {
          currentRegion = regions.find(r => {
            const regionName = r.name.toLowerCase().trim();
            const tagName = tag.toLowerCase().trim();
            return regionName === tagName || regionName.includes(tagName) || tagName.includes(regionName);
          });
          if (currentRegion) break;
        }
        
        // Fallback to first region if no match
        if (!currentRegion && regions.length > 0) {
          currentRegion = regions[0];
        }

        if (!currentRegion) return null;

        const cityInfo = CITY_TO_COUNTRY[currentRegion.name] || { 
          country: currentRegion.name.toUpperCase(), 
          city: currentRegion.name 
        };

        return (
          <div className="absolute top-4 right-4 bg-white/[0.03] backdrop-blur-xl px-6 py-4 rounded-2xl border border-white/[0.08] shadow-2xl">
            <div className="text-xs text-white/40 uppercase tracking-wider mb-2">Aktualny region</div>
            <div className="space-y-1">
              <div className="text-lg font-bold text-white/95 tracking-wide">{cityInfo.country}</div>
              <div className="text-sm text-white/70">{cityInfo.city}</div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}