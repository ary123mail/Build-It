import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export interface MarkerData {
  id: string;
  lat: number;
  lng: number;
  type: "offender" | "neighbor" | "activity" | "user" | "home" | "essential" | "news" | "report-pin";
  label: string;
  color?: string;
  emoji?: string;
  onClick?: () => void;
}

export interface RouteData {
  id: string;
  from: [number, number]; // [lng, lat]
  to: [number, number];   // [lng, lat]
  color: string;
}

interface MapViewProps {
  center: [number, number]; // [lat, lng]
  zoom?: number;
  markers?: MarkerData[];
  routes?: RouteData[];
  style?: "street" | "satellite";
  animate?: boolean;
  crosshairMode?: boolean;
  onMapClick?: (lat: number, lng: number) => void;
}

function buildMarkerEl(m: MarkerData): HTMLDivElement {
  const el = document.createElement("div");
  el.style.cursor = "pointer";

  if (m.type === "home") {
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
        <div style="
          background:rgba(0,0,0,0.85);color:#22c55e;font-size:10px;font-weight:700;
          letter-spacing:0.08em;padding:3px 8px;border-radius:4px;border:1px solid #22c55e;
          white-space:nowrap;backdrop-filter:blur(4px);margin-bottom:4px;
        ">${m.label}</div>
        <div style="
          width:36px;height:36px;background:#22c55e;border-radius:10px;
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 0 16px rgba(34,197,94,0.7),0 2px 8px rgba(0,0,0,0.5);
          border:2px solid rgba(255,255,255,0.3);
          animation:homePulse 2s ease-in-out infinite;
        ">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </div>
        <div style="width:2px;height:8px;background:#22c55e;opacity:0.6;"></div>
      </div>
      <style>
        @keyframes homePulse {
          0%,100% { box-shadow:0 0 16px rgba(34,197,94,0.7),0 2px 8px rgba(0,0,0,0.5); }
          50% { box-shadow:0 0 28px rgba(34,197,94,1),0 2px 8px rgba(0,0,0,0.5); }
        }
      </style>
    `;
  } else if (m.type === "essential") {
    const color = m.color ?? "#ffffff";
    const emoji = m.emoji ?? "📍";
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
        <div style="
          background:rgba(0,0,0,0.9);color:${color};font-size:9px;font-weight:700;
          letter-spacing:0.06em;padding:2px 6px;border-radius:3px;border:1px solid ${color}50;
          white-space:nowrap;backdrop-filter:blur(4px);margin-bottom:3px;max-width:120px;
          overflow:hidden;text-overflow:ellipsis;text-align:center;
        ">${m.label}</div>
        <div style="
          width:30px;height:30px;background:${color}22;border-radius:8px;
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 0 10px ${color}60,0 2px 6px rgba(0,0,0,0.5);
          border:1.5px solid ${color}80;font-size:15px;line-height:1;
        ">${emoji}</div>
        <div style="width:1.5px;height:6px;background:${color};opacity:0.5;"></div>
      </div>
    `;
  } else if (m.type === "news") {
    el.setAttribute("title", m.label);
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
        <div style="
          background:rgba(0,0,0,0.92);color:#ef4444;font-size:9px;font-weight:700;
          letter-spacing:0.05em;padding:2px 7px;border-radius:3px;border:1px solid #ef444460;
          white-space:nowrap;backdrop-filter:blur(4px);margin-bottom:3px;max-width:140px;
          overflow:hidden;text-overflow:ellipsis;text-align:center;
        ">${m.label.length > 28 ? m.label.slice(0, 28) + "…" : m.label}</div>
        <div style="
          width:28px;height:28px;background:#ef444420;border-radius:50%;
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 0 12px rgba(239,68,68,0.6),0 2px 6px rgba(0,0,0,0.5);
          border:2px solid #ef4444;
          animation:newsPulse 1.8s ease-in-out infinite;
        ">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
            fill="none" stroke="#ef4444" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
        </div>
        <div style="width:1.5px;height:6px;background:#ef4444;opacity:0.5;"></div>
      </div>
      <style>
        @keyframes newsPulse {
          0%,100% { box-shadow:0 0 12px rgba(239,68,68,0.6),0 2px 6px rgba(0,0,0,0.5); }
          50% { box-shadow:0 0 22px rgba(239,68,68,1),0 2px 6px rgba(0,0,0,0.5); }
        }
      </style>
    `;
  } else if (m.type === "report-pin") {
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;">
        <div style="
          background:rgba(0,0,0,0.92);color:#f97316;font-size:10px;font-weight:700;
          letter-spacing:0.06em;padding:3px 8px;border-radius:4px;border:1px solid #f9731660;
          white-space:nowrap;backdrop-filter:blur(4px);margin-bottom:4px;
        ">📍 ${m.label}</div>
        <div style="position:relative;width:40px;height:40px;display:flex;align-items:center;justify-content:center;">
          <div style="
            position:absolute;inset:0;border:2px solid #f9731660;border-radius:50%;
            animation:reportRipple 1.4s ease-out infinite;
          "></div>
          <div style="
            position:absolute;inset:6px;border:2px solid #f9731690;border-radius:50%;
            animation:reportRipple 1.4s ease-out 0.4s infinite;
          "></div>
          <div style="
            width:20px;height:20px;background:#f97316;border-radius:50%;
            box-shadow:0 0 16px rgba(249,115,22,0.9),0 2px 8px rgba(0,0,0,0.6);
            border:2px solid rgba(255,255,255,0.5);
          "></div>
        </div>
        <div style="width:2px;height:10px;background:linear-gradient(#f97316,transparent);"></div>
      </div>
      <style>
        @keyframes reportRipple {
          0% { transform:scale(1); opacity:0.8; }
          100% { transform:scale(1.8); opacity:0; }
        }
      </style>
    `;
  } else if (m.type === "offender") {
    el.setAttribute("title", m.label);
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
        <div style="
          background:rgba(0,0,0,0.92);color:#ef4444;font-size:9px;font-weight:700;
          letter-spacing:0.06em;padding:2px 6px;border-radius:3px;border:1px solid #ef444450;
          white-space:nowrap;backdrop-filter:blur(4px);margin-bottom:3px;max-width:110px;
          overflow:hidden;text-overflow:ellipsis;text-align:center;
        ">${m.label}</div>
        <div style="
          width:30px;height:30px;background:#ef444425;border-radius:8px;
          display:flex;align-items:center;justify-content:center;
          box-shadow:0 0 10px rgba(239,68,68,0.5),0 2px 6px rgba(0,0,0,0.5);
          border:1.5px solid #ef4444;
        ">
          <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24"
            fill="none" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
        </div>
        <div style="width:1.5px;height:6px;background:#ef4444;opacity:0.5;"></div>
      </div>
    `;
  } else if (m.type === "user") {
    el.innerHTML = `
      <div style="
        width:20px;height:20px;background:white;border-radius:50%;
        border:3px solid #000;box-shadow:0 0 0 2px white,0 4px 12px rgba(0,0,0,0.4);cursor:pointer;
      "></div>
    `;
  } else {
    const color = m.color ?? "#3b82f6";
    el.innerHTML = `
      <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
        <div style="
          padding:4px 10px;background:rgba(0,0,0,0.85);color:${color};font-size:11px;
          font-weight:600;letter-spacing:0.05em;border-radius:4px;border:1px solid ${color};
          white-space:nowrap;backdrop-filter:blur(4px);margin-bottom:4px;
        ">${m.label}</div>
        <div style="
          width:10px;height:10px;background:${color};border-radius:50%;
          border:2px solid white;box-shadow:0 0 8px ${color};
        "></div>
      </div>
    `;
  }

  return el;
}

function buildRouteFeatures(routes: RouteData[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: routes.map((r) => ({
      type: "Feature",
      properties: { color: r.color, id: r.id },
      geometry: {
        type: "LineString",
        coordinates: [r.from, r.to],
      },
    })),
  };
}

export function MapView({
  center,
  zoom = 14,
  markers = [],
  routes = [],
  animate = true,
  crosshairMode = false,
  onMapClick,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const styleLoadedRef = useRef(false);
  const latestRoutesRef = useRef(routes);
  const onMapClickRef = useRef(onMapClick);
  useEffect(() => { onMapClickRef.current = onMapClick; }, [onMapClick]);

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

  // Keep latest routes in a ref so the load callback can read them
  useEffect(() => {
    latestRoutesRef.current = routes;
  });

  // Initialize map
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
      styleLoadedRef.current = true;

      map.addSource("routes", {
        type: "geojson",
        data: buildRouteFeatures(latestRoutesRef.current),
      });

      map.addLayer({
        id: "routes-line",
        type: "line",
        source: "routes",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": ["get", "color"],
          "line-width": 2,
          "line-dasharray": [5, 4],
          "line-opacity": 0.65,
        },
      });

      if (animate) {
        map.flyTo({ center: [center[1], center[0]], zoom, duration: 2500, essential: true });
      } else {
        map.setCenter([center[1], center[0]]);
        map.setZoom(zoom);
      }
    });

    mapRef.current = map;

    return () => {
      styleLoadedRef.current = false;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    markers.forEach((m) => {
      const el = buildMarkerEl(m);
      if (m.onClick) {
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          m.onClick!();
        });
      }
      const marker = new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([m.lng, m.lat])
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [markers]);

  // Update routes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !styleLoadedRef.current) return;

    const source = map.getSource("routes") as maplibregl.GeoJSONSource | undefined;
    if (source) {
      source.setData(buildRouteFeatures(routes));
    }
  }, [routes]);

  // Re-center map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (animate) {
      map.flyTo({ center: [center[1], center[0]], zoom, duration: 2000, essential: true });
    } else {
      map.jumpTo({ center: [center[1], center[0]], zoom });
    }
  }, [center, zoom]);

  // Map click handler — uses ref so it always has latest callback
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const handleClick = (e: maplibregl.MapMouseEvent) => {
      onMapClickRef.current?.(e.lngLat.lat, e.lngLat.lng);
    };

    if (crosshairMode) {
      map.on("click", handleClick);
    } else {
      map.off("click", handleClick);
    }

    return () => { map.off("click", handleClick); };
  }, [crosshairMode]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full"
      style={{ background: "#111", cursor: crosshairMode ? "crosshair" : undefined }}
    />
  );
}
