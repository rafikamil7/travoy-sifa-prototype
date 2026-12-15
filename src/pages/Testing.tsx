import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Pause,
  Play,
  Timer,
} from "lucide-react";
import type { FormEvent } from "react";
import type { TestResponse } from "../types";
import { Badge, Title } from "../components/ui";
import { downloadCsv } from "../utils/csv";
import { store } from "../features/store";
const KEY = "sifa-testing-v1";
function loadResults(): TestResponse[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v)
      ? v.filter(
          (r) =>
            r &&
            typeof r.id === "string" &&
            typeof r.participant === "string" &&
            Number.isFinite(r.decisionSeconds),
        )
      : [];
  } catch {
    return [];
  }
}
export default function Testing() {
  const [results, setResults] = useState(loadResults);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const started = useRef(0);
  const total = useRef(0);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!running) return;
    const interval = setInterval(
      () =>
        setElapsed(
          Math.floor(
            (total.current + performance.now() - started.current) / 1000,
          ),
        ),
      200,
    );
    return () => clearInterval(interval);
  }, [running]);
  function toggle() {
    if (running) {
      total.current += performance.now() - started.current;
      setElapsed(Math.floor(total.current / 1000));
      setRunning(false);
    } else {
      started.current = performance.now();
      setRunning(true);
    }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (running || elapsed === 0) {
      setNotice(
        "Mulai timer saat skenario dibacakan, lalu hentikan ketika keputusan dibuat.",
      );
      return;
    }
    const data = new FormData(e.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const response: TestResponse = {
      id: crypto.randomUUID(),
      recordedAt: new Date().toISOString(),
      participant: get("participant"),
      understanding: get("understanding"),
      decision: get("decision"),
      consistency: get("consistency"),
      trust: get("trust"),
      ease: get("ease"),
      decisionSeconds: elapsed,
      feedback: get("feedback"),
      snapshot: JSON.stringify(store.getSnapshot()),
    };
    const next = [...results, response];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setResults(next);
      e.currentTarget.reset();
      setElapsed(0);
      total.current = 0;
      setNotice(
        "Jawaban tersimpan lokal. Mulai timer untuk peserta berikutnya.",
      );
    } catch {
      setNotice(
        "Penyimpanan tidak tersedia atau penuh. Jawaban belum tersimpan; salin jawaban sebelum menutup halaman.",
      );
    }
  }
  return (
    <>
      <Title
        eyebrow="PROTOTYPE TESTING • T16"
        title="Uji pemahaman. Dengarkan keputusan."
        description="Catat respons peserta yang sebenarnya. Tidak ada hasil pengujian yang dibuat otomatis."
        action={
          <button
            className="button outline"
            disabled={!results.length}
            onClick={() => downloadCsv(results)}
          >
            <Download size={17} />
            Export CSV ({results.length})
          </button>
        }
      />
      <div className="testing-grid">
        <aside>
          <section className="card testing-scenario">
            <span className="icon-box blue">
              <ClipboardList />
            </span>
            <h2>Skenario untuk peserta</h2>
            <blockquote>
              Anda akan berangkat dari BSD ke Karawang untuk rapat pukul 08.00.
              Sebelum berangkat, Anda melihat pemberitahuan pemeliharaan di
              Travoy. Saat mendekati lokasi, Anda melihat DMS dan rambu
              sementara.
            </blockquote>
            <p className="muted">
              Minta peserta menjelajahi Travoy, memilih tindakan, lalu
              membandingkan informasi di DMS. Hindari memberi petunjuk jawaban.
            </p>
            <Badge tone="gray">Gunakan kode peserta, tanpa data pribadi</Badge>
          </section>
          <section className="card timer-card">
            <Timer size={25} />
            <h2>Waktu pengambilan keputusan</h2>
            <strong aria-live="off">
              {String(Math.floor(elapsed / 60)).padStart(2, "0")}:
              {String(elapsed % 60).padStart(2, "0")}
            </strong>
            <p className="muted">
              Mulai saat skenario dibacakan. Hentikan saat peserta menyebutkan
              tindakan yang dipilih.
            </p>
            <button className="button primary full" onClick={toggle}>
              {running ? <Pause size={17} /> : <Play size={17} />}{" "}
              {running ? "Hentikan timer" : "Mulai timer"}
            </button>
          </section>
        </aside>
        <form className="card testing-form" onSubmit={submit}>
          <h2>Catatan observasi dan jawaban</h2>
          <label>
            <span>Kode peserta</span>
            <input
              name="participant"
              placeholder="Contoh: P01"
              required
              maxLength={40}
            />
          </label>
          <label>
            <span>
              1. Apa yang Anda pahami dari informasi di Travoy? Apa dampaknya
              terhadap perjalanan Anda?
            </span>
            <textarea
              name="understanding"
              required
              rows={3}
              maxLength={3000}
              placeholder="Catat pemahaman peserta dengan kata-katanya sendiri."
            />
          </label>
          <label>
            <span>
              2. Setelah melihat informasi tersebut, apa yang akan Anda lakukan
              sebelum berangkat? Mengapa?
            </span>
            <textarea
              name="decision"
              required
              rows={3}
              maxLength={3000}
              placeholder="Catat keputusan dan alasannya."
            />
          </label>
          <label>
            <span>
              3. Setelah melihat DMS dan rambu sementara, apakah informasinya
              konsisten dengan Travoy? Adakah informasi yang membuat Anda ragu?
            </span>
            <textarea
              name="consistency"
              required
              rows={3}
              maxLength={3000}
              placeholder="Catat kesesuaian dan keraguan peserta."
            />
          </label>
          <div className="form-grid">
            <label>
              <span>Tingkat kepercayaan</span>
              <select name="trust" required defaultValue="">
                <option value="" disabled>
                  Pilih penilaian peserta
                </option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} —{" "}
                    {
                      [
                        "Sangat tidak percaya",
                        "Kurang percaya",
                        "Netral",
                        "Percaya",
                        "Sangat percaya",
                      ][n - 1]
                    }
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>Kemudahan penggunaan</span>
              <select name="ease" required defaultValue="">
                <option value="" disabled>
                  Pilih penilaian peserta
                </option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} —{" "}
                    {
                      [
                        "Sangat sulit",
                        "Sulit",
                        "Netral",
                        "Mudah",
                        "Sangat mudah",
                      ][n - 1]
                    }
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            <span>Feedback dan catatan fasilitator (opsional)</span>
            <textarea name="feedback" rows={3} maxLength={3000} />
          </label>
          <p className="muted small-text">
            Jawaban dan snapshot skenario disimpan hanya pada browser ini.
            Export sebelum berpindah perangkat atau menghapus data browser.
            Reset Demo tidak menghapus hasil uji.
          </p>
          {notice && (
            <p className="success-message" role="status">
              <CheckCircle2 size={18} />
              {notice}
            </p>
          )}
          <button className="button primary full" type="submit">
            Simpan hasil pengujian lokal
          </button>
        </form>
      </div>
    </>
  );
}
