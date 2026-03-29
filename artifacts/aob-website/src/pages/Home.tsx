import { useState, useCallback, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";

import { World } from "@/components/3d/World";
import { WebGLErrorBoundary } from "@/components/WebGLFallback";

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}
import { MapView, MarkerData, RouteData } from "@/components/map/MapView";

import { AuthOverlay } from "@/components/overlays/AuthOverlay";
import { SplashOverlay } from "@/components/overlays/SplashOverlay";
import { ZipInputOverlay } from "@/components/overlays/ZipInputOverlay";
import { ProfileOverlay, type ProfileAnswers } from "@/components/overlays/ProfileOverlay";

import { Dashboard } from "@/components/screens/Dashboard";
import { SafetyNet } from "@/components/screens/SafetyNet";
import { Connect } from "@/components/screens/Connect";
import { Belong } from "@/components/screens/Belong";
import { NeighbourhoodWatch } from "@/components/screens/NeighbourhoodWatch";
import { EditProfile } from "@/components/screens/EditProfile";

import type { GeoLocation } from "@/hooks/use-geocode";

type View = "auth" | "splash" | "signup" | "profile-setup" | "dashboard" | "safety" | "connect" | "belong" | "watch" | "edit-profile";

const DEFAULT_CENTER: [number, number] = [40.7128, -74.006];

interface UserProfile {
  name: string;
  zip: string;
  bio: string;
  interests: string[];
  language: string;
}

type LocParam = { lat: number; lng: number; displayName: string };

// ─── query fetch helpers (shared queryFn logic, matching hook queryKeys exactly) ──
async function fetchAIMatches(profile: object, location: LocParam) {
  const res = await fetch("/api/ai-matches", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile, location }),
  });
  const d = await res.json();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (d.neighbors ?? []).map((n: any, i: number) => ({ ...n, id: n.id ?? `an${i}`, avatar: "" }));
}
async function fetchAIActivities(profile: object, location: LocParam) {
  const res = await fetch("/api/ai-activities", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile, location }),
  });
  const d = await res.json();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (d.activities ?? []).map((a: any, i: number) => ({ ...a, id: a.id ?? `aa${i}` }));
}
async function fetchAIGroups(profile: object, location: LocParam) {
  const res = await fetch("/api/ai-groups", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile, location }),
  });
  const d = await res.json();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (d.groups ?? []).map((g: any, i: number) => ({ ...g, id: g.id ?? `ag${i}` }));
}
async function fetchLocalEvents(profile: object, location: LocParam) {
  const res = await fetch("/api/local-events", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profile, location }),
  });
  const d = await res.json();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (d.events ?? []).map((e: any, i: number) => ({ ...e, id: e.id ?? `le${i}` }));
}
async function fetchAIFeed(location: LocParam) {
  const res = await fetch("/api/ai-feed", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ location }),
  });
  const d = await res.json();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (d.posts ?? []).map((p: any, i: number) => ({ ...p, id: p.id ?? `af${i}` }));
}

export default function Home() {
  const queryClient = useQueryClient();

  const [view, setView] = useState<View>("splash");
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [profile, setProfile] = useState<UserProfile>({
    name: "", zip: "", bio: "", interests: [], language: "English",
  });
  const [chatbotAnswers, setChatbotAnswers] = useState<ProfileAnswers | null>(null);
  const [overlayMarkers, setOverlayMarkers] = useState<MarkerData[]>([]);
  const [overlayRoutes, setOverlayRoutes] = useState<RouteData[]>([]);
  const [crosshairMode, setCrosshairMode] = useState(false);
  const [reportPin, setReportPin] = useState<{ lat: number; lng: number } | null>(null);
  const [activityPin, setActivityPin] = useState<MarkerData | null>(null);
  const mapClickHandlerRef = useRef<((lat: number, lng: number) => void) | null>(null);

  const handleMapOverlay = useCallback((markers: MarkerData[], routes: RouteData[]) => {
    setOverlayMarkers(markers);
    setOverlayRoutes(routes);
  }, []);

  const handleCrosshairMode = useCallback((active: boolean, handler?: (lat: number, lng: number) => void) => {
    setCrosshairMode(active);
    mapClickHandlerRef.current = handler ?? null;
    if (active) setReportPin(null);
  }, []);

  const stableMapClick = useCallback((lat: number, lng: number) => {
    setReportPin({ lat, lng });
    mapClickHandlerRef.current?.(lat, lng);
  }, []);

  // ── Step 1 prefetch: neighbourhood feed starts the second location is known ──
  const prefetchFeed = useCallback((loc: GeoLocation) => {
    const locParam: LocParam = { lat: loc.lat, lng: loc.lng, displayName: loc.displayName };
    queryClient.prefetchQuery({
      queryKey: ["ai-feed", loc.displayName],
      queryFn: () => fetchAIFeed(locParam),
      staleTime: 5 * 60 * 1000,
    });
  }, [queryClient]);

  // ── Step 2 prefetch: everything else fires the second the profile form submits ──
  const prefetchAllAI = useCallback((answers: ProfileAnswers, loc: GeoLocation, name: string) => {
    const profileParam = { ...answers, name };
    const locParam: LocParam = { lat: loc.lat, lng: loc.lng, displayName: loc.displayName };
    const profileKey = JSON.stringify(profileParam);
    const STALE = 10 * 60 * 1000;

    queryClient.prefetchQuery({
      queryKey: ["ai-matches", profileKey, loc.displayName],
      queryFn: () => fetchAIMatches(profileParam, locParam),
      staleTime: STALE,
    });
    queryClient.prefetchQuery({
      queryKey: ["ai-activities", profileKey, loc.displayName],
      queryFn: () => fetchAIActivities(profileParam, locParam),
      staleTime: STALE,
    });
    queryClient.prefetchQuery({
      queryKey: ["ai-groups", profileKey, loc.displayName],
      queryFn: () => fetchAIGroups(profileParam, locParam),
      staleTime: STALE,
    });
    queryClient.prefetchQuery({
      queryKey: ["local-events", profileKey, loc.displayName],
      queryFn: () => fetchLocalEvents(profileParam, locParam),
      staleTime: STALE,
    });
    // Feed might already be running — this is a no-op if cache is fresh
    queryClient.prefetchQuery({
      queryKey: ["ai-feed", loc.displayName],
      queryFn: () => fetchAIFeed(locParam),
      staleTime: 5 * 60 * 1000,
    });
  }, [queryClient]);

  // Derived helpers for child components
  const aiProfile = chatbotAnswers ? { ...chatbotAnswers, name: profile.name } : null;
  const aiLoc = location ? { lat: location.lat, lng: location.lng, displayName: location.displayName } : null;

  const center: [number, number] = location ? [location.lat, location.lng] : DEFAULT_CENTER;

  const isMapView = view === "safety" || view === "connect" || view === "belong" || view === "watch";
  const isStarryView = view === "splash" || view === "auth" || view === "signup" || view === "dashboard" || view === "edit-profile";

  return (
    <div className="relative w-screen h-screen bg-[#0a0a0a] overflow-hidden">

      {isStarryView && (
        <div className="absolute inset-0 z-0">
          <WebGLErrorBoundary>
            <Canvas shadows dpr={[1, 2]}>
              <World step={0} />
            </Canvas>
          </WebGLErrorBoundary>
        </div>
      )}

      {view === "profile-setup" && (
        <div className="absolute inset-0 z-0 bg-[#06060e]" />
      )}

      {isMapView && (
        <div className="absolute inset-0 z-0">
          <MapView
            center={center}
            zoom={view === "safety" ? 15 : 14}
            markers={[
              ...(location ? [{ id: "home", lat: location.lat, lng: location.lng, type: "home" as const, label: profile.zip || "Your Home" }] : []),
              ...overlayMarkers,
              ...(reportPin ? [{ id: "report-pin", lat: reportPin.lat, lng: reportPin.lng, type: "report-pin" as const, label: "Danger Report" }] : []),
              ...(activityPin ? [activityPin] : []),
            ]}
            routes={overlayRoutes}
            animate={true}
            crosshairMode={crosshairMode}
            onMapClick={stableMapClick}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
        </div>
      )}

      <AnimatePresence mode="wait">
        {view === "splash" && <SplashOverlay key="splash" onNext={() => setView("auth")} />}

        {view === "auth" && <AuthOverlay key="auth" onAuth={() => setView("signup")} />}

        {view === "signup" && (
          <ZipInputOverlay
            key="signup"
            onNext={() => setView("profile-setup")}
            onLocation={(loc) => {
              setLocation(loc);
              setProfile((p) => ({ ...p, zip: loc.displayName.split(",")[0].trim() }));
              // ✦ Feed generation starts the second location is confirmed
              prefetchFeed(loc);
            }}
            onName={(n) => setProfile((p) => ({ ...p, name: n }))}
          />
        )}

        {view === "profile-setup" && (
          <ProfileOverlay
            key="profile-setup"
            userName={profile.name}
            onNext={(answers) => {
              setChatbotAnswers(answers);
              setView("dashboard");
              // ✦ All AI queries fire the instant the profile form is submitted
              if (location) {
                prefetchAllAI(answers, location, profile.name);
              }
            }}
          />
        )}

        {view === "dashboard" && (
          <Dashboard
            key="dashboard"
            onNavigate={(layer) => setView(layer === "profile" ? "edit-profile" : layer)}
            userName={profile.name || "Neighbour"}
            zip={profile.zip || location?.displayName.split(",")[0]}
          />
        )}

        {view === "safety" && (
          <SafetyNet
            key="safety"
            onBack={() => { handleMapOverlay([], []); handleCrosshairMode(false); setReportPin(null); setView("dashboard"); }}
            userLocation={location}
            onMapOverlay={handleMapOverlay}
            onCrosshairMode={handleCrosshairMode}
          />
        )}

        {view === "connect" && (
          <Connect
            key="connect"
            onBack={() => { setActivityPin(null); setView("dashboard"); }}
            userProfile={aiProfile}
            userLocation={location}
            onActivityHighlight={setActivityPin}
          />
        )}

        {view === "belong" && (
          <Belong
            key="belong"
            onBack={() => setView("dashboard")}
            userProfile={aiProfile}
            userLocation={aiLoc}
          />
        )}

        {view === "watch" && <NeighbourhoodWatch key="watch" onBack={() => setView("dashboard")} />}

        {view === "edit-profile" && (
          <EditProfile
            key="edit-profile"
            onBack={() => setView("dashboard")}
            profile={profile}
            onSave={(p) => { setProfile(p); setView("dashboard"); }}
          />
        )}
      </AnimatePresence>

      <div className="pointer-events-none absolute inset-0 z-40 opacity-[0.02] bg-[linear-gradient(transparent_50%,rgba(0,0,0,1)_50%)] bg-[length:100%_4px]" />
    </div>
  );
}
