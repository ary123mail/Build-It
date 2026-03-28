import { useEffect, useRef, useCallback } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

interface MarkerData {
  id: string;
  lat: number;
  lng: number;
  type: "offender" | "neighbor" | "activity" | "user" | "home";
  label: string;
}

interface MapViewProps {
  center: [number, number];
  zoom?: number;
  markers?: MarkerData[];
  style?: "street" | "satellite";
  animate?: boolean;
}

function markerColor(type: MarkerData["type"]) {
  switch (type) {
    case "offender": return "#ef4444";
    case "neighbor": return "#22c55e";
    case "activity": return "#3b82f6";
    case "user": return "#ffffff";
    case "home": return "#22c55e";
  }
}

export function MapView({ center, zoom = 14, markers = [], style = "street", animate = true }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const tileStyle = style === "satellite"
    ? "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
    : "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

  const mapStyle: maplibregl.StyleSpecification = {
    version: 8,
    sources: {
      osm: {
        type: "raster",
        tiles: [
          "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
          "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
          "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png",
        ],
        tileSize: 256,
        attribution: "© OpenStreetMap contributors",
        maxzoom: 19,
      },
    },
    layers: [
      {
        id: "osm-tiles",
        type: "raster",
        source: "osm",
        minzoom: 0,
        maxzoom: 22,
        paint: {
          "raster-saturation": -0.3,
          "raster-contrast": 0.1,
          "raster-brightness-min": 0.05,
        },
      },
    ],
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: mapStyle,
      center: [center[1], center[0]],
      zoom: zoom - 2,
      pitchWithRotate: false,
      attributionControl: false,
    });

    map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");

    map.on("load", () => {
      if (animate) {
        map.flyTo({
          center: [center[1], center[0]],
          zoom,
          duration: 2500,
          essential: true,
        });
      } else {
        map.setCenter([center[1], center[0]]);
        map.setZoom(zoom);
      }
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    markers.forEach((m) => {
      const el = document.createElement("div");
      const color = markerColor(m.type);

      if (m.type === "home") {
        el.innerHTML = `
          <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
            <div style="
              background: rgba(0,0,0,0.85);
              color: #22c55e;
              font-size: 10px;
              font-weight: 700;
              letter-spacing: 0.08em;
              padding: 3px 8px;
              border-radius: 4px;
              border: 1px solid #22c55e;
              white-space: nowrap;
              backdrop-filter: blur(4px);
              margin-bottom: 4px;
            ">${m.label}</div>
            <div style="
              width: 36px; height: 36px;
              background: #22c55e;
              border-radius: 10px;
              display: flex; align-items: center; justify-content: center;
              box-shadow: 0 0 16px rgba(34,197,94,0.7), 0 2px 8px rgba(0,0,0,0.5);
              border: 2px solid rgba(255,255,255,0.3);
              animation: homePulse 2s ease-in-out infinite;
            ">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </div>
            <div style="width:2px;height:8px;background:#22c55e;opacity:0.6;"></div>
          </div>
          <style>
            @keyframes homePulse {
              0%, 100% { box-shadow: 0 0 16px rgba(34,197,94,0.7), 0 2px 8px rgba(0,0,0,0.5); }
              50% { box-shadow: 0 0 28px rgba(34,197,94,1), 0 2px 8px rgba(0,0,0,0.5); }
            }
          </style>
        `;
      } else if (m.type === "user") {
        el.innerHTML = `
          <div style="
            width: 20px; height: 20px;
            background: white;
            border-radius: 50%;
            border: 3px solid #000;
            box-shadow: 0 0 0 2px white, 0 4px 12px rgba(0,0,0,0.4);
            cursor: pointer;
          "></div>
        `;
      } else {
        el.innerHTML = `
          <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
            <div style="
              padding: 4px 10px;
              background: rgba(0,0,0,0.85);
              color: ${color};
              font-size: 11px;
              font-weight: 600;
              letter-spacing: 0.05em;
              border-radius: 4px;
              border: 1px solid ${color};
              white-space: nowrap;
              backdrop-filter: blur(4px);
              margin-bottom: 4px;
            ">${m.label}</div>
            <div style="
              width: 10px; height: 10px;
              background: ${color};
              border-radius: 50%;
              border: 2px solid white;
              box-shadow: 0 0 8px ${color};
            "></div>
          </div>
        `;
      }

      const marker = new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([m.lng, m.lat])
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [markers]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (animate) {
      map.flyTo({
        center: [center[1], center[0]],
        zoom,
        duration: 2000,
        essential: true,
      });
    } else {
      map.jumpTo({ center: [center[1], center[0]], zoom });
    }
  }, [center, zoom]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full"
      style={{ background: "#111" }}
    />
  );
}
