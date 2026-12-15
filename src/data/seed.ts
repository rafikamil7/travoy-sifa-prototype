import type { AppState, MaintenanceEvent } from "../types/index.ts";
import { jakartaDate } from "../utils/trip.ts";
export function seedEvent(): MaintenanceEvent {
  const date = jakartaDate();
  return {
    id: "SIFA-JC-039",
    roadSegment: "Jakarta–Cikampek",
    kilometer: 39,
    direction: "Cikampek",
    maintenanceType: "Pemeliharaan jalan",
    affectedLane: "kanan",
    startTime: `${date}T06:00`,
    estimatedEndTime: `${date}T10:00`,
    estimatedDelay: 20,
    status: "ongoing",
    validationStatus: "validated",
    publicationStatus: "published",
    lastUpdated: new Date().toISOString(),
    userRecommendation:
      "Kurangi kecepatan secara bertahap. Ikuti rambu dan arahan petugas.",
  };
}
export function initialState(): AppState {
  const e = seedEvent();
  return {
    version: 1,
    revision: 0,
    writer: "seed",
    events: [{ draft: { ...e, publicationStatus: "draft" }, published: e }],
    trip: {
      origin: "BSD",
      destination: "Karawang",
      date: jakartaDate(),
      departure: "06:30",
      targetArrival: "08:00",
      buffer: 10,
      choice: "original",
    },
  };
}
