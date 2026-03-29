import { useQuery, useMutation } from "@tanstack/react-query";

export interface UserChatbotProfile {
  name?: string;
  interests?: string;
  lifeStage?: string;
  vibe?: string;
  culturalBackground?: string;
  passions?: string;
}

export interface AINeighbor {
  id: string;
  name: string;
  age: number;
  match: number;
  desc: string;
  culturalBackground?: string;
  tags?: string[];
  avatar?: string;
  position?: [number, number, number];
}

export interface AIActivity {
  id: string;
  name: string;
  description: string;
  category: string;
  time: string;
  rating: number;
  culturalNote?: string;
  emoji?: string;
}

export interface Neighbor {
  id: string;
  name: string;
  age: number;
  match: number;
  desc: string;
  avatar: string;
  position: [number, number, number];
}

export interface Offender {
  id: string;
  name: string;
  offense: string;
  distance: string;
  riskLevel: "low" | "medium" | "high";
}

export interface Activity {
  id: string;
  name: string;
  description: string;
  time: string;
  rating: number;
  category?: string;
}

export interface Message {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  isOwn: boolean;
  translated?: string;
}

export interface DangerPin {
  id: string;
  lat: number;
  lng: number;
  type: "official" | "user";
  label: string;
  severity: "low" | "medium" | "high";
  timestamp: string;
}

export interface LocalEssential {
  id: string;
  name: string;
  category: string;
  distance: string;
  rating: number;
  address: string;
  open: boolean;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  members: number;
  category: string;
  aiMatch: number;
  events?: number;
}

export interface FeedPost {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  likes: number;
  verified: boolean;
  category?: string;
}

export interface CommunityEvent {
  id: string;
  name: string;
  description: string;
  date: string;
  time: string;
  location: string;
  category: string;
  attendees: number;
  fromActivity?: boolean;
}

export interface AIGroup {
  id: string;
  name: string;
  description: string;
  members: number;
  category: string;
  aiMatch: number;
  events?: number;
  emoji?: string;
  culturalNote?: string;
}

export interface LocalEvent {
  id: string;
  name: string;
  description: string;
  date: string;
  time: string;
  location: string;
  category: string;
  attendees: number;
  price?: string;
  url?: string;
  emoji?: string;
  culturalNote?: string;
  fromActivity?: boolean;
}

export interface AIFeedPost {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  likes: number;
  verified: boolean;
  category?: string;
  emoji?: string;
}

export interface CommunityReport {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  upvotes: number;
  category: string;
  verified: boolean;
}

const MOCK_NEIGHBORS: Neighbor[] = [
  { id: "n1", name: "Sarah Chen", age: 29, match: 94, desc: "Dog lover, coffee enthusiast, remote software engineer", avatar: "/images/avatar-sarah.png", position: [0.5, 0, 0] },
  { id: "n2", name: "Marcus Williams", age: 34, match: 87, desc: "Urban gardener, musician, neighborhood block captain", avatar: "/images/avatar-marcus.png", position: [-0.5, 0.2, 0] },
  { id: "n3", name: "Priya Patel", age: 26, match: 82, desc: "Yoga instructor, foodie, community organizer", avatar: "", position: [0, 0.5, 0.5] },
  { id: "n4", name: "Jordan Lee", age: 31, match: 78, desc: "Cyclist, bookworm, startup founder", avatar: "", position: [0.3, -0.3, 0] },
];

const MOCK_OFFENDERS: Offender[] = [
  { id: "o1", name: "J. Smith", offense: "Theft", distance: "0.3 mi", riskLevel: "medium" },
  { id: "o2", name: "M. Davis", offense: "Assault", distance: "0.6 mi", riskLevel: "high" },
  { id: "o3", name: "R. Garcia", offense: "Fraud", distance: "1.1 mi", riskLevel: "low" },
];

const MOCK_ACTIVITIES: Activity[] = [
  { id: "a1", name: "Riverside Yoga", description: "Sunrise yoga sessions by the waterfront. All levels welcome.", time: "Sat 7:00 AM", rating: 4.8, category: "Wellness" },
  { id: "a2", name: "Community Art Workshop", description: "Weekly collaborative mural painting project.", time: "Sun 2:00 PM", rating: 4.6, category: "Arts" },
  { id: "a3", name: "Farmers Market", description: "Fresh produce, local vendors, live music every weekend.", time: "Sat–Sun 8 AM", rating: 4.9, category: "Food" },
  { id: "a4", name: "Neighborhood Run Club", description: "Casual 5K runs through the park district.", time: "Wed 6:30 AM", rating: 4.7, category: "Fitness" },
  { id: "a5", name: "Book Exchange", description: "Monthly book swap at the community library.", time: "1st Fri 6 PM", rating: 4.5, category: "Education" },
];

const MOCK_DANGER_PINS: DangerPin[] = [
  { id: "d1", lat: 40.7148, lng: -74.002, type: "official", label: "Vehicle Break-ins", severity: "high", timestamp: "2h ago" },
  { id: "d2", lat: 40.711, lng: -74.008, type: "user", label: "Suspicious Activity", severity: "medium", timestamp: "45m ago" },
  { id: "d3", lat: 40.7138, lng: -73.999, type: "official", label: "Road Closure", severity: "low", timestamp: "1d ago" },
];

const MOCK_ESSENTIALS: LocalEssential[] = [
  { id: "e1", name: "St. Mary's Hospital", category: "Hospital", distance: "0.4 mi", rating: 4.3, address: "125 5th Ave", open: true },
  { id: "e2", name: "Corner Market", category: "Grocery", distance: "0.1 mi", rating: 4.6, address: "88 Main St", open: true },
  { id: "e3", name: "City Pharmacy", category: "Pharmacy", distance: "0.2 mi", rating: 4.4, address: "210 Park Rd", open: false },
  { id: "e4", name: "Central Library", category: "Library", distance: "0.5 mi", rating: 4.8, address: "1 Library Pl", open: true },
  { id: "e5", name: "Green Park", category: "Park", distance: "0.3 mi", rating: 4.9, address: "Green Park Dr", open: true },
];

const MOCK_GROUPS: Group[] = [
  { id: "g1", name: "Dog Owners Collective", description: "For pet owners — walks, meetups, tips.", members: 142, category: "Pets", aiMatch: 96, events: 3 },
  { id: "g2", name: "Urban Gardeners", description: "Share seeds, swap produce, plan community gardens.", members: 89, category: "Nature", aiMatch: 88, events: 2 },
  { id: "g3", name: "New Arrivals Support", description: "Helping newcomers settle in, share resources and connect.", members: 214, category: "Community", aiMatch: 91, events: 1 },
  { id: "g4", name: "Remote Workers Hub", description: "Coworking spots, focus sessions, local cafe meetups.", members: 67, category: "Work", aiMatch: 84, events: 2 },
];

const MOCK_FEED: FeedPost[] = [
  { id: "f1", author: "Sarah Chen", content: "Anyone know a good plumber around here? The usual guy retired 🙏", timestamp: "12m ago", likes: 8, verified: true, category: "Help" },
  { id: "f2", author: "Marcus W.", content: "Lost tabby cat near Riverside Park — orange with white paws. Please DM if seen!", timestamp: "1h ago", likes: 23, verified: true, category: "Lost & Found" },
  { id: "f3", author: "Priya P.", content: "Street lights on Elm Ave are out again. Reported to city hall — stay safe tonight!", timestamp: "3h ago", likes: 41, verified: false, category: "Safety" },
  { id: "f4", author: "Jordan L.", content: "Farmers market is INCREDIBLE this weekend — the honey bread lady is back 🍞", timestamp: "5h ago", likes: 19, verified: true, category: "Local Tips" },
];

const MOCK_EVENTS: CommunityEvent[] = [
  { id: "ev1", name: "Riverside Yoga – Community Session", description: "Open to all — free yoga in the park.", date: "Sat Mar 30", time: "7:00 AM", location: "Riverside Park", category: "Wellness", attendees: 34, fromActivity: true },
  { id: "ev2", name: "Spring Block Party", description: "Annual neighborhood block party with live music and food.", date: "Sat Apr 5", time: "2:00 PM", location: "Oak Street", category: "Social", attendees: 120 },
  { id: "ev3", name: "Neighbourhood Clean-Up", description: "Help keep our streets clean — gloves and bags provided.", date: "Sun Apr 6", time: "9:00 AM", location: "Central Park Entry", category: "Civic", attendees: 57 },
  { id: "ev4", name: "Art Mural Unveiling", description: "Community art workshop mural is ready — celebrate!", date: "Fri Apr 11", time: "6:00 PM", location: "Community Center", category: "Arts", attendees: 88, fromActivity: true },
];

const MOCK_REPORTS: CommunityReport[] = [
  { id: "cr1", title: "Broken Streetlight on Elm Ave", description: "Light pole at Elm & 3rd has been out for 2 weeks. Reported to city.", timestamp: "2h ago", upvotes: 34, category: "Infrastructure", verified: false },
  { id: "cr2", title: "Suspicious Van Parked Nightly", description: "White van parks at Oak & Main every night 11pm–3am, then leaves.", timestamp: "6h ago", upvotes: 18, category: "Safety", verified: false },
  { id: "cr3", title: "Noise Complaint – Construction", description: "Weekend construction starting at 6am on Park Ave, no permits visible.", timestamp: "1d ago", upvotes: 52, category: "Noise", verified: true },
];

export function useNeighbors() {
  return useQuery({ queryKey: ["neighbors"], queryFn: async () => { await new Promise((r) => setTimeout(r, 800)); return MOCK_NEIGHBORS; } });
}
export function useOffenders() {
  return useQuery({ queryKey: ["offenders"], queryFn: async () => { await new Promise((r) => setTimeout(r, 600)); return MOCK_OFFENDERS; } });
}
export function useActivities() {
  return useQuery({ queryKey: ["activities"], queryFn: async () => { await new Promise((r) => setTimeout(r, 700)); return MOCK_ACTIVITIES; } });
}
export function useDangerPins() {
  return useQuery({ queryKey: ["dangerPins"], queryFn: async () => { await new Promise((r) => setTimeout(r, 500)); return MOCK_DANGER_PINS; } });
}
export function useLocalEssentials() {
  return useQuery({ queryKey: ["essentials"], queryFn: async () => { await new Promise((r) => setTimeout(r, 600)); return MOCK_ESSENTIALS; } });
}
export function useGroups() {
  return useQuery({ queryKey: ["groups"], queryFn: async () => { await new Promise((r) => setTimeout(r, 700)); return MOCK_GROUPS; } });
}
export function useFeed() {
  return useQuery({ queryKey: ["feed"], queryFn: async () => { await new Promise((r) => setTimeout(r, 500)); return MOCK_FEED; } });
}
export function useEvents() {
  return useQuery({ queryKey: ["events"], queryFn: async () => { await new Promise((r) => setTimeout(r, 600)); return MOCK_EVENTS; } });
}
export function useCommunityReports() {
  return useQuery({ queryKey: ["communityReports"], queryFn: async () => { await new Promise((r) => setTimeout(r, 500)); return MOCK_REPORTS; } });
}
export function useMessages(neighborId: string) {
  return useQuery({
    queryKey: ["messages", neighborId],
    queryFn: async (): Promise<Message[]> => {
      await new Promise((r) => setTimeout(r, 400));
      const n = MOCK_NEIGHBORS.find((x) => x.id === neighborId);
      return [
        { id: "m1", sender: n?.name ?? "Neighbor", content: "Hey! I saw you just moved in — welcome to the neighborhood!", timestamp: "Yesterday 4:32 PM", isOwn: false },
        { id: "m2", sender: "You", content: "Thanks so much! Still finding good coffee spots 😅", timestamp: "Yesterday 4:45 PM", isOwn: true },
        { id: "m3", sender: n?.name ?? "Neighbor", content: "Corner Café on 3rd is amazing. Want to go together sometime?", timestamp: "Yesterday 4:47 PM", isOwn: false, translated: "Café de la Esquina en la 3ra es increíble. ¿Quieres ir juntos?" },
      ];
    },
    enabled: !!neighborId,
  });
}
export function useSendMessage() {
  return useMutation({ mutationFn: async ({ message }: { neighborId: string; message: string }) => { await new Promise((r) => setTimeout(r, 300)); return { success: true, message }; } });
}
export function useReportDanger() {
  return useMutation({ mutationFn: async (r: { label: string; severity: string; lat: number; lng: number }) => { await new Promise((x) => setTimeout(x, 500)); return { success: true, id: `d${Date.now()}`, ...r }; } });
}

export function useAIMatches(profile: UserChatbotProfile | null, location: { lat?: number; lng?: number; displayName?: string } | null) {
  return useQuery({
    queryKey: ["ai-matches", JSON.stringify(profile), location?.displayName],
    queryFn: async (): Promise<AINeighbor[]> => {
      const res = await fetch("/api/ai-matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, location }),
      });
      if (!res.ok) throw new Error("Failed to generate matches");
      const data = await res.json();
      return (data.neighbors ?? []).map((n: AINeighbor, i: number) => ({ ...n, id: n.id ?? `an${i}`, avatar: "" }));
    },
    enabled: !!profile,
    staleTime: 10 * 60 * 1000,
  });
}

export function useAIActivities(profile: UserChatbotProfile | null, location: { lat?: number; lng?: number; displayName?: string } | null) {
  return useQuery({
    queryKey: ["ai-activities", JSON.stringify(profile), location?.displayName],
    queryFn: async (): Promise<AIActivity[]> => {
      const res = await fetch("/api/ai-activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, location }),
      });
      if (!res.ok) throw new Error("Failed to generate activities");
      const data = await res.json();
      return (data.activities ?? []).map((a: AIActivity, i: number) => ({ ...a, id: a.id ?? `aa${i}` }));
    },
    enabled: !!profile,
    staleTime: 10 * 60 * 1000,
  });
}

export function useAIGroups(profile: UserChatbotProfile | null, location: { lat?: number; lng?: number; displayName?: string } | null) {
  return useQuery({
    queryKey: ["ai-groups", JSON.stringify(profile), location?.displayName],
    queryFn: async (): Promise<AIGroup[]> => {
      const res = await fetch("/api/ai-groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, location }),
      });
      if (!res.ok) throw new Error("Failed to generate groups");
      const data = await res.json();
      return (data.groups ?? []).map((g: AIGroup, i: number) => ({ ...g, id: g.id ?? `ag${i}` }));
    },
    enabled: !!profile,
    staleTime: 10 * 60 * 1000,
  });
}

export function useLocalEvents(profile: UserChatbotProfile | null, location: { lat?: number; lng?: number; displayName?: string } | null) {
  return useQuery({
    queryKey: ["local-events", JSON.stringify(profile), location?.displayName],
    queryFn: async (): Promise<LocalEvent[]> => {
      const res = await fetch("/api/local-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, location }),
      });
      if (!res.ok) throw new Error("Failed to fetch local events");
      const data = await res.json();
      return (data.events ?? []).map((e: LocalEvent, i: number) => ({ ...e, id: e.id ?? `le${i}` }));
    },
    enabled: !!profile,
    staleTime: 10 * 60 * 1000,
  });
}

export function useAIFeed(location: { lat?: number; lng?: number; displayName?: string } | null) {
  return useQuery({
    queryKey: ["ai-feed", location?.displayName],
    queryFn: async (): Promise<AIFeedPost[]> => {
      const res = await fetch("/api/ai-feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location }),
      });
      if (!res.ok) throw new Error("Failed to generate feed");
      const data = await res.json();
      return (data.posts ?? []).map((p: AIFeedPost, i: number) => ({ ...p, id: p.id ?? `af${i}` }));
    },
    enabled: !!location,
    staleTime: 5 * 60 * 1000,
  });
}
