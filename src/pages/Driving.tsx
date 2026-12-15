import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Navigation,
  ShieldCheck,
  TrafficCone,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { MaintenanceEvent, Page, Trip } from "../types";
import { calculateTrip, timeLabel } from "../utils/trip";
import { Badge } from "../components/ui";
export default function Driving({
  events,
  trip,
  go,
}: {
  events: MaintenanceEvent[];
  trip: Trip;
  go: (p: Page) => void;
}) {
  const [started, setStarted] = useState(false);
  const [audio, setAudio] = useState(false);
  const [message, setMessage] = useState("");
  const r = calculateTrip(trip, events);
  const event = r.relevantEvents[0];
  const speech = typeof window.speechSynthesis !== "undefined";
  useEffect(() => {
    if (!started || !audio || !speech) return;
    window.speechSynthesis.cancel();
    const text = event
      ? `Informasi simulasi. Pemeliharaan kilometer ${event.kilometer} arah ${event.direction}. ${event.status === "scheduled" ? "Pekerjaan terjadwal." : `Lajur ${event.affectedLane} ditutup.`} Ikuti rambu dan arahan petugas.`
      : "Informasi simulasi. Tidak ada pemeliharaan aktif pada rencana perjalanan. Tetap ikuti rambu lalu lintas.";
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "id-ID";
    utterance.rate = 0.9;
    utterance.onerror = () =>
      setMessage(
        "Audio tidak tersedia pada perangkat ini. Informasi visual tetap aktif.",
      );
    window.speechSynthesis.speak(utterance);
    return () => window.speechSynthesis.cancel();
  }, [event?.lastUpdated, started, audio, speech]);
  if (!started)
    return (
      <section className="driving-setup card">
        <span className="icon-box blue large">
          <Navigation size={35} />
        </span>
        <h1>Siapkan sebelum berkendara.</h1>
        <p className="muted">
          Mode perjalanan menampilkan informasi singkat dengan teks besar. Mulai
          simulasi saat kendaraan masih berhenti.
        </p>
        <div className="info-note">
          <ShieldCheck size={24} />
          <p>
            Selama berkendara, fokus pada jalan dan ikuti DMS, rambu sementara,
            serta arahan petugas. Jangan mengoperasikan ponsel.
          </p>
        </div>
        <label className="audio-setting">
          <input
            type="checkbox"
            checked={audio}
            disabled={!speech}
            onChange={(e) => setAudio(e.target.checked)}
          />
          <Volume2 size={20} />
          Aktifkan audio alert (opsional)
        </label>
        {!speech && (
          <p className="muted">Browser ini tidak mendukung audio ucapan.</p>
        )}
        <button
          className="button primary full"
          onClick={() => setStarted(true)}
        >
          Mulai simulasi perjalanan <Navigation size={18} />
        </button>
      </section>
    );
  return (
    <section className="driving-mode">
      <div className="driving-heading">
        <Badge tone="yellow">
          <Navigation size={15} />
          MODE PERJALANAN • SIMULASI
        </Badge>
        <span>{audio ? <Volume2 /> : <VolumeX />}</span>
      </div>
      <p className="driving-route">
        {trip.origin} → {trip.destination}
      </p>
      {event ? (
        <>
          <div className="driving-distance">
            KM {event.kilometer}
            <span>arah {event.direction}</span>
          </div>
          <div className="driving-alert">
            <TrafficCone size={45} />
            <h1>
              {event.status === "scheduled"
                ? "Pemeliharaan terjadwal"
                : `Lajur ${event.affectedLane} ditutup`}
            </h1>
            <p>Ikuti rambu dan arahan petugas.</p>
          </div>
          <p className="driving-advice">
            Kurangi kecepatan secara bertahap.
            <br />
            Jaga jarak aman.
          </p>
        </>
      ) : (
        <div className="driving-alert clear">
          <CheckCircle2 size={48} />
          <h1>Tidak ada pekerjaan aktif pada rencana ini.</h1>
          <p>Tetap ikuti rambu dan kondisi di lapangan.</p>
        </div>
      )}
      <div className="driving-eta">
        <div>
          <small>Estimasi tiba</small>
          <strong>{timeLabel(r.selectedArrival)} WIB</strong>
        </div>
        <div>
          <small>Tambahan waktu</small>
          <strong>+{r.delay} menit</strong>
        </div>
      </div>
      {message && <p role="status">{message}</p>}
      <p className="driving-safety">
        <ShieldCheck size={20} />
        Fokus mengemudi. Informasi diperbarui otomatis.
      </p>
      <button
        className="button outline-light"
        onClick={() => {
          setStarted(false);
          go("planner");
        }}
      >
        <ArrowLeft size={17} />
        Akhiri simulasi saat berhenti
      </button>
    </section>
  );
}
