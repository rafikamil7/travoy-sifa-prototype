import type { AppState, MaintenanceEvent, Trip } from "../types/index.ts";
import { initialState } from "../data/seed.ts";
import { eventErrors } from "../utils/trip.ts";
export const STORE_KEY = "travoy-sifa-v1";
const writer = globalThis.crypto?.randomUUID?.() ?? String(Math.random());
let storageAvailable = true;
export function isState(v: unknown): v is AppState {
  if (!v || typeof v !== "object") return false;
  const s = v as AppState;
  if (
    s.version !== 1 ||
    !Number.isFinite(s.revision) ||
    typeof s.writer !== "string" ||
    !Array.isArray(s.events) ||
    s.events.length > 100 ||
    !s.trip
  )
    return false;
  const validEvent = (e: MaintenanceEvent) =>
    e &&
    typeof e.id === "string" &&
    typeof e.roadSegment === "string" &&
    typeof e.direction === "string" &&
    typeof e.maintenanceType === "string" &&
    typeof e.affectedLane === "string" &&
    typeof e.userRecommendation === "string" &&
    typeof e.startTime === "string" &&
    typeof e.estimatedEndTime === "string" &&
    ["scheduled", "ongoing", "completed"].includes(e.status) &&
    ["unverified", "validated"].includes(e.validationStatus) &&
    ["draft", "published"].includes(e.publicationStatus) &&
    Number.isFinite(e.kilometer) &&
    Number.isFinite(e.estimatedDelay) &&
    Number.isFinite(Date.parse(e.lastUpdated)) &&
    eventErrors(e).length === 0;
  return (
    s.events.every(
      (r) =>
        r &&
        validEvent(r.draft) &&
        (!r.published ||
          (validEvent(r.published) &&
            r.published.validationStatus === "validated" &&
            r.published.publicationStatus === "published")),
    ) &&
    ["BSD", "Bekasi"].includes(s.trip.origin) &&
    ["Karawang", "Bandung"].includes(s.trip.destination) &&
    /^\d{4}-\d{2}-\d{2}$/.test(s.trip.date) &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(s.trip.departure) &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(s.trip.targetArrival) &&
    Number.isFinite(s.trip.buffer) &&
    s.trip.buffer >= 0 &&
    s.trip.buffer <= 60 &&
    ["early", "original", "arrival", "alternative"].includes(s.trip.choice)
  );
}
let state = initialState();
try {
  const raw = localStorage.getItem(STORE_KEY);
  if (raw) {
    const s = JSON.parse(raw);
    if (isState(s)) state = s;
  }
} catch {
  storageAvailable = false;
}
const listeners = new Set<() => void>();
let channel: BroadcastChannel | undefined;
try {
  if (typeof BroadcastChannel !== "undefined")
    channel = new BroadcastChannel(STORE_KEY);
} catch {
  /* storage events still synchronize tabs */
}
function emit() {
  listeners.forEach((fn) => fn());
}
function persist() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    storageAvailable = false;
  }
}
function newer(s: AppState) {
  return (
    s.revision > state.revision ||
    (s.revision === state.revision && s.writer > state.writer)
  );
}
function receive(value: unknown) {
  if (isState(value) && newer(value)) {
    state = value;
    persist();
    emit();
  }
}
if (channel) channel.onmessage = (e) => receive(e.data);
window.addEventListener("storage", (e) => {
  if (e.key === STORE_KEY && e.newValue) {
    try {
      receive(JSON.parse(e.newValue));
    } catch {
      /* ignore corrupt external state */
    }
  }
});
export const store = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  getSnapshot: () => state,
  storageAvailable: () => storageAvailable,
  syncMode: () =>
    channel ? "BroadcastChannel + LocalStorage" : "LocalStorage",
  update(fn: (s: AppState) => AppState) {
    state = {
      ...fn(state),
      revision: Math.max(Date.now(), state.revision + 1),
      writer,
    };
    persist();
    try {
      channel?.postMessage(state);
    } catch {
      /* storage fallback */
    }
    emit();
  },
  saveTrip(patch: Partial<Trip>) {
    this.update((s) => ({ ...s, trip: { ...s.trip, ...patch } }));
  },
  saveDraft(event: MaintenanceEvent) {
    this.update((s) => ({
      ...s,
      events: s.events.some((r) => r.draft.id === event.id)
        ? s.events.map((r) =>
            r.draft.id === event.id
              ? {
                  ...r,
                  draft: {
                    ...event,
                    publicationStatus: "draft",
                    lastUpdated: new Date().toISOString(),
                  },
                }
              : r,
          )
        : [
            ...s.events,
            {
              draft: {
                ...event,
                publicationStatus: "draft",
                lastUpdated: new Date().toISOString(),
              },
            },
          ],
    }));
  },
  publish(event: MaintenanceEvent) {
    if (event.validationStatus !== "validated" || eventErrors(event).length)
      throw new Error("Validasi data sebelum publikasi.");
    const pub = {
      ...event,
      publicationStatus: "published" as const,
      lastUpdated: new Date().toISOString(),
    };
    this.update((s) => ({
      ...s,
      events: s.events.map((r) =>
        r.draft.id === event.id
          ? { draft: { ...pub, publicationStatus: "draft" }, published: pub }
          : r,
      ),
    }));
  },
  reset() {
    this.update(() => initialState());
  },
};
