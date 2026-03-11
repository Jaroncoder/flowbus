"use client";

import { useEffect, useState, useCallback } from "react";
import { X, Bus, Clock, Navigation } from "lucide-react";
import { ROUTE_STOPS, etaMinutes, crowdLevel } from "@/lib/routes";
import { CrowdBar } from "@/components/CrowdBar";
import { LastUpdated } from "@/components/LiveClock";

interface BusResult {
  bus_number: string;
  route: string;
  direction: string;
  current_stop: string;
  next_stop: string | null;
  eta_minutes: number;
  stops_away: number;
  onboard_now: number;
  capacity: number;
  crowd_percent: number;
  last_updated: string;
}

interface JourneyStop {
  name: string;
  km: number;
  eta_minutes: number;
  is_current: boolean;
  is_boarding: boolean;
  is_destination: boolean;
  is_passed: boolean;
}

interface JourneyPanelProps {
  bus: BusResult;
  boardingStop: string;
  destination: string;
  onClose: () => void;
}

export default function JourneyPanel({ bus, boardingStop, destination, onClose }: JourneyPanelProps) {
  const [crowdData, setCrowdData] = useState<{ onboard: number; percent: number; label: string; color: string } | null>(null);

  const fetchCrowd = useCallback(async () => {
    try {
      const res = await fetch(`/api/crowd?route=${encodeURIComponent(bus.route)}&bus_number=${encodeURIComponent(bus.bus_number)}`);
      const data = await res.json();
      if (res.ok) setCrowdData({ onboard: data.onboard, percent: data.percent, label: data.label, color: data.color });
    } catch (_) {}
  }, [bus.bus_number, bus.route]);

  useEffect(() => {
    fetchCrowd();
    const i = setInterval(fetchCrowd, 15000);
    return () => clearInterval(i);
  }, [fetchCrowd]);

  const stopsInOrder = bus.direction === "Up" ? ROUTE_STOPS : [...ROUTE_STOPS].reverse();
  const currentIdx = stopsInOrder.findIndex((s) => s.name === bus.current_stop);
  const destIdx = destination ? stopsInOrder.findIndex((s) => s.name === destination) : stopsInOrder.length - 1;

  const allStops: JourneyStop[] = stopsInOrder.map((s, i) => ({
    name: s.name,
    km: s.km,
    eta_minutes: i <= currentIdx ? 0 : etaMinutes(bus.current_stop, s.name),
    is_current: s.name === bus.current_stop,
    is_boarding: s.name === boardingStop,
    is_destination: s.name === destination,
    is_passed: i < currentIdx,
  }));

  const startIdx = Math.max(0, currentIdx - 1);
  const endIdx = destIdx >= 0 ? Math.min(stopsInOrder.length - 1, destIdx + 1) : Math.min(stopsInOrder.length - 1, currentIdx + 8);
  const visibleStops = allStops.slice(startIdx, endIdx + 1);

  const etaToBoarding = etaMinutes(bus.current_stop, boardingStop);
  const etaToDest = destination ? etaMinutes(boardingStop, destination) : null;
  const { color: crowdColor } = crowdLevel(crowdData?.onboard ?? bus.onboard_now);

  return (
    <>
      <div className="absolute inset-0 z-30 bg-black/80" onClick={onClose} />
      <div
        className="absolute bottom-0 left-0 right-0 z-40 border-t animate-fade-up"
        style={{ background: "#0e0e0e", borderColor: "#F59E0B33", maxHeight: "85vh", overflowY: "auto", borderRadius: "8px 8px 0 0" }}
      >
        {/* Header */}
        <div className="sticky top-0 flex items-center justify-between px-4 py-3 border-b z-10" style={{ background: "#0e0e0e", borderColor: "#1e1e1e" }}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center border" style={{ background: "#F59E0B22", borderColor: "#F59E0B44", borderRadius: 2 }}>
              <Bus size={14} color="#F59E0B" />
            </div>
            <div>
              <div className="font-mono text-sm font-bold text-white tracking-widest">{bus.route}</div>
              <div className="font-mono text-[10px] text-zinc-500">{bus.bus_number}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <LastUpdated iso={bus.last_updated} />
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center border hover:border-zinc-500 transition-colors"
              style={{ background: "#1a1a1a", borderColor: "#333", borderRadius: 2 }}
            >
              <X size={13} color="#888" />
            </button>
          </div>
        </div>

        <div className="px-4 py-4 space-y-4">
          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-2">
            <SummaryCard icon={<Clock size={14} color="#F59E0B" />} label="ETA TO YOU" value={etaToBoarding === 0 ? "NOW" : `${etaToBoarding}m`} color="#F59E0B" />
            {etaToDest !== null ? (
              <SummaryCard icon={<Navigation size={14} color="#10B981" />} label="JOURNEY TIME" value={`${etaToDest}m`} color="#10B981" />
            ) : (
              <SummaryCard icon={<Navigation size={14} color="#555" />} label="JOURNEY TIME" value="—" color="#555" />
            )}
            <SummaryCard icon={<Bus size={14} color={crowdColor} />} label="CROWD" value={(crowdData?.label ?? "—").toUpperCase()} color={crowdColor} />
          </div>

          {/* Crowd bar */}
          <div className="p-3 border" style={{ background: "#0a0a0a", borderColor: "#1e1e1e", borderRadius: 2 }}>
            <div className="font-mono text-[9px] text-zinc-600 tracking-widest mb-2">LIVE PASSENGER COUNT</div>
            <CrowdBar onboard={crowdData?.onboard ?? bus.onboard_now} capacity={bus.capacity} size="lg" />
          </div>

          {/* Stop timeline */}
          <div>
            <div className="font-mono text-[9px] text-zinc-600 tracking-widest mb-3">ROUTE TIMELINE</div>
            <div className="relative">
              <div className="absolute left-[22px] top-4 bottom-4 w-px" style={{ background: "#1e1e1e" }} />
              <div className="space-y-0">
                {visibleStops.map((stop) => {
                  const isKey = stop.is_current || stop.is_boarding || stop.is_destination;
                  const dotColor = stop.is_destination ? "#EF4444"
                    : stop.is_boarding ? "#F59E0B"
                    : stop.is_current ? "#10B981"
                    : stop.is_passed ? "#222" : "#444";

                  return (
                    <div key={stop.name} className="relative flex items-start gap-3 py-2 pl-2">
                      <div className="relative z-10 shrink-0 flex items-center justify-center mt-0.5"
                        style={{ width: 14, height: 14, borderRadius: "50%", background: stop.is_passed ? "#111" : dotColor + "33", border: `2px solid ${dotColor}`, marginLeft: 9 }}
                      >
                        {isKey && <div style={{ width: 5, height: 5, borderRadius: "50%", background: dotColor }} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className={`font-mono text-xs ${isKey ? "font-bold" : "font-normal"} ${stop.is_passed ? "text-zinc-700" : "text-zinc-300"}`}>
                            {stop.name}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            {stop.is_current && <span className="font-mono text-[9px] font-bold text-black bg-green-500 px-1.5 py-0.5 rounded-sm">HERE</span>}
                            {stop.is_boarding && !stop.is_current && <span className="font-mono text-[9px] font-bold text-black bg-amber-500 px-1.5 py-0.5 rounded-sm">YOU</span>}
                            {stop.is_destination && <span className="font-mono text-[9px] font-bold text-white bg-red-600 px-1.5 py-0.5 rounded-sm">DEST</span>}
                            {!stop.is_passed && stop.eta_minutes > 0 && <span className="font-mono text-[10px] text-zinc-600">+{stop.eta_minutes}m</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function SummaryCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="p-2.5 border text-center" style={{ background: "#0a0a0a", borderColor: color + "33", borderRadius: 2 }}>
      <div className="flex justify-center mb-1.5">{icon}</div>
      <div className="font-mono text-sm font-bold" style={{ color }}>{value}</div>
      <div className="font-mono text-[8px] text-zinc-600 tracking-wider mt-0.5">{label}</div>
    </div>
  );
}
