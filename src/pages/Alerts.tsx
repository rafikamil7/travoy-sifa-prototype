import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  MapPin,
  ShieldCheck,
  TrafficCone,
} from "lucide-react";
import { useState } from "react";
import type { MaintenanceEvent, Page, Trip } from "../types";
import { calculateTrip, scheduleLabel, updatedLabel } from "../utils/trip";
import {
  Badge,
  Empty,
  EventBadge,
  EventCard,
  Modal,
  Title,
} from "../components/ui";
export default function Alerts({
  events,
  trip,
  go,
}: {
  events: MaintenanceEvent[];
  trip: Trip;
  go: (p: Page) => void;
}) {
  const [filter, setFilter] = useState("route");
  const [selected, setSelected] = useState<MaintenanceEvent>();
  const r = calculateTrip(trip, events);
  const list =
    filter === "route"
      ? r.relevantEvents
      : filter === "completed"
        ? events.filter((e) => e.status === "completed")
        : events.filter((e) => e.status !== "completed");
  const detail = selected
    ? events.find((e) => e.id === selected.id)
    : undefined;
  return (
    <>
      <Title
        eyebrow="INFORMASI PEMELIHARAAN"
        title="Ketahui lebih awal. Antisipasi lebih baik."
        description="Lokasi, status, dan dampak pekerjaan dalam satu informasi."
      />
      <div className="info-note">
        <ShieldCheck size={20} />
        <p>
          Data simulasi yang tampil telah divalidasi dan dipublikasikan pada
          dashboard operator. CCTV, GPS, dan traffic counting adalah sumber
          validasi konseptual.
        </p>
      </div>
      <div className="tabs" role="group" aria-label="Filter pemeliharaan">
        {[
          ["route", "Pada rencana saya"],
          ["all", "Semua aktif / terjadwal"],
          ["completed", "Selesai"],
        ].map(([key, name]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            aria-pressed={filter === key}
            className={filter === key ? "active" : ""}
          >
            {name}
          </button>
        ))}
      </div>
      {filter === "route" && (
        <p className="muted">
          {trip.origin} → {trip.destination} • {trip.date} •{" "}
          {trip.departure.replace(":", ".")} WIB
        </p>
      )}
      <div className="alert-grid">
        {list.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onDetail={() => setSelected(event)}
          />
        ))}
      </div>
      {!list.length && (
        <Empty>
          Informasi selesai tersedia pada tab Selesai. Periksa kembali sebelum
          perjalanan.
        </Empty>
      )}
      {detail && (
        <Modal
          title="Detail pemeliharaan"
          onClose={() => setSelected(undefined)}
        >
          <EventBadge event={detail} />
          <h3 className="detail-title">
            {detail.maintenanceType} KM {detail.kilometer}
          </h3>
          <dl className="detail-list">
            <div>
              <dt>
                <MapPin size={17} />
                Ruas dan arah
              </dt>
              <dd>
                {detail.roadSegment} arah {detail.direction}
              </dd>
            </div>
            <div>
              <dt>
                <TrafficCone size={17} />
                Lajur terdampak
              </dt>
              <dd>
                {detail.status === "completed"
                  ? "Lajur dibuka kembali"
                  : `Lajur ${detail.affectedLane}`}
              </dd>
            </div>
            <div>
              <dt>
                <Clock3 size={17} />
                Jadwal simulasi
              </dt>
              <dd>
                {detail.startTime.slice(0, 10)}
                <br />
                {scheduleLabel(detail.startTime)}–
                {scheduleLabel(detail.estimatedEndTime)} WIB
              </dd>
            </div>
            <div>
              <dt>Tambahan perjalanan</dt>
              <dd>
                {detail.status === "completed" ? 0 : detail.estimatedDelay}{" "}
                menit (estimasi)
              </dd>
            </div>
          </dl>
          <div className="info-note">
            <CheckCircle2 size={20} />
            <p>{detail.userRecommendation}</p>
          </div>
          <p className="verified">
            <ShieldCheck size={16} />
            Tervalidasi di simulator JMTC
          </p>
          <p className="muted small-text">
            {detail.id} • {updatedLabel(detail.lastUpdated)}
          </p>
          <Badge tone="gray">Seluruh informasi merupakan simulasi</Badge>
          <button
            className="button primary full mt"
            onClick={() => go("recommendation")}
          >
            Sesuaikan rencana perjalanan <ArrowRight size={17} />
          </button>
        </Modal>
      )}
    </>
  );
}
