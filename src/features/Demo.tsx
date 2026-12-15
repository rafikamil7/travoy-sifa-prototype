import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  Pause,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import type { Page } from "../types";
import { store } from "./store";
import { Badge } from "../components/ui";
const scenes = [
  {
    title: "Berangkat seperti biasa",
    text: "Tanpa SIFA, Cipa berangkat dari BSD pukul 06.30 untuk rapat di Karawang pukul 08.00. Perjalanan normal diperkirakan 80 menit.",
    time: "06.30",
    page: "planner",
  },
  {
    title: "Pekerjaan baru diketahui di jalan",
    text: "Pemeliharaan KM 39 menutup lajur kanan. Tambahan 20 menit membuat estimasi tiba menjadi 08.10, melewati target rapat.",
    time: "08.10",
    page: "planner",
  },
  {
    title: "Informasi sebelum berangkat",
    text: "Dengan SIFA, Cipa menerima pemberitahuan pekerjaan pada rutenya: lokasi, jadwal, lajur, dan estimasi tambahan waktu.",
    time: "Sebelum berangkat",
    page: "alerts",
  },
  {
    title: "Sesuaikan jam keberangkatan",
    text: "80 + 20 = 100 menit. Dengan buffer 10 menit, SIFA menyarankan berangkat 06.10. Estimasi tiba 07.50 untuk target 08.00.",
    time: "06.10",
    page: "recommendation",
  },
  {
    title: "Satu informasi di sepanjang perjalanan",
    text: "Cipa melihat DMS dan rambu sementara yang konsisten dengan Travoy: KM 39, lajur kanan ditutup, ikuti rambu petugas.",
    time: "Dalam perjalanan",
    page: "dms",
  },
  {
    title: "Lebih siap menghadiri rapat",
    text: "Dalam skenario ini, Cipa tiba pukul 07.50, dengan buffer 10 menit sebelum rapat. Ini hasil perhitungan simulasi, bukan jaminan kedatangan nyata.",
    time: "07.50",
    page: "recommendation",
  },
] as const;
export default function Demo({
  go,
  onClose,
  onReset,
  onSceneChange,
}: {
  go: (p: Page) => void;
  onClose: () => void;
  onReset: () => void;
  onSceneChange: (step: number) => void;
}) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const before = step < 2;
  function show(n: number) {
    setStep(n);
  }
  useEffect(() => {
    store.saveTrip({ choice: step >= 3 ? "early" : "original" });
    go(scenes[step].page);
    onSceneChange(step);
  }, [step]);
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () =>
        setStep((s) => {
          const next = s + 1;
          if (next >= scenes.length) {
            setPlaying(false);
            return s;
          }
          return next;
        }),
      18000,
    );
    return () => clearInterval(timer);
  }, [playing]);
  return (
    <section className="demo-panel" aria-label="Storyboard demo T16">
      <div className="demo-top">
        <Badge tone={before ? "gray" : "green"}>
          {before ? "Before SIFA" : "After SIFA"}
        </Badge>
        <span className="small-text">STORYBOARD T16 • {step + 1} / 6</span>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Tutup demo"
        >
          <X size={18} />
        </button>
      </div>
      <div className="demo-body">
        {before && (
          <img
            className="demo-photo"
            src={`${import.meta.env.BASE_URL}assets/cipa-traffic.jpg`}
            alt="Ilustrasi Cipa menghadapi antrean di lokasi pemeliharaan"
          />
        )}
        <span className="demo-number">0{step + 1}</span>
        <div>
          <h2>{scenes[step].title}</h2>
          <p>{scenes[step].text}</p>
        </div>
        <div className="demo-time">
          <Clock3 size={19} />
          {scenes[step].time}
        </div>
      </div>
      <div className="demo-progress">
        {scenes.map((s, i) => (
          <button
            key={s.title}
            className={i <= step ? "done" : ""}
            aria-label={`Adegan ${i + 1}: ${s.title}`}
            onClick={() => {
              setPlaying(false);
              show(i);
            }}
          >
            {i < step ? <Check size={12} /> : i + 1}
          </button>
        ))}
      </div>
      <div className="demo-actions">
        <div className="tabs small-tabs">
          <button
            className={before ? "active" : ""}
            onClick={() => {
              setPlaying(false);
              show(0);
            }}
          >
            Before SIFA
          </button>
          <button
            className={!before ? "active" : ""}
            onClick={() => {
              setPlaying(false);
              show(2);
            }}
          >
            After SIFA
          </button>
        </div>
        <div>
          <button
            className="icon-button"
            aria-label="Adegan sebelumnya"
            disabled={step === 0}
            onClick={() => show(step - 1)}
          >
            <ArrowLeft size={17} />
          </button>
          <button
            className="button outline"
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}{" "}
            {playing ? "Jeda" : "Putar otomatis"}
          </button>
          <button
            className="icon-button"
            aria-label="Adegan berikutnya"
            disabled={step === 5}
            onClick={() => show(step + 1)}
          >
            <ArrowRight size={17} />
          </button>
          <button className="text-button reset-demo" onClick={onReset}>
            <RotateCcw size={15} />
            Reset Demo
          </button>
        </div>
      </div>
    </section>
  );
}
