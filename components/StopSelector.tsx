"use client";

import { ROUTE_STOPS } from "@/lib/routes";
import { MapPin, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface StopSelectorProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  excludeStop?: string;
}

export function StopSelector({
  label,
  value,
  onChange,
  placeholder = "Select stop...",
  excludeStop,
}: StopSelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  const filtered = ROUTE_STOPS
    .filter((s) => s.name !== excludeStop)
    .filter((s) => s.name.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative w-full mb-4">
      <div className="font-mono text-[10px] text-amber-500 tracking-widest mb-1.5">{label}</div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-3 py-2.5 border font-mono text-sm text-left transition-colors"
        style={{
          background: "#1a1a1a",
          borderColor: open ? "#F59E0B88" : "#333",
          color: value ? "#fff" : "#555",
          borderRadius: 2,
        }}
      >
        <span className="flex items-center gap-2 truncate">
          <MapPin size={13} color={value ? "#F59E0B" : "#555"} />
          {value || placeholder}
        </span>
        <ChevronDown
          size={14}
          color="#555"
          className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          className="absolute z-50 w-full border mt-1 overflow-hidden"
          style={{ background: "#111", borderColor: "#F59E0B44", borderRadius: 2 }}
        >
          <div className="p-2 border-b" style={{ borderColor: "#222" }}>
            <input
              autoFocus
              type="text"
              placeholder="Search stop..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full px-2 py-1.5 font-mono text-xs outline-none"
              style={{ background: "#0a0a0a", color: "#fff", border: "1px solid #333", borderRadius: 2 }}
            />
          </div>
          <div className="max-h-56 overflow-y-auto">
            {filtered.length === 0 && (
              <div className="px-3 py-2 font-mono text-xs text-zinc-600">No stops found</div>
            )}
            {filtered.map((s) => (
              <button
                key={s.name}
                type="button"
                onClick={() => {
                  onChange(s.name);
                  setOpen(false);
                  setQuery("");
                }}
                className="w-full text-left px-3 py-2 font-mono text-xs flex justify-between items-center border-b transition-colors hover:bg-zinc-900"
                style={{
                  borderColor: "#1a1a1a",
                  color: s.name === value ? "#F59E0B" : "#ccc",
                  background: s.name === value ? "#1c1200" : "transparent",
                }}
              >
                <span>{s.name}</span>
                <span className="text-zinc-700 text-[9px]">{s.km} km</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
