import {
  ArrowRight,
  Check,
  Clock3,
  ShieldCheck,
  TriangleAlert,
  X,
} from "lucide-react";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import type { MaintenanceEvent } from "../types";
import { scheduleLabel, statusLabels, updatedLabel } from "../utils/trip";
export function Badge({
  children,
  tone = "blue",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
export function Title({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-title">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p className="muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function EventBadge({ event }: { event: MaintenanceEvent }) {
  return (
    <Badge
      tone={
        event.validationStatus === "unverified"
          ? "gray"
          : event.status === "completed"
            ? "green"
            : event.status === "scheduled"
              ? "blue"
              : "amber"
      }
    >
      {event.validationStatus === "unverified"
        ? "Belum terverifikasi"
        : statusLabels[event.status]}
    </Badge>
  );
}
export function EventCard({
  event,
  onDetail,
  compact = false,
}: {
  event: MaintenanceEvent;
  onDetail?: () => void;
  compact?: boolean;
}) {
  return (
    <article
      className={`event-card ${event.status === "completed" ? "complete" : ""}`}
    >
      <div className="event-top">
        <span className="icon-box amber">
          <TriangleAlert size={23} />
        </span>
        <EventBadge event={event} />
      </div>
      <p className="eyebrow">
        {event.roadSegment} • Arah {event.direction}
      </p>
      <h3>
        {event.status === "completed"
          ? "Pekerjaan telah selesai"
          : event.maintenanceType}{" "}
        <span className="nowrap">KM {event.kilometer}</span>
      </h3>
      <p>
        {event.status === "completed"
          ? "Lajur dibuka kembali. Tetap ikuti kondisi dan rambu di lapangan."
          : event.status === "scheduled"
            ? `Rencana penutupan lajur ${event.affectedLane}.`
            : `Lajur ${event.affectedLane} ditutup.`}
      </p>
      <div className="event-meta">
        <span>
          <Clock3 size={15} />
          {scheduleLabel(event.startTime)}–
          {scheduleLabel(event.estimatedEndTime)} WIB
        </span>
        <strong>
          {event.status === "completed" ? "+0" : `+${event.estimatedDelay}`}{" "}
          menit
        </strong>
      </div>
      {!compact && (
        <>
          <div className="verified">
            <ShieldCheck size={15} />
            Tervalidasi pada simulator JMTC
          </div>
          <small className="muted">
            Diperbarui {updatedLabel(event.lastUpdated)}
          </small>
        </>
      )}
      {onDetail && (
        <button className="text-button event-link" onClick={onDetail}>
          Lihat detail pemeliharaan <ArrowRight size={17} />
        </button>
      )}
    </article>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <span className="icon-box green">
        <Check />
      </span>
      <h3>Tidak ada pemeliharaan aktif pada rencana ini</h3>
      <p className="muted">{children}</p>
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-header">
        <h2>{title}</h2>
        <button
          className="icon-button"
          aria-label="Tutup dialog"
          onClick={onClose}
        >
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
