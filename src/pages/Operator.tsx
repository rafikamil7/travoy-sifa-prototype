import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Database,
  Eye,
  Plus,
  Radio,
  Save,
  Send,
  ShieldCheck,
  Smartphone,
  TriangleAlert,
} from "lucide-react";
import type { MaintenanceEvent, Trip } from "../types";
import { seedEvent } from "../data/seed";
import { store } from "../features/store";
import { useAppState } from "../hooks/useAppState";
import {
  calculateTrip,
  eventErrors,
  timeLabel,
  updatedLabel,
} from "../utils/trip";
import { Badge, EventBadge, EventCard, Title } from "../components/ui";
import DmsBoard from "../components/DmsBoard";
export default function Operator({ trip }: { trip: Trip }) {
  const state = useAppState();
  const [id, setId] = useState(state.events[0].draft.id);
  const saved = state.events.find((e) => e.draft.id === id);
  const [draft, setDraft] = useState<MaintenanceEvent>(
    saved?.draft ?? seedEvent(),
  );
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  useEffect(() => {
    if (saved) {
      setDraft(saved.draft);
      setDirty(false);
    }
  }, [saved?.draft]);
  function edit(patch: Partial<MaintenanceEvent>) {
    setDraft((d) => ({
      ...d,
      ...patch,
      validationStatus: "unverified",
      publicationStatus: "draft",
    }));
    setDirty(true);
    setNotice("");
    setErrors([]);
  }
  function save(validate = false) {
    const problems = eventErrors(draft);
    setErrors(problems);
    if (problems.length) return;
    const next = {
      ...draft,
      validationStatus: validate
        ? ("validated" as const)
        : ("unverified" as const),
    };
    store.saveDraft(next);
    setDirty(false);
    setNotice(
      validate
        ? "Draft telah divalidasi. Siap dipublikasikan."
        : "Draft tersimpan. Kanal publik belum berubah.",
    );
  }
  function publish() {
    const problems = eventErrors(draft);
    if (dirty || draft.validationStatus !== "validated")
      problems.push("Simpan dan validasi perubahan terbaru sebelum publikasi.");
    setErrors(problems);
    if (problems.length) return;
    store.publish(draft);
    setNotice("Informasi dipublikasikan. Travoy dan DMS telah diperbarui.");
  }
  function add() {
    const fresh = {
      ...seedEvent(),
      id: `SIFA-${Date.now()}`,
      validationStatus: "unverified" as const,
      publicationStatus: "draft" as const,
    };
    store.saveDraft(fresh);
    setId(fresh.id);
    setDraft(fresh);
    setDirty(false);
    setNotice("Pekerjaan baru ditambahkan sebagai draft.");
    setErrors([]);
  }
  const published = state.events.flatMap((e) =>
    e.published ? [e.published] : [],
  );
  const selectedPublished = saved?.published;
  const r = calculateTrip(trip, published);
  return (
    <>
      <Title
        eyebrow="JMTC OPERATOR SIMULATOR"
        title="Satu pembaruan. Dua kanal konsisten."
        description="Dashboard demonstrasi, bukan representasi resmi antarmuka JMTC."
        action={
          <button className="button primary" onClick={add}>
            <Plus size={17} />
            Tambah pekerjaan
          </button>
        }
      />
      <div className="operator-metrics">
        <div className="card">
          <Database size={22} />
          <span>
            Pekerjaan tersimpan<strong>{state.events.length}</strong>
          </span>
        </div>
        <div className="card">
          <Radio size={22} />
          <span>
            Snapshot dipublikasikan<strong>{published.length}</strong>
          </span>
        </div>
        <div className="card">
          <ShieldCheck size={22} />
          <span>
            Sinkronisasi browser
            <strong className="small-strong">{store.syncMode()}</strong>
          </span>
        </div>
      </div>
      <div className="operator-layout">
        <section className="card operator-form">
          <div className="section-heading">
            <h2>Kelola pekerjaan</h2>
            <Badge tone={dirty ? "amber" : "gray"}>
              {dirty ? "Perubahan belum disimpan" : "Draft operator"}
            </Badge>
          </div>
          <label>
            <span>Pilih Event ID</span>
            <select
              aria-label="Pilih Event ID"
              value={id}
              onChange={(e) => {
                setId(e.target.value);
                setNotice("");
                setErrors([]);
              }}
            >
              {state.events.map((e) => (
                <option key={e.draft.id}>{e.draft.id}</option>
              ))}
            </select>
          </label>
          <div className="form-grid">
            <label>
              <span>Ruas jalan</span>
              <select
                aria-label="Ruas jalan"
                value={draft.roadSegment}
                onChange={(e) => edit({ roadSegment: e.target.value })}
              >
                <option>Jakarta–Cikampek</option>
                <option>Jagorawi</option>
                <option>JORR</option>
              </select>
            </label>
            <label>
              <span>Kilometer</span>
              <input
                aria-label="Kilometer"
                type="number"
                min="0"
                max="1000"
                step="0.1"
                value={Number.isNaN(draft.kilometer) ? "" : draft.kilometer}
                onChange={(e) =>
                  edit({
                    kilometer:
                      e.target.value === "" ? NaN : Number(e.target.value),
                  })
                }
              />
            </label>
            <label>
              <span>Arah perjalanan</span>
              <select
                aria-label="Arah perjalanan"
                value={draft.direction}
                onChange={(e) => edit({ direction: e.target.value })}
              >
                <option>Cikampek</option>
                <option>Jakarta</option>
                <option>Bogor</option>
              </select>
            </label>
            <label>
              <span>Lajur terdampak</span>
              <select
                aria-label="Lajur terdampak"
                value={draft.affectedLane}
                onChange={(e) => edit({ affectedLane: e.target.value })}
              >
                <option value="kanan">Kanan</option>
                <option value="tengah">Tengah</option>
                <option value="kiri">Kiri</option>
                <option value="bahu jalan">Bahu jalan</option>
              </select>
            </label>
          </div>
          <label>
            <span>Jenis pekerjaan</span>
            <input
              aria-label="Jenis pekerjaan"
              maxLength={100}
              value={draft.maintenanceType}
              onChange={(e) => edit({ maintenanceType: e.target.value })}
            />
          </label>
          <div className="form-grid">
            <label>
              <span>Mulai (WIB)</span>
              <input
                aria-label="Mulai pekerjaan"
                type="datetime-local"
                value={draft.startTime}
                onChange={(e) => edit({ startTime: e.target.value })}
              />
            </label>
            <label>
              <span>Estimasi selesai (WIB)</span>
              <input
                aria-label="Estimasi selesai pekerjaan"
                type="datetime-local"
                value={draft.estimatedEndTime}
                onChange={(e) => edit({ estimatedEndTime: e.target.value })}
              />
            </label>
          </div>
          <label>
            <span>Estimasi tambahan perjalanan (menit)</span>
            <input
              aria-label="Estimasi tambahan perjalanan"
              type="number"
              min="0"
              max="240"
              value={
                Number.isNaN(draft.estimatedDelay) ? "" : draft.estimatedDelay
              }
              onChange={(e) =>
                edit({
                  estimatedDelay:
                    e.target.value === "" ? NaN : Number(e.target.value),
                })
              }
            />
          </label>
          <div className="quick-actions">
            <span>Simulasi cepat:</span>
            <button onClick={() => edit({ estimatedDelay: 20 })}>
              20 menit
            </button>
            <button onClick={() => edit({ estimatedDelay: 35 })}>
              35 menit
            </button>
            <button
              onClick={() => edit({ status: "completed", estimatedDelay: 0 })}
            >
              <Check size={14} />
              Selesai
            </button>
          </div>
          <label>
            <span>Status pekerjaan</span>
            <select
              aria-label="Status pekerjaan"
              value={draft.status}
              onChange={(e) =>
                edit({
                  status: e.target.value as MaintenanceEvent["status"],
                  ...(e.target.value === "completed"
                    ? { estimatedDelay: 0 }
                    : {}),
                })
              }
            >
              <option value="scheduled">Terjadwal</option>
              <option value="ongoing">Sedang berlangsung</option>
              <option value="completed">Selesai</option>
            </select>
          </label>
          <label>
            <span>Panduan pengguna</span>
            <textarea
              aria-label="Panduan pengguna"
              maxLength={300}
              rows={2}
              value={draft.userRecommendation}
              onChange={(e) => edit({ userRecommendation: e.target.value })}
            />
          </label>
          <div className="validation-status">
            <EventBadge event={draft} />
            <span>
              {draft.validationStatus === "validated"
                ? "Validasi simulasi selesai"
                : "Periksa data sebelum publikasi"}
            </span>
          </div>
          <div className="info-note">
            <Eye size={19} />
            <p>
              Validasi manual pada simulator. CCTV, GPS, dan traffic counting
              belum terhubung.
            </p>
          </div>
          {errors.length > 0 && (
            <div className="error-box" role="alert">
              {errors.map((e) => (
                <p key={e}>
                  <TriangleAlert size={16} />
                  {e}
                </p>
              ))}
            </div>
          )}
          {notice && (
            <p className="success-message" role="status">
              <CheckCircle2 size={17} />
              {notice}
            </p>
          )}
          <div className="form-actions">
            <button className="button outline" onClick={() => save()}>
              <Save size={16} />
              Simpan draft
            </button>
            <button className="button outline" onClick={() => save(true)}>
              <ShieldCheck size={16} />
              Validasi data
            </button>
            <button
              className="button primary full"
              onClick={publish}
              disabled={dirty || draft.validationStatus !== "validated"}
            >
              <Send size={17} />
              Publish ke Travoy & DMS
            </button>
          </div>
          <small className="muted">
            Draft terakhir: {updatedLabel(draft.lastUpdated)}
          </small>
        </section>
        <aside className="operator-preview">
          <div className="section-heading">
            <h2>
              <Eye size={18} />
              Preview kanal publik
            </h2>
            <Badge tone="green">Sinkron</Badge>
          </div>
          <p className="muted small-text">
            Preview menampilkan versi yang telah dipublikasikan. Draft tidak
            muncul di kanal pengguna.
          </p>
          <div className="preview-channel">
            <h3>
              <Smartphone size={18} />
              Travoy — rencana {trip.origin} → {trip.destination}
            </h3>
            {selectedPublished ? (
              <>
                <EventCard event={selectedPublished} compact />
                <div className="preview-totals">
                  <span>
                    Total perjalanan
                    <strong data-testid="preview-total">{r.total} menit</strong>
                  </span>
                  <span>
                    Rekomendasi berangkat
                    <strong>{timeLabel(r.recommended)}</strong>
                  </span>
                </div>
              </>
            ) : (
              <div className="empty">Pekerjaan ini belum dipublikasikan.</div>
            )}
          </div>
          <div className="preview-channel">
            <h3>
              <Radio size={18} />
              DMS — pekerjaan terpilih
            </h3>
            <DmsBoard event={selectedPublished} small />
          </div>
          <div className="concept-note">
            <ShieldCheck size={20} />
            <p>
              Buka Travoy atau DMS pada tab lain dengan origin yang sama untuk
              menguji pembaruan otomatis. Sinkronisasi lintas perangkat belum
              tersedia.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
