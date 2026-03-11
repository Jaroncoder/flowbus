"use client";

import { useState, useEffect } from "react";
import { Bus, MapPin, CheckCircle, AlertCircle, RefreshCw, ChevronRight } from "lucide-react";
import { ROUTE_STOPS } from "@/lib/routes";

const AMBER = "#F59E0B";
const GREEN = "#10B981";
const RED = "#EF4444";

// Approximate GPS coordinates for each stop
const STOP_COORDS: Record<string, { lat: number; lng: number }> = {
  "Central Bus Stand":      { lat: 13.0827, lng: 80.2707 },
  "Anna Salai Junction":    { lat: 13.0710, lng: 80.2632 },
  "LIC Building":           { lat: 13.0660, lng: 80.2590 },
  "Town Hall":              { lat: 13.0592, lng: 80.2565 },
  "Flower Bazaar":          { lat: 13.0543, lng: 80.2490 },
  "Market Road":            { lat: 13.0472, lng: 80.2430 },
  "Pachaiyappa College":    { lat: 13.0820, lng: 80.2382 },
  "Kellys Corner":          { lat: 13.0880, lng: 80.2320 },
  "Railway Station":        { lat: 13.0827, lng: 80.2752 },
  "Railway Colony":         { lat: 13.0770, lng: 80.2680 },
  "Saidapet Bridge":        { lat: 13.0200, lng: 80.2200 },
  "Little Mount":           { lat: 13.0115, lng: 80.2170 },
  "Government Hospital":    { lat: 13.0050, lng: 80.2120 },
  "Ashok Nagar":            { lat: 13.0030, lng: 80.2070 },
  "KK Nagar West":          { lat: 13.0010, lng: 80.2020 },
  "University Gate":        { lat: 12.9980, lng: 80.1970 },
  "Kotturpuram":            { lat: 13.0095, lng: 80.2502 },
  "Taramani Link Road":     { lat: 12.9810, lng: 80.2360 },
  "Tech Park":              { lat: 12.9711, lng: 80.2436 },
  "Perungudi":              { lat: 12.9622, lng: 80.2390 },
  "Sholinganallur Signal":  { lat: 12.9005, lng: 80.2280 },
  "Old Bus Depot":          { lat: 12.8920, lng: 80.2210 },
  "Medavakkam Junction":    { lat: 12.8843, lng: 80.1970 },
  "Kovilambakkam":          { lat: 12.8760, lng: 80.1900 },
  "Pallikaranai":           { lat: 12.8701, lng: 80.1838 },
  "Airport Junction":       { lat: 12.9941, lng: 80.1808 },
  "Meenambakkam":           { lat: 12.9906, lng: 80.1760 },
  "Airport Gate":           { lat: 12.9941, lng: 80.1647 },
};

interface BusLocation {
  bus_number: string;
  route: string;
  direction: string;
  current_stop: string;
  next_stop: string;
  latitude: number;
  longitude: number;
  speed_kmh: number;
  last_updated: string;
}

export default function DriverPage() {
  const [busNumber, setBusNumber] = useState("TN01AB1234");
  const [route, setRoute] = useState("21B");
  const [direction, setDirection] = useState<"Up" | "Down">("Up");
  const [currentStop, setCurrentStop] = useState("");
  const [speedKmh, setSpeedKmh] = useState(20);
  const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [allBuses, setAllBuses] = useState<BusLocation[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const stopsInOrder = direction === "Up" ? ROUTE_STOPS : [...ROUTE_STOPS].reverse();
  const currentIdx = stopsInOrder.findIndex((s) => s.name === currentStop);
  const nextStop = currentIdx >= 0 ? stopsInOrder[currentIdx + 1]?.name ?? "" : "";

  async function handleUpdate() {
    if (!busNumber || !route || !currentStop) {
      setMessage("Bus number, route, and current stop are required.");
      setStatus("error");
      return;
    }
    setStatus("saving");
    const coords = STOP_COORDS[currentStop] ?? { lat: 13.0827, lng: 80.2707 };
    try {
      const res = await fetch("/api/driver/location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bus_number: busNumber,
          route,
          direction,
          current_stop: currentStop,
          next_stop: nextStop,
          latitude: coords.lat,
          longitude: coords.lng,
          speed_kmh: speedKmh,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStatus("success");
      setMessage(`✓ Updated: ${busNumber} now at "${currentStop}"`);
      fetchAllBuses();
    } catch (e: unknown) {
      setStatus("error");
      setMessage(e instanceof Error ? e.message : "Update failed");
    }
  }

  async function fetchAllBuses() {
    setLoadingList(true);
    try {
      const { supabase } = await import("@/lib/supabase");
      const { data } = await supabase
        .from("bus_locations")
        .select("*")
        .order("last_updated", { ascending: false });
      setAllBuses(data || []);
    } catch (_) {}
    setLoadingList(false);
  }

  useEffect(() => { fetchAllBuses(); }, []);

  function advanceStop() {
    if (nextStop) setCurrentStop(nextStop);
  }

  return (
    <div className="min-h-screen bg-[#050505] flex items-start justify-center py-5">
      <div
        className="w-full"
        style={{
          maxWidth: 440,
          background: "#0e0e0e",
          border: "1px solid #1e1e1e",
          minHeight: "100vh",
          fontFamily: "Courier New, monospace",
        }}
      >
        {/* Status bar */}
        <div className="flex items-center justify-between px-4 py-2 border-b" style={{ background: "#000", borderColor: "#F59E0B22" }}>
          <span className="text-[10px] text-zinc-600 tracking-wider">FLOW BUS · DRIVER DEMO</span>
          <span className="text-[9px] px-2 py-0.5 border" style={{ color: "#F97316", borderColor: "#7c2d1255", background: "#431407", borderRadius: 2 }}>
            🔧 DEMO TOOL
          </span>
        </div>

        {/* Header */}
        <div className="px-4 pt-5 pb-4 border-b" style={{ borderColor: "#1a1a1a" }}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 flex items-center justify-center border" style={{ background: "#F59E0B22", borderColor: "#F59E0B44", borderRadius: 2 }}>
              <Bus size={20} color={AMBER} />
            </div>
            <div>
              <div className="text-lg font-bold text-white tracking-wider">BUS POSITION</div>
              <div className="text-[10px] text-zinc-600 tracking-widest">MANUAL LOCATION UPDATE</div>
            </div>
          </div>
          <p className="text-[10px] text-zinc-600 leading-relaxed">
            Simulate a bus driver updating position. The passenger app at <span style={{ color: AMBER }}>/</span> reads this in real time.
          </p>
        </div>

        {/* Form */}
        <div className="px-4 py-5 space-y-4">
          <Field label="BUS NUMBER" value={busNumber} onChange={setBusNumber} placeholder="e.g. TN01AB1234" />
          <Field label="ROUTE" value={route} onChange={setRoute} placeholder="e.g. 21B" />

          {/* Direction toggle */}
          <div>
            <div className="text-[10px] tracking-widest mb-1.5" style={{ color: AMBER }}>DIRECTION</div>
            <div className="flex gap-2">
              {(["Up", "Down"] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => { setDirection(d); setCurrentStop(""); }}
                  className="flex-1 py-2.5 text-xs font-bold tracking-wider border transition-all"
                  style={{
                    background: direction === d ? AMBER + "22" : "#1a1a1a",
                    borderColor: direction === d ? AMBER + "88" : "#333",
                    color: direction === d ? AMBER : "#555",
                    borderRadius: 2,
                  }}
                >
                  {d === "Up" ? "↑ UPBOUND" : "↓ DOWNBOUND"}
                </button>
              ))}
            </div>
          </div>

          {/* Current stop */}
          <div>
            <div className="text-[10px] tracking-widest mb-1.5" style={{ color: AMBER }}>CURRENT STOP</div>
            <select
              value={currentStop}
              onChange={(e) => setCurrentStop(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border outline-none"
              style={{ background: "#1a1a1a", borderColor: "#F59E0B66", color: currentStop ? "#fff" : "#555", borderRadius: 2, fontFamily: "Courier New" }}
            >
              <option value="">-- Select current stop --</option>
              {stopsInOrder.map((s) => (
                <option key={s.name} value={s.name}>{s.name} ({s.km} km)</option>
              ))}
            </select>
          </div>

          {/* Next stop preview */}
          {nextStop && (
            <div className="flex items-center justify-between px-3 py-2 border" style={{ background: "#0a0a0a", borderColor: "#1e1e1e", borderRadius: 2 }}>
              <span className="text-[10px] text-zinc-600 tracking-wider">NEXT STOP</span>
              <span className="text-xs text-zinc-300 flex items-center gap-1.5">
                <ChevronRight size={11} color="#555" /> {nextStop}
              </span>
            </div>
          )}

          {/* Speed slider */}
          <div>
            <div className="text-[10px] tracking-widest mb-1.5" style={{ color: AMBER }}>
              SPEED: <span className="text-white">{speedKmh} km/h</span>
            </div>
            <input
              type="range" min={0} max={60} step={5} value={speedKmh}
              onChange={(e) => setSpeedKmh(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
            <div className="flex justify-between text-[9px] text-zinc-700 mt-1">
              <span>0</span><span>30</span><span>60 km/h</span>
            </div>
          </div>

          <button
            onClick={handleUpdate}
            disabled={status === "saving" || !busNumber || !route || !currentStop}
            className="w-full py-3 font-bold text-xs tracking-widest border transition-all disabled:opacity-40"
            style={{ background: AMBER, color: "#000", borderColor: AMBER, borderRadius: 2 }}
          >
            {status === "saving" ? (
              <span className="flex items-center justify-center gap-2">
                <RefreshCw size={13} className="animate-spin" /> UPDATING...
              </span>
            ) : "📍 UPDATE BUS LOCATION"}
          </button>

          {nextStop && (
            <button
              onClick={advanceStop}
              className="w-full py-2.5 text-xs font-bold tracking-wider border transition-colors"
              style={{ background: "#1a3a2a", borderColor: GREEN + "55", color: GREEN, borderRadius: 2 }}
            >
              ▶ ADVANCE TO: {nextStop}
            </button>
          )}

          {message && (
            <div
              className="flex items-start gap-2 p-3 border text-xs"
              style={{
                background: status === "success" ? "#052e16" : "#1c0000",
                borderColor: status === "success" ? GREEN + "44" : RED + "44",
                color: status === "success" ? GREEN : RED,
                borderRadius: 2,
              }}
            >
              {status === "success"
                ? <CheckCircle size={13} className="shrink-0 mt-0.5" />
                : <AlertCircle size={13} className="shrink-0 mt-0.5" />}
              {message}
            </div>
          )}
        </div>

        {/* Active buses */}
        <div className="px-4 pb-8 border-t" style={{ borderColor: "#1a1a1a" }}>
          <div className="flex items-center justify-between py-4">
            <div className="text-[10px] text-zinc-600 tracking-widest">ALL TRACKED BUSES</div>
            <button
              onClick={fetchAllBuses}
              className="text-[9px] border px-2 py-0.5 rounded-sm"
              style={{ color: "#F59E0B99", borderColor: "#92400e55" }}
            >
              {loadingList ? "..." : "REFRESH"}
            </button>
          </div>

          {allBuses.length === 0 && !loadingList && (
            <div className="text-center py-6 text-zinc-700 text-xs">
              No bus locations yet. Use the form above to add one.
            </div>
          )}

          <div className="space-y-2">
            {allBuses.map((loc) => (
              <div
                key={`${loc.bus_number}-${loc.route}`}
                className="px-3 py-2.5 border"
                style={{ background: "#0a0a0a", borderColor: "#1e1e1e", borderRadius: 2 }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-white">{loc.route}</span>
                  <span className="text-[9px] text-zinc-500">{loc.bus_number}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin size={9} color="#666" />
                  <span className="text-[10px] text-zinc-400">{loc.current_stop}</span>
                  {loc.next_stop && (
                    <>
                      <ChevronRight size={9} color="#444" />
                      <span className="text-[10px] text-zinc-600">{loc.next_stop}</span>
                    </>
                  )}
                </div>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-[9px] font-bold" style={{ color: loc.direction === "Up" ? GREEN : AMBER }}>
                    {loc.direction === "Up" ? "↑ Up" : "↓ Down"} · {loc.speed_kmh} km/h
                  </span>
                  <span className="text-[9px] text-zinc-700">
                    {new Date(loc.last_updated).toLocaleTimeString("en-IN", { hour12: false })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <div className="text-[10px] tracking-widest mb-1.5" style={{ color: "#F59E0B" }}>{label}</div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 text-sm border outline-none"
        style={{ background: "#1a1a1a", borderColor: "#F59E0B66", color: "#fff", borderRadius: 2, fontFamily: "Courier New" }}
      />
    </div>
  );
}
