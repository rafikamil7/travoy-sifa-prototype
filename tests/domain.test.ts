import test from "node:test";
import assert from "node:assert/strict";
import { initialState } from "../src/data/seed.ts";
import { calculateTrip, eventErrors, timeLabel } from "../src/utils/trip.ts";
import { csvCell, resultsCsv } from "../src/utils/csv.ts";
test("baseline and delay update preserve consistent timing with buffer", () => {
  const s = initialState();
  const e = s.events[0].published!;
  const r = calculateTrip(s.trip, [e]);
  assert.equal(r.total, 100);
  assert.equal(timeLabel(r.recommended), "06.10");
  assert.equal(timeLabel(r.estimatedArrival), "08.10");
  assert.equal(r.lateBy, 10);
  const next = calculateTrip({ ...s.trip, choice: "early" }, [
    { ...e, estimatedDelay: 35 },
  ]);
  assert.equal(next.total, 115);
  assert.equal(timeLabel(next.recommended), "05.55");
  assert.equal(timeLabel(next.selectedArrival), "07.50");
});
test("completed, unpublished, unvalidated, wrong direction and out-of-window events do not add delay", () => {
  const s = initialState();
  const e = s.events[0].published!;
  for (const event of [
    { ...e, status: "completed" as const },
    { ...e, publicationStatus: "draft" as const },
    { ...e, validationStatus: "unverified" as const },
    { ...e, direction: "Jakarta" },
    { ...e, roadSegment: "Jagorawi" },
    { ...e, kilometer: 100 },
    {
      ...e,
      startTime: s.trip.date + "T11:00",
      estimatedEndTime: s.trip.date + "T15:00",
    },
  ])
    assert.equal(calculateTrip(s.trip, [event]).delay, 0);
});
test("adjacent date and other route selections change relevance or base time", () => {
  const s = initialState();
  const e = s.events[0].published!;
  assert.equal(calculateTrip({ ...s.trip, date: "2000-01-01" }, [e]).delay, 0);
  assert.equal(calculateTrip({ ...s.trip, origin: "Bekasi" }, [e]).normal, 45);
  assert.equal(
    calculateTrip({ ...s.trip, destination: "Bandung" }, [e]).normal,
    170,
  );
});
test("invalid event data blocked and day wrapping explained", () => {
  const e = initialState().events[0].draft;
  assert.ok(eventErrors({ ...e, estimatedDelay: NaN }).length);
  assert.ok(eventErrors({ ...e, estimatedEndTime: e.startTime }).length);
  assert.ok(eventErrors({ ...e, kilometer: -1 }).length);
  assert.equal(timeLabel(-5), "23.55 (hari sebelumnya)");
  assert.equal(timeLabel(1445), "00.05 (+1 hari)");
});
test("multiple events use the highest delay rather than double count", () => {
  const s = initialState();
  const e = s.events[0].published!;
  assert.equal(
    calculateTrip(s.trip, [e, { ...e, id: "SECOND", estimatedDelay: 35 }])
      .delay,
    35,
  );
});
test("CSV preserves quotes and protects spreadsheet formula injection", () => {
  assert.equal(csvCell("=1+1"), '"\'=1+1"');
  assert.equal(csvCell('line,"quote"'), '"line,""quote"""');
  assert.equal(csvCell(" +SUM(A1)"), '"\' +SUM(A1)"');
  assert.ok(resultsCsv([]).startsWith('\ufeff"id"'));
});
