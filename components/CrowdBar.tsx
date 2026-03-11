"use client";

import { crowdLevel } from "@/lib/routes";

interface CrowdBarProps {
  onboard: number;
  capacity?: number;
  showCount?: boolean;
  size?: "sm" | "md" | "lg";
}

export function CrowdBar({ onboard, capacity = 60, showCount = true, size = "md" }: CrowdBarProps) {
  const { label, color, pct } = crowdLevel(onboard, capacity);
  const heights = { sm: 6, md: 10, lg: 14 };
  const textSizes = { sm: "text-[9px]", md: "text-[11px]", lg: "text-xs" };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className={`font-mono font-bold ${textSizes[size]}`} style={{ color }}>
          {label.toUpperCase()}
        </span>
        {showCount && (
          <span className={`font-mono text-zinc-500 ${textSizes[size]}`}>
            {onboard}/{capacity}
          </span>
        )}
      </div>
      <div
        className="w-full bg-zinc-900 rounded-full overflow-hidden"
        style={{ height: heights[size] }}
      >
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${color}88, ${color})`,
            boxShadow: pct > 65 ? `0 0 8px ${color}66` : "none",
          }}
        />
      </div>
    </div>
  );
}

export function CrowdBadge({ onboard, capacity = 60 }: { onboard: number; capacity?: number }) {
  const { label, color, bg } = crowdLevel(onboard, capacity);
  return (
    <span
      className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-sm border"
      style={{ color, background: bg, borderColor: color + "44" }}
    >
      {label.toUpperCase()}
    </span>
  );
}
