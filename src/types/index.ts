export type EventStatus = "scheduled" | "ongoing" | "completed";
export interface MaintenanceEvent {
  id: string;
  roadSegment: string;
  kilometer: number;
  direction: string;
  maintenanceType: string;
  affectedLane: string;
  startTime: string;
  estimatedEndTime: string;
  estimatedDelay: number;
  status: EventStatus;
  validationStatus: "unverified" | "validated";
  publicationStatus: "draft" | "published";
  lastUpdated: string;
  userRecommendation: string;
}
export interface EventRecord {
  draft: MaintenanceEvent;
  published?: MaintenanceEvent;
}
export interface Trip {
  origin: "BSD" | "Bekasi";
  destination: "Karawang" | "Bandung";
  date: string;
  departure: string;
  targetArrival: string;
  buffer: number;
  choice: "early" | "original" | "arrival" | "alternative";
}
export interface AppState {
  version: 1;
  revision: number;
  writer: string;
  events: EventRecord[];
  trip: Trip;
}
export type Page =
  | "home"
  | "planner"
  | "alerts"
  | "recommendation"
  | "driving"
  | "dms"
  | "operator"
  | "testing"
  | "about";
export interface TestResponse {
  id: string;
  recordedAt: string;
  participant: string;
  understanding: string;
  decision: string;
  consistency: string;
  trust: string;
  ease: string;
  decisionSeconds: number;
  feedback: string;
  snapshot: string;
}
