import { useState } from "react";
import { Crosshair, Minus, Plus, TriangleAlert } from "lucide-react";
import type { MaintenanceEvent, Trip } from "../types";
export default function RouteMap({
  trip,
  event,
  onDetail,
}: {
  trip: Trip;
  event?: MaintenanceEvent;
  onDetail: () => void;
}) {
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState(false);
  return (
    <div className="route-map">
      <div className="map-label">
        <span className="live-dot" />
        Peta skematik • simulasi
      </div>
      <svg
        viewBox="0 0 720 400"
        role="img"
        aria-label={`Skema rute ${trip.origin} ke ${trip.destination}, melalui Jakarta–Cikampek`}
      >
        <defs>
          <pattern
            id="blocks"
            width="100"
            height="100"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-20)"
          >
            <rect width="100" height="100" fill="#edf1ed" />
            <rect x="8" y="8" width="38" height="34" rx="6" fill="#e3e9e2" />
            <rect x="54" y="8" width="38" height="84" rx="6" fill="#e6ebe4" />
            <path d="M0 50H50M50 0V100" stroke="#fff" strokeWidth="8" />
          </pattern>
        </defs>
        <rect width="720" height="400" fill="url(#blocks)" />
        <g
          style={{
            transform: `translate(360px, 200px) scale(${zoom}) translate(-360px, -200px)`,
            transition: "transform .25s",
          }}
        >
          <path d="M0 65Q180 145 260 70T720 75V0H0Z" fill="#cce9f4" />
          <path
            d="M520 0Q480 110 550 200T560 400"
            stroke="#cce9f4"
            strokeWidth="14"
            fill="none"
          />
          <path
            d="M-20 330L185 240L250 180L365 220L470 180L555 235L740 290"
            stroke="white"
            strokeWidth="28"
            fill="none"
          />
          <path
            d="M55 400L185 240L195 100M365 220L340 400M555 235L620 100"
            stroke="white"
            strokeWidth="17"
            fill="none"
          />
          <path
            d="M80 330L185 240L250 180L365 220L470 180L555 235L645 240"
            stroke="#bdc9ee"
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M80 330L185 240L250 180L365 220L470 180L555 235L645 240"
            stroke="#234ace"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {event && (
            <path
              d="M420 198L470 180L505 202"
              stroke="#e8991b"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />
          )}
          <g fill="#718073" fontSize="13" fontFamily="Arial,sans-serif">
            <text x="265" y="115">
              JAKARTA
            </text>
            <text x="310" y="310">
              BEKASI
            </text>
            <text x="570" y="325">
              KARAWANG
            </text>
            <text x="80" y="190">
              TANGERANG SELATAN
            </text>
            <text x="440" y="100" fill="#6f9aaa">
              Laut Jawa
            </text>
          </g>
          <circle
            cx="80"
            cy="330"
            r="12"
            fill="#254bd1"
            stroke="white"
            strokeWidth="5"
          />
          <circle
            cx="645"
            cy="240"
            r="12"
            fill="#254bd1"
            stroke="white"
            strokeWidth="5"
          />
          <g fill="#17253f" fontSize="15" fontWeight="bold">
            <text x="45" y="365">
              {trip.origin}
            </text>
            <text x="586" y="276">
              {trip.destination}
            </text>
          </g>
          <rect x="260" y="189" width="110" height="25" rx="6" fill="white" />
          <text x="274" y="206" fill="#2944a0" fontSize="11">
            Jakarta–Cikampek
          </text>
          {event && (
            <g
              onClick={() => setSelected((v) => !v)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected((v) => !v);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Lihat pemeliharaan KM ${event.kilometer}`}
              className="map-marker"
            >
              <circle
                cx="470"
                cy="180"
                r="27"
                fill="#ffcc36"
                stroke="white"
                strokeWidth="5"
              />
              <path d="M470 164L484 188H456Z" fill="#9b5e05" />
              <path
                d="M470 171V179M470 182V184"
                stroke="white"
                strokeWidth="2.5"
              />
              <rect
                x="425"
                y="126"
                width="90"
                height="27"
                rx="8"
                fill="white"
              />
              <text
                x="443"
                y="144"
                fontSize="13"
                fontWeight="bold"
                fill="#5c3c06"
              >
                KM {event.kilometer}
              </text>
            </g>
          )}
        </g>
      </svg>
      <div className="map-controls">
        <button
          aria-label="Perbesar peta"
          onClick={() => setZoom((z) => Math.min(1.8, z + 0.2))}
        >
          <Plus size={18} />
        </button>
        <button
          aria-label="Perkecil peta"
          onClick={() => setZoom((z) => Math.max(0.8, z - 0.2))}
        >
          <Minus size={18} />
        </button>
        <button
          aria-label="Reset tampilan peta"
          onClick={() => {
            setZoom(1);
            setSelected(false);
          }}
        >
          <Crosshair size={18} />
        </button>
      </div>
      {selected && event && (
        <button className="map-popup" onClick={onDetail}>
          <TriangleAlert size={18} />
          <span>
            KM {event.kilometer} • +{event.estimatedDelay} menit
            <br />
            <small>Buka detail pemeliharaan</small>
          </span>
        </button>
      )}
      <div className="map-legend">
        <i className="route-line" />
        Rute perjalanan <i className="route-line warning" />
        Area pekerjaan
      </div>
    </div>
  );
}
