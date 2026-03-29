import { useState, useCallback, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { AnimatePresence } from "framer-motion";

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
import { useAIMatches, useAIActivities, useAIGroups, useLocalEvents, useAIFeed, type UserChatbotProfile } from "@/hooks/use-cyber-data";

type View = "auth" | "splash" | "signup" | "profile-setup" | "dashboard" | "safety" | "connect" | "belong" | "watch" | "edit-profile";

const DEFAULT_CENTER: [number, number] = [40.7128, -74.006];

interface UserProfile {
  name: string;
  zip: string;
  bio: string;
  interests: string[];
  language: string;
}

export default function Home() {
  const [view, setView] = useState<View>("splash");
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    zip: "",
    bio: "",
    interests: [],
    language: "English",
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
    if (active) setReportPin(null); // clear old pin when starting fresh
  }, []);

  const stableMapClick = useCallback((lat: number, lng: number) => {
    setReportPin({ lat, lng }); // immediately highlight the clicked point
    mapClickHandlerRef.current?.(lat, lng);
  }, []);

  // Prefetch AI data in background as soon as profile is ready — so Connect/Belong load instantly
  const aiProfile = chatbotAnswers ? { ...chatbotAnswers, name: profile.name } : null;
  const aiLoc = location ? { lat: location.lat, lng: location.lng, displayName: location.displayName } : null;
  useAIMatches(aiProfile, aiLoc);
  useAIActivities(aiProfile, aiLoc);
  useAIGroups(aiProfile, aiLoc);
  useLocalEvents(aiProfile, aiLoc);
  useAIFeed(aiLoc);

  const center: [number, number] = location
    ? [location.lat, location.lng]
    : DEFAULT_CENTER;

  const isMapView = view === "safety" || view === "connect" || view === "belong" || view === "watch";
  const isStarryView = view === "splash" || view === "auth" || view === "signup" || view === "dashboard" || view === "edit-profile";

  return (
    <div className="relative w-screen h-screen bg-[#0a0a0a] overflow-hidden">

      {/* BACKGROUND LAYER — starry 3D scene */}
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

      {/* BACKGROUND LAYER — map for sub-screens */}
      {isMapView && (
        <div className="absolute inset-0 z-0">
          <MapView
            center={center}
            zoom={view === "safety" ? 15 : 14}
            markers={[
              ...(location ? [{
                id: "home",
                lat: location.lat,
                lng: location.lng,
                type: "home" as const,
                label: profile.zip || "Your Home",
              }] : []),
              ...overlayMarkers,
              ...(reportPin ? [{
                id: "report-pin",
                lat: reportPin.lat,
                lng: reportPin.lng,
                type: "report-pin" as const,
                label: "Danger Report",
              }] : []),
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

      {/* OVERLAY LAYER */}
      <AnimatePresence mode="wait">
        {view === "splash" && (
          <SplashOverlay
            key="splash"
            onNext={() => setView("auth")}
          />
        )}

        {view === "auth" && (
          <AuthOverlay key="auth" onAuth={() => setView("signup")} />
        )}

        {view === "signup" && (
          <ZipInputOverlay
            key="signup"
            onNext={() => setView("profile-setup")}
            onLocation={(loc) => {
              setLocation(loc);
              setProfile((p) => ({ ...p, zip: loc.displayName.split(",")[0].trim() }));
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
            onBack={() => {
              handleMapOverlay([], []);
              handleCrosshairMode(false);
              setReportPin(null);
              setView("dashboard");
            }}
            userLocation={location}
            onMapOverlay={handleMapOverlay}
            onCrosshairMode={handleCrosshairMode}
          />
        )}

        {view === "connect" && (
          <Connect
            key="connect"
            onBack={() => { setActivityPin(null); setView("dashboard"); }}
            userProfile={chatbotAnswers ? { ...chatbotAnswers, name: profile.name } : null}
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

        {view === "watch" && (
          <NeighbourhoodWatch key="watch" onBack={() => setView("dashboard")} />
        )}

        {view === "edit-profile" && (
          <EditProfile
            key="edit-profile"
            onBack={() => setView("dashboard")}
            profile={profile}
            onSave={(p) => { setProfile(p); setView("dashboard"); }}
          />
        )}
      </AnimatePresence>

      {/* Scanline overlay */}
      <div className="pointer-events-none absolute inset-0 z-40 opacity-[0.02] bg-[linear-gradient(transparent_50%,rgba(0,0,0,1)_50%)] bg-[length:100%_4px]" />
    </div>
  );
}
