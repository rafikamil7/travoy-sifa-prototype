import {
  ArrowDown,
  Database,
  Monitor,
  Radio,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import { Badge, Title } from "../components/ui";
export default function About() {
  return (
    <>
      <Title
        eyebrow="SMART INFORMATION FOR ANTICIPATION"
        title="Membantu pengguna mengantisipasi."
        description="Pengembangan konsep fitur Travoy untuk Design Thinking, Jet Roadster Campus Hiring."
      />
      <section className="card about-intro">
        <Badge tone="yellow">SIFA — Concept Prototype</Badge>
        <h2>Informasi yang membantu keputusan sebelum berangkat.</h2>
        <p>
          Cipa Cipana, 38 tahun, menyetir sendiri dari BSD menuju kawasan
          industri Karawang. Informasi pemeliharaan yang diterima lebih awal
          membantunya menilai dampak pada waktu tiba dan menyesuaikan rencana.
        </p>
        <blockquote>
          Bagaimana kita bisa memudahkan akses informasi bagi pengguna terkait
          pemeliharaan jalan tol secara akurat dan real-time?
        </blockquote>
        <p>
          SIFA membantu antisipasi melalui informasi yang akurat, relevan, dan
          terintegrasi. Manfaat terhadap ketepatan waktu dan kepercayaan
          pengguna masih perlu dibuktikan melalui pengujian.
        </p>
      </section>
      <section className="card architecture">
        <h2>Alur sistem yang disimulasikan</h2>
        {[
          {
            icon: Database,
            title: "Data pemeliharaan",
            text: "Jadwal, ruas, kilometer, arah, lajur, durasi, estimasi dampak.",
          },
          {
            icon: Monitor,
            title: "Monitoring & validasi JMTC",
            text: "Operator menyimpan draft, memeriksa data, lalu memvalidasi. CCTV, GPS, dan traffic counting bersifat konseptual.",
          },
          {
            icon: ShieldCheck,
            title: "SIFA data processing",
            text: "Snapshot publik, pencocokan rute dan waktu, estimasi perjalanan, rekomendasi keberangkatan.",
          },
          {
            icon: Smartphone,
            title: "Travoy & DMS",
            text: "Dua kanal menggunakan satu shared application state. Pembaruan antartab melalui BroadcastChannel dan storage event.",
          },
          {
            icon: Users,
            title: "Pengguna jalan",
            text: "Informasi sebelum perjalanan melalui Travoy, lalu konfirmasi melalui DMS dan rambu sementara.",
          },
        ].map(({ icon: Icon, title, text }, i) => (
          <div className="architecture-step" key={title}>
            <span className="architecture-icon">
              <Icon size={23} />
            </span>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
            {i < 4 && <ArrowDown className="architecture-arrow" size={18} />}
          </div>
        ))}
      </section>
      <div className="about-grid">
        <section className="card">
          <Radio size={24} />
          <h2>Batas prototipe</h2>
          <p>
            Tanpa backend, autentikasi operator, data lalu lintas langsung,
            navigasi GPS, atau sinkronisasi lintas perangkat. Data tersimpan di
            browser dan dapat hilang saat data situs dihapus. Mode privat dapat
            membatasi penyimpanan.
          </p>
          <p>
            Peta merupakan skema ilustratif. Estimasi memakai durasi dasar dan
            tambahan simulasi; tidak menentukan rute aktual. Tambahan beberapa
            pekerjaan memakai nilai tertinggi untuk menghindari penghitungan
            antrean berulang.
          </p>
        </section>
        <section className="card">
          <ShieldCheck size={24} />
          <h2>Langkah berikutnya</h2>
          <p>
            Uji pemahaman dan keputusan pengguna, validasi alur pembaruan dengan
            tim terkait, lalu standarkan definisi data dan SOP publikasi sebelum
            mengembangkan integrasi yang lebih luas.
          </p>
          <p>
            Seluruh data pekerjaan adalah simulasi. Prototipe tidak terhubung
            dengan sistem produksi Jasa Marga dan bukan produk resmi yang telah
            beroperasi. Identitas Travoy digunakan sebagai referensi konsep
            pendidikan.
          </p>
        </section>
      </div>
    </>
  );
}
