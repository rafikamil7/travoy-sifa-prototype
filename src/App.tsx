import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bell,
  ChevronRight,
  ClipboardCheck,
  Home as HomeIcon,
  Info,
  LayoutDashboard,
  Menu,
  Monitor,
  Navigation,
  Play,
  Radio,
  RotateCcw,
  Route,
  ShieldCheck,
  User,
  Wrench,
  X,
} from "lucide-react";
import type { Page } from "./types";
import { useAppState } from "./hooks/useAppState";
import { store } from "./features/store";
import { calculateTrip, updatedLabel } from "./utils/trip";
import Home from "./pages/Home";
import Planner from "./pages/Planner";
import Alerts from "./pages/Alerts";
import Operator from "./pages/Operator";
import Driving from "./pages/Driving";
import Testing from "./pages/Testing";
import About from "./pages/About";
import Demo from "./features/Demo";
import BeforeScene from "./features/BeforeScene";
import DmsBoard from "./components/DmsBoard";
import { Badge, Modal, Title } from "./components/ui";
const nav = [
  { page: "home", label: "Beranda", icon: HomeIcon },
  { page: "planner", label: "Rencana Perjalanan", icon: Route },
  { page: "alerts", label: "Info Pemeliharaan", icon: Wrench },
  { page: "driving", label: "Mode Perjalanan", icon: Navigation },
  { page: "dms", label: "DMS Simulator", icon: Radio },
  { page: "operator", label: "Dashboard Operator", icon: LayoutDashboard },
  { page: "testing", label: "Prototype Testing", icon: ClipboardCheck },
  { page: "about", label: "Tentang SIFA", icon: Info },
] as const;
function hashPage(): Page {
  const p = location.hash.replace("#/", "");
  return [...nav.map((n) => n.page), "recommendation"].includes(p as Page)
    ? (p as Page)
    : "home";
}
export default function App() {
  const state = useAppState();
  const [page, setPage] = useState<Page>(hashPage);
  const [menu, setMenu] = useState(false);
  const [demo, setDemo] = useState(false);
  const [demoScene, setDemoScene] = useState(0);
  const [service, setService] = useState("");
  const [reset, setReset] = useState(false);
  const [clock, setClock] = useState(new Date());
  useEffect(() => {
    const fn = () => {
      setPage(hashPage());
      setMenu(false);
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("hashchange", fn);
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => {
      window.removeEventListener("hashchange", fn);
      clearInterval(timer);
    };
  }, []);
  function go(p: Page) {
    location.hash = `/${p}`;
    setMenu(false);
  }
  const events = state.events.flatMap((e) =>
    e.published ? [e.published] : [],
  );
  const r = calculateTrip(state.trip, events);
  const active = events
    .filter((e) => e.status !== "completed")
    .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated));
  const dmsEvent =
    active[0] ??
    [...events].sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated))[0];
  const pageTitle =
    page === "recommendation"
      ? "Rekomendasi SIFA"
      : (nav.find((n) => n.page === page)?.label ?? "Beranda");
  function startDemo() {
    store.reset();
    setDemoScene(0);
    setDemo(true);
    go("planner");
  }
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Langsung ke konten
      </a>
      {menu && (
        <div className="sidebar-backdrop" onClick={() => setMenu(false)} />
      )}
      <aside
        className={`sidebar ${menu ? "open" : ""}`}
        aria-label="Navigasi utama"
      >
        <button
          className="brand"
          onClick={() => go("home")}
          aria-label="Travoy Beranda"
        >
          <img
            src={`${import.meta.env.BASE_URL}assets/travoy-logo.png`}
            alt="travoy"
          />
          <span>Teman perjalanan Anda</span>
        </button>
        <button
          className="sidebar-close icon-button"
          aria-label="Tutup menu"
          onClick={() => setMenu(false)}
        >
          <X />
        </button>
        <div className="sidebar-label">TRAVOY × SIFA</div>
        <nav>
          {nav.map(({ page: p, label, icon: Icon }, i) => (
            <div key={p}>
              {i === 4 && (
                <div className="sidebar-label divider">RUANG DEMONSTRASI</div>
              )}
              <a
                href={`#/${p}`}
                onClick={() => setMenu(false)}
                className={
                  page === p || (p === "planner" && page === "recommendation")
                    ? "active"
                    : ""
                }
                aria-current={page === p ? "page" : undefined}
              >
                <Icon size={19} />
                <span>{label}</span>
                {p === "alerts" && r.relevantEvents.length > 0 && (
                  <b>{r.relevantEvents.length}</b>
                )}
              </a>
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <span className="prototype-symbol">
            <ShieldCheck size={23} />
          </span>
          <strong>SIFA</strong>
          <p>
            Smart Information
            <br />
            for Anticipation
          </p>
          <span className="sidebar-prototype">Concept Prototype</span>
          <small>
            Jet Roadster Campus Hiring
            <br />
            Design Thinking • Kelompok 8
          </small>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button menu-button"
              aria-label="Buka menu"
              onClick={() => setMenu(true)}
            >
              <Menu size={23} />
            </button>
            <div className="breadcrumbs">
              <span>Travoy</span>
              <ChevronRight size={15} />
              <strong>{pageTitle}</strong>
            </div>
            <img
              className="mobile-logo"
              src={`${import.meta.env.BASE_URL}assets/travoy-logo.png`}
              alt="Travoy"
            />
          </div>
          <div className="topbar-actions">
            <Badge tone="gray">
              <span className="live-dot" />
              SIFA — Concept Prototype
            </Badge>
            <button className="button demo-start" onClick={startDemo}>
              <Play size={15} fill="currentColor" />
              Start Demo
            </button>
            <button
              className="icon-button notification-button"
              aria-label="Buka notifikasi pemeliharaan"
              onClick={() => go("alerts")}
            >
              <Bell size={21} />
              {r.delay > 0 && <span />}
            </button>
            <span className="top-avatar" aria-label="Persona Cipa Cipana">
              <User size={19} />
            </span>
          </div>
        </header>
        <main
          id="main-content"
          className={demo ? "with-demo" : ""}
          tabIndex={-1}
        >
          <div className="mobile-concept">
            <ShieldCheck size={12} />
            SIFA — Concept Prototype <span>Data simulasi</span>
          </div>
          {!store.storageAvailable() && (
            <div role="status" className="error-box">
              Penyimpanan lokal tidak tersedia. Data bertahan selama sesi ini;
              perubahan dapat hilang setelah halaman ditutup.
            </div>
          )}
          {page === "home" && (
            <Home
              trip={state.trip}
              events={events}
              go={go}
              service={setService}
            />
          )}{" "}
          {demo && demoScene < 2 && (
            <BeforeScene step={demoScene} trip={state.trip} events={events} />
          )}
          {(page === "planner" || page === "recommendation") &&
            !(demo && demoScene < 2) && (
              <Planner
                trip={state.trip}
                events={events}
                go={go}
                recommendation={page === "recommendation"}
              />
            )}{" "}
          {page === "alerts" && (
            <Alerts trip={state.trip} events={events} go={go} />
          )}{" "}
          {page === "driving" && (
            <Driving trip={state.trip} events={events} go={go} />
          )}{" "}
          {page === "operator" && <Operator trip={state.trip} />}{" "}
          {page === "testing" && <Testing />} {page === "about" && <About />}{" "}
          {page === "dms" && (
            <>
              <Title
                eyebrow="DYNAMIC MESSAGE SIGN"
                title="Informasi konsisten, hingga di jalan."
                description="Papan DMS dan rambu sementara berikut adalah simulasi kondisi lapangan."
                action={
                  <a href="#/operator" className="button outline">
                    <Monitor size={17} />
                    Buka operator
                  </a>
                }
              />
              {events.length > 1 && (
                <div className="info-note">
                  <Info size={20} />
                  <p>
                    DMS menampilkan pekerjaan aktif/terjadwal dengan publikasi
                    terbaru; jika semua selesai, menampilkan penyelesaian
                    terbaru.
                  </p>
                </div>
              )}
              <DmsBoard event={dmsEvent} />
              <div className="dms-support">
                <section className="card">
                  <ShieldCheck size={25} />
                  <h2>Selaras dengan Travoy</h2>
                  <p>
                    Lokasi, arah, lajur, status, dan estimasi tambahan berasal
                    dari snapshot publik yang sama. Perubahan draft operator
                    tidak mengubah papan ini.
                  </p>
                </section>
                <section className="card">
                  <Radio size={25} />
                  <h2>Uji pembaruan langsung</h2>
                  <p>
                    Buka dashboard operator pada tab lain. Ubah estimasi 20 → 35
                    menit, validasi, lalu publish. Setelah selesai, publish
                    status Selesai.
                  </p>
                  <a
                    className="text-button"
                    href="#/operator"
                    target="_blank"
                    rel="noopener"
                  >
                    Buka dashboard di tab baru <ArrowRight size={15} />
                  </a>
                </section>
              </div>
            </>
          )}
          <footer className="app-footer">
            <span>
              <ShieldCheck size={13} />
              Data simulasi • Tidak terhubung ke sistem produksi Jasa Marga
            </span>
            <span>
              {new Intl.DateTimeFormat("id-ID", {
                timeZone: "Asia/Jakarta",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
              }).format(clock)}{" "}
              WIB{" "}
              <button className="text-button" onClick={() => setReset(true)}>
                <RotateCcw size={12} />
                Reset Demo
              </button>
            </span>
          </footer>
        </main>
      </div>
      <nav className="bottom-nav" aria-label="Navigasi seluler">
        {[
          { page: "home", label: "Beranda", icon: HomeIcon },
          { page: "planner", label: "Rencana", icon: Route },
          { page: "alerts", label: "SIFA", icon: ShieldCheck },
          { page: "dms", label: "DMS", icon: Radio },
        ].map(({ page: p, label, icon: Icon }) => (
          <a key={p} href={`#/${p}`} className={page === p ? "active" : ""}>
            <Icon size={22} />
            <span>{label}</span>
          </a>
        ))}
        <button onClick={() => setMenu(true)}>
          <Menu size={22} />
          <span>Lainnya</span>
        </button>
      </nav>
      {demo && (
        <Demo
          onSceneChange={setDemoScene}
          go={go}
          onClose={() => setDemo(false)}
          onReset={() => setReset(true)}
        />
      )}{" "}
      {service && (
        <Modal title={service} onClose={() => setService("")}>
          <Badge tone="gray">Layanan Travoy • referensi visual</Badge>
          <p className="mt">
            Menu {service} mengikuti layanan pada referensi beranda Travoy.
            Fokus interaksi prototipe ini adalah informasi pemeliharaan dan
            perencanaan perjalanan SIFA.
          </p>
          <p className="muted">
            Data layanan {service} belum tersedia dalam simulasi ini.
          </p>
          <button
            className="button primary full"
            onClick={() => {
              setService("");
              go("planner");
            }}
          >
            Buka rencana perjalanan <ArrowRight size={17} />
          </button>
        </Modal>
      )}{" "}
      {reset && (
        <Modal title="Reset skenario demo?" onClose={() => setReset(false)}>
          <p>
            Data pekerjaan dan rencana perjalanan akan kembali ke skenario awal:
            KM 39, tambahan 20 menit, berangkat 06.30, target 08.00. Hasil user
            testing tetap tersimpan.
          </p>
          <p className="muted small-text">
            Pembaruan terakhir sesi:{" "}
            {state.events[0] && updatedLabel(state.events[0].draft.lastUpdated)}
          </p>
          <div className="form-actions">
            <button className="button outline" onClick={() => setReset(false)}>
              Batal
            </button>
            <button
              className="button primary"
              onClick={() => {
                store.reset();
                setDemo(false);
                setReset(false);
                go("home");
              }}
            >
              <RotateCcw size={16} />
              Reset Demo
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
