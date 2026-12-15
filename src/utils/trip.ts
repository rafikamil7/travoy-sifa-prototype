import type { MaintenanceEvent, Trip } from "../types/index.ts";
export const statusLabels = {
  scheduled: "Terjadwal",
  ongoing: "Sedang berlangsung",
  completed: "Selesai",
};
export function jakartaDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export function minutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
export function timeLabel(value: number) {
  const day = Math.floor(value / 1440);
  const m = ((value % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}.${String(m % 60).padStart(2, "0")}${day === 0 ? "" : day > 0 ? " (+1 hari)" : " (hari sebelumnya)"}`;
}
export function localTimestamp(value: string) {
  return new Date(`${value}:00+07:00`).getTime();
}
export function relevant(event: MaintenanceEvent, trip: Trip) {
  return (
    event.publicationStatus === "published" &&
    event.validationStatus === "validated" &&
    event.roadSegment === "Jakarta–Cikampek" &&
    event.direction === "Cikampek" &&
    event.kilometer >= (trip.origin === "Bekasi" ? 20 : 0) &&
    event.kilometer <= 72
  );
}
export function calculateTrip(trip: Trip, events: MaintenanceEvent[]) {
  const normal =
    (trip.origin === "Bekasi" ? 45 : 80) +
    (trip.destination === "Bandung" ? 90 : 0);
  const departure = minutes(trip.departure);
  const target = minutes(trip.targetArrival);
  const start = localTimestamp(`${trip.date}T${trip.departure}`);
  const relevantEvents = events.filter(
    (e) =>
      relevant(e, trip) &&
      e.status !== "completed" &&
      localTimestamp(e.startTime) <=
        start + (normal + e.estimatedDelay) * 60000 &&
      localTimestamp(e.estimatedEndTime) > start,
  );
  // For this corridor, use the highest reported delay to avoid double-counting overlapping queues.
  const delay = Math.max(0, ...relevantEvents.map((e) => e.estimatedDelay));
  const total = normal + delay;
  const recommended = target - total - trip.buffer;
  const selectedDeparture = trip.choice === "early" ? recommended : departure;
  return {
    normal,
    delay,
    total,
    departure,
    target,
    recommended,
    plannedArrival: departure + normal,
    estimatedArrival: departure + total,
    selectedDeparture,
    selectedArrival: selectedDeparture + total,
    lateBy: Math.max(0, departure + total - target),
    relevantEvents,
  };
}
export function eventErrors(e: MaintenanceEvent) {
  const errors: string[] = [];
  if (
    !e.id.trim() ||
    !e.roadSegment.trim() ||
    !e.direction.trim() ||
    !e.maintenanceType.trim() ||
    !e.affectedLane.trim() ||
    !e.userRecommendation.trim()
  )
    errors.push("Lengkapi seluruh informasi pekerjaan.");
  if (!Number.isFinite(e.kilometer) || e.kilometer < 0 || e.kilometer > 1000)
    errors.push("Kilometer harus antara 0–1.000.");
  if (
    !Number.isFinite(e.estimatedDelay) ||
    e.estimatedDelay < 0 ||
    e.estimatedDelay > 240
  )
    errors.push("Tambahan waktu harus antara 0–240 menit.");
  if (
    !Number.isFinite(localTimestamp(e.startTime)) ||
    !Number.isFinite(localTimestamp(e.estimatedEndTime)) ||
    localTimestamp(e.startTime) >= localTimestamp(e.estimatedEndTime)
  )
    errors.push("Waktu selesai harus setelah waktu mulai.");
  return errors;
}
export function updatedLabel(value: string) {
  return (
    new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date(value)) + " WIB"
  );
}
export function scheduleLabel(value: string) {
  return value.slice(11, 16).replace(":", ".");
}
