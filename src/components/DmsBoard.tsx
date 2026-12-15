import { CheckCircle2, Construction, ShieldCheck } from "lucide-react";
import type { MaintenanceEvent } from "../types";
import { updatedLabel } from "../utils/trip";
export default function DmsBoard({
  event,
  small = false,
}: {
  event?: MaintenanceEvent;
  small?: boolean;
}) {
  return (
    <div className={`dms-scene ${small ? "small" : ""}`}>
      <div className="dms-sky">
        <span className="eyebrow">ROADSIDE INFORMATION</span>
        <span className="badge gray">Simulasi DMS</span>
      </div>
      <div className="gantry">
        <div className="dms-board" data-testid="dms-board" aria-live="polite">
          {!event ? (
            <>
              <p>UTAMAKAN KESELAMATAN</p>
              <p>JAGA JARAK AMAN</p>
              <p>PATUHI RAMBU LALU LINTAS</p>
            </>
          ) : event.status === "completed" ? (
            <>
              <p>
                KM {event.kilometer} ARAH {event.direction.toUpperCase()}
              </p>
              <p>PEKERJAAN SELESAI</p>
              <p>LAJUR DIBUKA KEMBALI</p>
            </>
          ) : event.status === "scheduled" ? (
            <>
              <p>RENCANA PEKERJAAN KM {event.kilometer}</p>
              <p>ARAH {event.direction.toUpperCase()}</p>
              <p>CEK JADWAL DI TRAVOY</p>
            </>
          ) : (
            <>
              <p>
                KM {event.kilometer} ARAH {event.direction.toUpperCase()}
              </p>
              <p>LAJUR {event.affectedLane.toUpperCase()} DITUTUP</p>
              <p>IKUTI RAMBU PETUGAS</p>
              <span className="dms-delay">
                ESTIMASI TAMBAHAN {event.estimatedDelay} MENIT
              </span>
            </>
          )}
        </div>
        <div className="gantry-leg left" />
        <div className="gantry-leg right" />
      </div>
      <div className="road-simulation">
        <div className="road-dashes" />
        {event && event.status !== "completed" && (
          <div className="temporary-sign">
            <Construction size={25} />
            <strong>
              {event.status === "scheduled"
                ? "RENCANA PEKERJAAN"
                : `LAJUR ${event.affectedLane.toUpperCase()}`}
              <br />
              {event.status === "scheduled"
                ? "IKUTI INFORMASI TERKINI"
                : "DITUTUP"}
            </strong>
            <span className="cone" />
            <span className="cone" />
          </div>
        )}
      </div>
      <div className="dms-caption">
        <CheckCircle2 size={17} />
        <span>Travoy & DMS menggunakan snapshot publik yang sama.</span>
      </div>
      {event && (
        <small className="muted dms-updated">
          <ShieldCheck size={13} /> {event.id} •{" "}
          {updatedLabel(event.lastUpdated)}
        </small>
      )}
    </div>
  );
}
