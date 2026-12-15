import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Navigation,
  Route,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import type { MaintenanceEvent, Page, Trip } from "../types";
import { calculateTrip, timeLabel } from "../utils/trip";
import { store } from "../features/store";
import RouteMap from "../components/RouteMap";
import { Badge, Title } from "../components/ui";
export default function Planner({
  trip,
  events,
  go,
  recommendation = false,
}: {
  trip: Trip;
  events: MaintenanceEvent[];
  go: (p: Page) => void;
  recommendation?: boolean;
}) {
  const r = calculateTrip(trip, events);
  return (
    <>
      <Title
        eyebrow="SIFA TRIP PLANNER"
        title={
          recommendation
            ? "Pilih rencana yang paling sesuai."
            : "Mulai dengan rencana perjalanan."
        }
        description="Informasi yang relevan, sebelum Anda berada di jalan."
      />
      <div className="planner-grid">
        <section className="card trip-form">
          <div className="section-heading">
            <h2>Detail perjalanan</h2>
            <Route size={20} />
          </div>
          <div className="origin-destination">
            <label>
              <span>
                <span className="point start" />
                Lokasi awal
              </span>
              <select
                aria-label="Lokasi awal"
                value={trip.origin}
                onChange={(e) =>
                  store.saveTrip({ origin: e.target.value as Trip["origin"] })
                }
              >
                <option>BSD</option>
                <option>Bekasi</option>
              </select>
            </label>
            <label>
              <span>
                <MapPin size={14} />
                Tujuan
              </span>
              <select
                aria-label="Tujuan"
                value={trip.destination}
                onChange={(e) =>
                  store.saveTrip({
                    destination: e.target.value as Trip["destination"],
                  })
                }
              >
                <option>Karawang</option>
                <option>Bandung</option>
              </select>
            </label>
          </div>
          <label>
            <span>
              <CalendarDays size={15} />
              Tanggal perjalanan
            </span>
            <input
              aria-label="Tanggal perjalanan"
              type="date"
              required
              value={trip.date}
              onChange={(e) => {
                if (e.target.value) store.saveTrip({ date: e.target.value });
              }}
            />
          </label>
          <div className="form-grid">
            <label>
              <span>Rencana berangkat</span>
              <input
                aria-label="Rencana berangkat"
                type="time"
                required
                value={trip.departure}
                onChange={(e) => {
                  if (e.target.value)
                    store.saveTrip({ departure: e.target.value });
                }}
              />
            </label>
            <label>
              <span>Target tiba</span>
              <input
                aria-label="Target tiba"
                type="time"
                required
                value={trip.targetArrival}
                onChange={(e) => {
                  if (e.target.value)
                    store.saveTrip({ targetArrival: e.target.value });
                }}
              />
            </label>
          </div>
          <label>
            <span>Buffer persiapan</span>
            <select
              aria-label="Buffer persiapan"
              value={trip.buffer}
              onChange={(e) =>
                store.saveTrip({ buffer: Number(e.target.value) })
              }
            >
              {[0, 10, 15, 30].map((n) => (
                <option value={n} key={n}>
                  {n} menit
                </option>
              ))}
            </select>
          </label>
          <div className="info-note">
            <ShieldCheck size={18} />
            <p>
              Estimasi pada prototipe dihitung dari skenario simulasi, bukan
              kondisi lalu lintas aktual.
            </p>
          </div>
        </section>
        <section className="card route-card">
          <div className="section-heading">
            <h2>
              {trip.origin} → {trip.destination}
            </h2>
            <Badge tone="blue">Rute simulasi</Badge>
          </div>
          <RouteMap
            trip={trip}
            event={r.relevantEvents[0]}
            onDetail={() => go("alerts")}
          />
          <div className="estimate-row">
            <div>
              <span>Perjalanan normal</span>
              <strong>
                {r.normal}
                <small> menit</small>
              </strong>
            </div>
            <span className="math">+</span>
            <div className="delay-number">
              <span>Pemeliharaan</span>
              <strong>
                {r.delay}
                <small> menit</small>
              </strong>
            </div>
            <span className="math">=</span>
            <div>
              <span>Total estimasi</span>
              <strong data-testid="total-estimate">
                {r.total}
                <small> menit</small>
              </strong>
            </div>
          </div>
          {r.delay > 0 ? (
            <button className="route-warning" onClick={() => go("alerts")}>
              <TriangleAlert size={20} />
              <span>
                {r.relevantEvents.length} pekerjaan berdampak pada rute dan
                waktu ini
              </span>
              <ArrowRight size={17} />
            </button>
          ) : (
            <div className="verified">
              <CheckCircle2 size={17} />
              Tidak ada pekerjaan aktif yang relevan dengan rencana ini.
            </div>
          )}
        </section>
      </div>
      <section className="card arrival-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">PAHAMI DAMPAKNYA</p>
            <h2>Apakah Anda masih tiba sesuai rencana?</h2>
          </div>
          <Badge tone={r.lateBy ? "amber" : "green"}>
            {r.lateBy
              ? `Potensi terlambat ${r.lateBy} menit`
              : "Dalam target waktu"}
          </Badge>
        </div>
        <div className="arrival-comparison">
          <div>
            <span className="point start" />
            <p>
              Tanpa tambahan pemeliharaan
              <strong>
                {timeLabel(r.plannedArrival)} <small>WIB</small>
              </strong>
            </p>
          </div>
          <div className={r.lateBy ? "arrival-delayed" : ""}>
            <Clock3 size={19} />
            <p>
              Dengan informasi SIFA
              <strong>
                {timeLabel(r.estimatedArrival)} <small>WIB</small>
              </strong>
            </p>
          </div>
          <div>
            <span className="target-flag" />
            <p>
              Target tiba Anda
              <strong>
                {trip.targetArrival.replace(":", ".")} <small>WIB</small>
              </strong>
            </p>
          </div>
        </div>
        <p className="muted small-text">
          Perbandingan memakai rencana berangkat{" "}
          {trip.departure.replace(":", ".")} WIB. Tambahan waktu adalah
          estimasi, bukan jaminan.
        </p>
      </section>
      <section className="recommendation-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">SMART RECOMMENDATION</p>
            <h2>Antisipasi dengan pilihan Anda.</h2>
          </div>
        </div>
        <div className="recommendation-options">
          {(
            [
              {
                key: "early",
                icon: Navigation,
                title: "Berangkat lebih awal",
                value: `${timeLabel(r.recommended)} WIB`,
                desc: `Estimasi tiba ${timeLabel(r.target - trip.buffer)} • buffer ${trip.buffer} menit`,
                tag: "Disarankan",
              },
              {
                key: "arrival",
                icon: Clock3,
                title: "Sesuaikan waktu tiba",
                value: `${timeLabel(r.estimatedArrival)} WIB`,
                desc: `Berangkat tetap ${trip.departure.replace(":", ".")} • kabari pihak yang menunggu`,
              },
              {
                key: "alternative",
                icon: Route,
                title: "Pertimbangkan rute lain",
                value: "Cek opsi alternatif",
                desc: "Belum ada rute alternatif tervalidasi pada simulasi ini.",
              },
              {
                key: "original",
                icon: MapPin,
                title: "Tetap pada rencana awal",
                value: `${trip.departure.replace(":", ".")} WIB`,
                desc: `Pahami tambahan ${r.delay} menit pada rute Anda.`,
              },
            ] as const
          ).map(({ key, icon: Icon, title, value, desc, ...rest }) => (
            <button
              key={key}
              className={`option-card ${trip.choice === key ? "selected" : ""}`}
              onClick={() => store.saveTrip({ choice: key })}
              aria-pressed={trip.choice === key}
            >
              <div className="option-top">
                <span className="icon-box blue">
                  <Icon size={21} />
                </span>
                {"tag" in rest && <Badge tone="green">{rest.tag}</Badge>}
              </div>
              <h3>{title}</h3>
              <strong>{value}</strong>
              <p>{desc}</p>
              <span className="option-radio">
                {trip.choice === key && <CheckCircle2 size={20} />}
              </span>
            </button>
          ))}
        </div>
        {trip.choice === "alternative" ? (
          <div className="info-note">
            <Route size={20} />
            <p>
              Rute alternatif belum dapat direkomendasikan. Bandingkan kondisi
              dan kelayakan rute melalui sumber resmi sebelum berangkat.
              Estimasi di bawah tetap memakai rute awal.
            </p>
          </div>
        ) : (
          <div className="selected-plan">
            <CheckCircle2 size={22} />
            <p>
              <strong>
                Rencana dipilih: berangkat {timeLabel(r.selectedDeparture)} WIB
              </strong>
              <span>
                Estimasi tiba {timeLabel(r.selectedArrival)} WIB • target{" "}
                {trip.targetArrival.replace(":", ".")} WIB
              </span>
            </p>
            <button className="button primary" onClick={() => go("driving")}>
              Siapkan mode perjalanan <ArrowRight size={17} />
            </button>
          </div>
        )}
      </section>
    </>
  );
}
