import { Car, Clock3, TriangleAlert } from "lucide-react";
import type { MaintenanceEvent, Trip } from "../types";
import { calculateTrip, timeLabel } from "../utils/trip";
import { Badge, Title } from "../components/ui";
export default function BeforeScene({
  step,
  trip,
  events,
}: {
  step: number;
  trip: Trip;
  events: MaintenanceEvent[];
}) {
  const r = calculateTrip(trip, events);
  return (
    <>
      <Title
        eyebrow="STORYBOARD T16 • BEFORE SIFA"
        title={
          step === 0
            ? "Cipa berangkat seperti biasa."
            : "Antrean yang tidak sempat diantisipasi."
        }
        description="Perbandingan pengalaman pada skenario simulasi yang sama."
      />
      <section className="card before-scene">
        <div className="before-content">
          <Badge tone={step === 0 ? "blue" : "amber"}>
            {step === 0
              ? "Adegan 1 • sebelum perjalanan"
              : "Adegan 2 • sudah di jalan tol"}
          </Badge>
          <span className={`icon-box large ${step === 0 ? "blue" : "amber"}`}>
            {step === 0 ? <Car size={36} /> : <TriangleAlert size={36} />}
          </span>
          <h2>
            {trip.origin} → {trip.destination}
          </h2>
          <p>
            {step === 0
              ? "Cipa belum menerima informasi pemeliharaan. Ia mengandalkan kebiasaan perjalanan untuk menghadiri rapat."
              : "Lajur kanan ditutup karena pemeliharaan. Cipa baru mengetahui pekerjaan ketika sudah berada di ruas dan pilihan tindakannya terbatas."}
          </p>
          <div className="before-stats">
            <div>
              <small>Berangkat</small>
              <strong>{trip.departure.replace(":", ".")}</strong>
            </div>
            <div>
              <small>
                {step === 0 ? "Perkiraan normal" : "Estimasi setelah antrean"}
              </small>
              <strong>
                {timeLabel(step === 0 ? r.plannedArrival : r.estimatedArrival)}
              </strong>
            </div>
            <div>
              <small>Target rapat</small>
              <strong>{trip.targetArrival.replace(":", ".")}</strong>
            </div>
          </div>
          {step === 1 && (
            <div className="info-note">
              <Clock3 size={21} />
              <p>
                Tambahan {r.delay} menit membuat estimasi tiba melewati target{" "}
                {r.lateBy} menit. Informasi baru diketahui setelah kesempatan
                menyesuaikan jam berangkat terlewat.
              </p>
            </div>
          )}
          <p className="muted small-text">
            Lanjutkan adegan atau pilih After SIFA pada panel demo untuk melihat
            perubahan pengalaman.
          </p>
        </div>
        {step === 1 ? (
          <img
            className="before-image"
            src={`${import.meta.env.BASE_URL}assets/cipa-traffic.jpg`}
            alt="Ilustrasi Cipa terjebak antrean akibat pekerjaan pemeliharaan"
          />
        ) : (
          <div className="before-clock">
            <Clock3 size={90} />
            <strong>{trip.departure.replace(":", ".")}</strong>
            <span>Waktunya berangkat</span>
          </div>
        )}
      </section>
    </>
  );
}
