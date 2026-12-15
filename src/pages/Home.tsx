import {
  ArrowDown,
  ArrowRight,
  Bell,
  Camera,
  Car,
  Clock3,
  Coffee,
  FileText,
  Map,
  MapPin,
  Navigation,
  Route,
  ShieldCheck,
  Truck,
  Wallet,
  Wrench,
} from "lucide-react";
import type { MaintenanceEvent, Page, Trip } from "../types";
import { calculateTrip, timeLabel } from "../utils/trip";
import { Badge, Empty, EventCard } from "../components/ui";
import RouteMap from "../components/RouteMap";
const services = [
  { name: "CCTV", icon: Camera },
  { name: "Travoy Go", icon: Car },
  { name: "Digital Receipt", icon: FileText },
  { name: "Tarif Tol", icon: Wallet },
  { name: "Travoy Pay", icon: Wallet },
  { name: "Rest Area", icon: Coffee },
  { name: "Peta Tol", icon: Map },
  { name: "Derek", icon: Truck },
];
export default function Home({
  trip,
  events,
  go,
  service,
}: {
  trip: Trip;
  events: MaintenanceEvent[];
  go: (p: Page) => void;
  service: (s: string) => void;
}) {
  const result = calculateTrip(trip, events);
  const event = result.relevantEvents[0];
  return (
    <>
      <section className="home-hero">
        <div className="hero-lines" />
        <div className="hero-content">
          <div className="hero-greeting">
            <span className="avatar">CC</span>
            <span>
              Selamat pagi,
              <br />
              <strong>Cipa Cipana</strong>
            </span>
          </div>
          <Badge tone="yellow">
            <ShieldCheck size={13} /> SIFA hadir di Travoy
          </Badge>
          <h1>
            Perjalanan terencana.
            <br />
            Lebih siap di jalan.
          </h1>
          <p>
            Kenali pemeliharaan di rute Anda,
            <br className="mobile-only" /> antisipasi sebelum berangkat.
          </p>
          <button className="button yellow" onClick={() => go("planner")}>
            Rencanakan perjalanan <ArrowRight size={18} />
          </button>
        </div>
        <div className="hero-illustration" aria-hidden="true">
          <div className="hero-orbit" />
          <div className="hero-road">
            <div />
            <div />
          </div>
          <span className="floating-pin">
            <MapPin size={42} />
          </span>
          <span className="floating-car">
            <Car size={65} />
          </span>
          <span className="floating-clock">
            <Clock3 size={25} />
            <strong>08.00</strong>
            <small>Siap untuk hari Anda</small>
          </span>
        </div>
      </section>
      <button className="traffic-strip" onClick={() => go("alerts")}>
        <span>
          <span className="live-dot" />
          <strong>Traffic Info</strong>
          <span className="traffic-copy">
            {event
              ? `Pemeliharaan KM ${event.kilometer} • tambahan ${result.delay} menit`
              : "Informasi perjalanan terbaru tersedia"}
          </span>
        </span>
        <ArrowRight size={19} />
      </button>
      <div className="home-grid">
        <div className="home-main">
          <section className="card services-card">
            <div className="section-heading">
              <h2>Top Services</h2>
              <span className="muted small-text">Teman perjalanan Anda</span>
            </div>
            <div className="services">
              {services.map(({ name, icon: Icon }) => (
                <button
                  key={name}
                  onClick={() =>
                    name === "Peta Tol" ? go("planner") : service(name)
                  }
                >
                  <span className="service-circle">
                    <Icon size={26} />
                  </span>
                  <span>{name}</span>
                </button>
              ))}
            </div>
            <button className="sifa-shortcut" onClick={() => go("alerts")}>
              <span className="icon-box blue">
                <Wrench size={22} />
              </span>
              <span>
                <strong>SIFA</strong>
                <small>Informasi pemeliharaan untuk rute Anda</small>
              </span>
              <Badge tone="yellow">Baru</Badge>
              <ArrowRight size={18} />
            </button>
          </section>
          <section className="card journey-card">
            <div className="section-heading">
              <div>
                <p className="eyebrow">PERJALANAN ANDA</p>
                <h2>
                  {trip.origin} <span className="muted">→</span>{" "}
                  {trip.destination}
                </h2>
              </div>
              <button className="text-button" onClick={() => go("planner")}>
                Ubah <ArrowRight size={15} />
              </button>
            </div>
            <RouteMap trip={trip} event={event} onDetail={() => go("alerts")} />
            <div className="journey-summary">
              <div>
                <small>Estimasi perjalanan</small>
                <strong>
                  {result.total} <span>menit</span>
                </strong>
              </div>
              <div>
                <small>Target tiba</small>
                <strong>
                  {trip.targetArrival.replace(":", ".")} <span>WIB</span>
                </strong>
              </div>
              <span className="route-badge">
                <Route size={17} /> Via Jakarta–Cikampek
              </span>
            </div>
            <button
              className="button outline full"
              onClick={() => go("recommendation")}
            >
              Lihat rekomendasi SIFA <ArrowRight size={17} />
            </button>
          </section>
        </div>
        <aside className="home-aside">
          <div className="section-heading">
            <h2>Info untuk Anda</h2>
            <Bell size={18} />
          </div>
          {event ? (
            <EventCard event={event} onDetail={() => go("alerts")} />
          ) : (
            <Empty>Periksa kembali informasi sebelum berangkat.</Empty>
          )}
          <section className="recommendation-teaser">
            <span className="icon-box white">
              <Navigation size={23} />
            </span>
            <p className="eyebrow">BERANGKAT LEBIH SIAP</p>
            <h2>
              {timeLabel(result.recommended)} <span>WIB</span>
            </h2>
            <p>
              Rekomendasi berangkat agar tiba sebelum{" "}
              {trip.targetArrival.replace(":", ".")} dengan buffer {trip.buffer}{" "}
              menit.
            </p>
            <button
              className="text-button"
              onClick={() => go("recommendation")}
            >
              Atur rencana saya <ArrowRight size={17} />
            </button>
          </section>
          <div className="concept-note">
            <ShieldCheck size={19} />
            <p>
              <strong>Informasi simulasi</strong>
              <br />
              SIFA membantu antisipasi. Estimasi waktu dapat berubah mengikuti
              kondisi jalan.
            </p>
          </div>
        </aside>
      </div>
      <div className="home-footer">
        <span>Kenali informasi. Sesuaikan rencana. Tetap aman.</span>
        <button className="text-button" onClick={() => go("about")}>
          Mengenal SIFA <ArrowDown size={15} />
        </button>
      </div>
    </>
  );
}
