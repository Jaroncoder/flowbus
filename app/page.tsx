"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Navigation, RefreshCw, Bus, AlertCircle,
  Locate, Clock, X
} from "lucide-react";
import { STOP_NAMES } from "@/lib/routes";
import { BusCard } from "@/components/BusCard";
import { StopSelector } from "@/components/StopSelector";
import { LiveClock } from "@/components/LiveClock";
import JourneyPanel from "./journey-panel";
import { useRealtimeUpdates } from "@/hooks/useRealtimeUpdates";

interface BusResult {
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
  crowd_at_stop_percent: number;
  crowd_label: string;
  crowd_color: string;
  last_updated: string;
}

export default function Home() {
  const [myStop, setMyStop] = useState("");
  const [destination, setDestination] = useState("");
  const [buses, setBuses] = useState<BusResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastFetch, setLastFetch] = useState<Date | null>(null);
  const [selectedBus, setSelectedBus] = useState<BusResult | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchBuses = useCallback(async (stop: string) => {
    if (!stop) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/buses?stop=${encodeURIComponent(stop)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch buses");
      setBuses(data.buses || []);
      setLastFetch(new Date());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useRealtimeUpdates(() => {
    if (myStop) fetchBuses(myStop);
  });

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (autoRefresh && myStop) {
      intervalRef.current = setInterval(() => fetchBuses(myStop), 15000);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [autoRefresh, myStop, fetchBuses]);

  useEffect(() => {
    if (myStop) fetchBuses(myStop);
    else setBuses([]);
  }, [myStop, fetchBuses]);

  const filteredBuses =
    destination
      ? buses.filter((b) => {
          const myIdx = STOP_NAMES.indexOf(myStop);
          const destIdx = STOP_NAMES.indexOf(destination);
          if (b.direction === "Up") return destIdx > myIdx;
          return destIdx < myIdx;
        })
      : buses;

  return (
    <div className="min-h-screen bg-[#050505] flex items-start justify-center py-5">
      <div
        className="w-full relative overflow-hidden"
        style={{
          maxWidth: 440,
          background: "#0e0e0e",
          border: "1px solid #1e1e1e",
          minHeight: "100vh",
          boxShadow: "0 0 40px #F59E0B12, 0 20px 60px rgba(0,0,0,0.8)",
        }}
      >
        <div className="scanline absolute inset-0 z-10 pointer-events-none" />

        <div
          className="flex items-center justify-between px-4 py-2 border-b z-20 relative"
          style={{ background: "#000", borderColor: "#F59E0B22" }}
        >
          <span className="font-mono text-[10px] text-zinc-600 tracking-wider">FLOW BUS · PASSENGER</span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setAutoRefresh((a) => !a)}
              className="font-mono text-[9px] px-1.5 py-0.5 rounded-sm border transition-colors"
              style={{
                color: autoRefresh ? "#10B981" : "#555",
                borderColor: autoRefresh ? "#10B98144" : "#333",
                background: autoRefresh ? "#052e1644" : "transparent",
              }}
            >
              {autoRefresh ? "● LIVE" : "○ PAUSED"}
            </button>
            <LiveClock />
          </div>
        </div>

        <div className="px-4 pt-5 pb-4 border-b z-20 relative" style={{ background: "#080808", borderColor: "#1a1a1a" }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 flex items-center justify-center border" style={{ background: "#F59E0B22", borderColor: "#F59E0B44", borderRadius: 2 }}>
              <Bus size={20} color="#F59E0B" />
            </div>
            <div>
              <div className="font-mono text-lg font-bold text-white tracking-wider">FLOW BUS</div>
              <div className="font-mono text-[10px] text-zinc-600 tracking-widest">LIVE TRACKER</div>
            </div>
          </div>

          <StopSelector label="📍 YOUR STOP" value={myStop} onChange={setMyStop} placeholder="Where are you?" />
          <StopSelector label="🏁 DESTINATION (optional — filters buses)" value={destination} onChange={setDestination} placeholder="Select destination..." excludeStop={myStop} />

          <div className="flex gap-2 mt-1">
            <button
              onClick={() => myStop && fetchBuses(myStop)}
              disabled={!myStop || loading}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 font-mono text-xs font-bold tracking-widest border transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: myStop ? "#F59E0B" : "#1a1a1a", color: myStop ? "#000" : "#555", borderColor: myStop ? "#F59E0B" : "#333", borderRadius: 2 }}
            >
              {loading ? <RefreshCw size={13} className="animate-spin" /> : <Navigation size={13} />}
              {loading ? "FETCHING..." : "FIND BUSES"}
            </button>
            {destination && (
              <button onClick={() => setDestination("")} className="px-3 py-2.5 border font-mono text-xs text-zinc-500 hover:text-white transition-colors" style={{ background: "#1a1a1a", borderColor: "#333", borderRadius: 2 }}>
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        <div className="relative z-20 px-4 pt-4 pb-8">
          {myStop && (
            <div className="flex items-center justify-between mb-3 animate-fade-up">
              <div className="font-mono text-[10px] text-zinc-600 tracking-widest">
                {loading ? "SEARCHING..." : filteredBuses.length === 0 ? "NO BUSES FOUND" : `${filteredBuses.length} BUS${filteredBuses.length > 1 ? "ES" : ""} FOUND`}
              </div>
              {lastFetch && (
                <div className="flex items-center gap-1">
                  <Clock size={9} color="#555" />
                  <span className="font-mono text-[9px] text-zinc-700">{lastFetch.toLocaleTimeString("en-IN", { hour12: false })}</span>
                </div>
              )}
            </div>
          )}

          {!myStop && (
            <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-up">
              <div className="w-16 h-16 flex items-center justify-center border mb-5" style={{ borderColor: "#F59E0B22", background: "#F59E0B0a", borderRadius: 2 }}>
                <Locate size={28} color="#F59E0B44" />
              </div>
              <div className="font-mono text-zinc-500 text-sm mb-2">SELECT YOUR STOP</div>
              <div className="font-mono text-zinc-700 text-xs max-w-[220px] leading-relaxed">
                Choose your boarding stop above to see live buses, ETAs and real-time crowd levels
              </div>
              <div className="mt-8 px-4 py-3 border text-center w-full max-w-[260px]" style={{ background: "#0a0a0a", borderColor: "#1a1a1a", borderRadius: 2 }}>
                <div className="font-mono text-[9px] text-zinc-700 mb-1 tracking-wider">DEMO TIP</div>
                <div className="font-mono text-[10px] text-zinc-600 leading-relaxed">
                  Visit <span className="text-amber-600">/driver</span> to simulate a bus moving between stops
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-3 p-3 border mb-4 animate-fade-up" style={{ background: "#1c0000", borderColor: "#EF444444", borderRadius: 2 }}>
              <AlertCircle size={14} color="#EF4444" className="mt-0.5 shrink-0" />
              <span className="font-mono text-xs text-red-400">{error}</span>
            </div>
          )}

          {loading && buses.length === 0 && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="rounded-sm border animate-pulse" style={{ background: "#111", borderColor: "#1e1e1e", height: 160 }} />
              ))}
            </div>
          )}

          {!loading && filteredBuses.length === 0 && myStop && !error && (
            <div className="p-6 border text-center animate-fade-up" style={{ background: "#0a0a0a", borderColor: "#222", borderRadius: 2 }}>
              <Bus size={28} color="#333" className="mx-auto mb-3" />
              <div className="font-mono text-zinc-600 text-xs mb-1">NO ACTIVE BUSES</div>
              <div className="font-mono text-zinc-700 text-[10px] max-w-[200px] mx-auto leading-relaxed">
                No buses currently tracked at this stop.{destination && " Try removing the destination filter."}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {filteredBuses.map((bus, i) => (
              <div key={`${bus.bus_number}-${i}`} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                <BusCard bus={bus} targetStop={myStop} onSelect={() => setSelectedBus(bus)} />
              </div>
            ))}
          </div>

          {filteredBuses.length > 0 && (
            <div className="mt-5 text-center">
              <span className="font-mono text-[9px] text-zinc-700 tracking-wider">TAP A BUS FOR JOURNEY DETAILS & STOP TIMELINE</span>
            </div>
          )}
        </div>

        {selectedBus && (
          <JourneyPanel bus={selectedBus} boardingStop={myStop} destination={destination} onClose={() => setSelectedBus(null)} />
        )}
      </div>
    </div>
  );
}
