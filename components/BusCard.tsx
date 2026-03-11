"use client";

import { Bus, MapPin, Clock, ChevronRight, Wifi, WifiOff } from "lucide-react";
import { CrowdBar } from "./CrowdBar";
import { LastUpdated } from "./LiveClock";

interface BusCardProps {
  bus: {
    bus_number: string;
    route: string;
    direction: string;
    current_stop: string;
    next_stop: string | null;
    eta_minutes: number;
    stops_away: number;
    onboard_now: number;
    onboard_at_stop: number;
    capacity: number;
    crowd_percent: number;
    crowd_color: string;
    last_updated: string;
  };
  targetStop: string;
  onSelect?: () => void;
}

export function BusCard({ bus, targetStop, onSelect }: BusCardProps) {
  const isNearby = bus.eta_minutes <= 5;
  const staleMinutes = Math.floor(
    (Date.now() - new Date(bus.last_updated).getTime()) / 60000
  );
  const isStale = staleMinutes > 5;

  return (
    <div
      onClick={onSelect}
      className="relative rounded-sm border cursor-pointer transition-all duration-200 active:scale-[0.99]"
      style={{
        background: "#111",
        borderColor: isNearby ? "#F59E0B44" : "#2a2a2a",
        boxShadow: isNearby ? "0 0 16px #F59E0B18" : "none",
      }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b" style={{ borderColor: "#1e1e1e" }}>
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center w-9 h-9 rounded-sm border"
            style={{
              background: isNearby ? "#F59E0B22" : "#1a1a1a",
              borderColor: isNearby ? "#F59E0B66" : "#333",
            }}
          >
            <Bus size={16} color={isNearby ? "#F59E0B" : "#888"} />
          </div>
          <div>
            <div className="font-mono text-xs font-bold text-white tracking-widest">{bus.route}</div>
            <div className="font-mono text-[10px] text-zinc-500">{bus.bus_number}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isNearby && (
            <span className="font-mono text-[9px] font-bold text-black bg-amber-500 px-1.5 py-0.5 rounded-sm animate-pulse">
              ARRIVING
            </span>
          )}
          <div className="text-right">
            <div className="font-mono text-xl font-bold" style={{ color: isNearby ? "#F59E0B" : "#fff" }}>
              {bus.eta_minutes === 0 ? "NOW" : `${bus.eta_minutes}m`}
            </div>
            <div className="font-mono text-[9px] text-zinc-600">
              {bus.stops_away === 0 ? "at stop" : `${bus.stops_away} stop${bus.stops_away > 1 ? "s" : ""} away`}
            </div>
          </div>
          <ChevronRight size={14} color="#444" />
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-3 space-y-3">
        <div className="flex items-start gap-2">
          <MapPin size={11} color="#666" className="mt-0.5 shrink-0" />
          <div className="font-mono text-[10px] text-zinc-500 leading-snug">
            <span className="text-zinc-400">At:</span> {bus.current_stop}
            {bus.next_stop && (
              <>
                <span className="mx-1 text-zinc-700">→</span>
                <span>{bus.next_stop}</span>
              </>
            )}
          </div>
        </div>

        <div>
          <div className="font-mono text-[9px] text-zinc-600 mb-1.5 tracking-widest">CROWD NOW</div>
          <CrowdBar onboard={bus.onboard_now} capacity={bus.capacity} size="md" />
        </div>

        <div>
          <div className="font-mono text-[9px] text-zinc-600 mb-1.5 tracking-widest">
            CROWD WHEN ARRIVES AT {targetStop.toUpperCase().slice(0, 20)}
          </div>
          <CrowdBar onboard={bus.onboard_at_stop} capacity={bus.capacity} size="sm" />
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-center gap-1.5">
            {isStale ? <WifiOff size={10} color="#EF4444" /> : <Wifi size={10} color="#10B981" />}
            <LastUpdated iso={bus.last_updated} />
          </div>
          <span
            className="font-mono text-[9px] uppercase tracking-wider"
            style={{ color: bus.direction === "Up" ? "#10B981" : "#F59E0B" }}
          >
            {bus.direction === "Up" ? "↑ Upbound" : "↓ Downbound"}
          </span>
        </div>
      </div>
    </div>
  );
}
