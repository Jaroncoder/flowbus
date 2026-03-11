import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { ROUTE_STOPS, BUS_CAPACITY, etaMinutes, getStopKm } from "@/lib/routes";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const stop = searchParams.get("stop");

  if (!stop) {
    return NextResponse.json({ error: "stop is required" }, { status: 400 });
  }

  if (getStopKm(stop) === null) {
    return NextResponse.json({ error: "Unknown stop" }, { status: 400 });
  }

  const { data: buses, error: busErr } = await supabase
    .from("bus_locations")
    .select("*")
    .order("last_updated", { ascending: false });

  if (busErr) {
    return NextResponse.json({ error: busErr.message }, { status: 500 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data: allTickets } = await supabase
    .from("tickets")
    .select("route, direction, boarding, destination, quantity")
    .gte("created_at", today.toISOString());

  const results = [];

  for (const bus of buses || []) {
    const stopsInOrder =
      bus.direction === "Up"
        ? ROUTE_STOPS
        : [...ROUTE_STOPS].reverse();

    const currentIdx = stopsInOrder.findIndex((s) => s.name === bus.current_stop);
    const targetIdx = stopsInOrder.findIndex((s) => s.name === stop);

    if (currentIdx === -1 || targetIdx === -1) continue;
    if (targetIdx < currentIdx) continue;

    const eta = etaMinutes(bus.current_stop, stop);

    const busTickets = (allTickets || []).filter(
      (t) => t.route === bus.route && t.direction === bus.direction
    );

    let onboard = 0;
    for (const ticket of busTickets) {
      const boardingIdx = stopsInOrder.findIndex((s) => s.name === ticket.boarding);
      const destIdx = stopsInOrder.findIndex((s) => s.name === ticket.destination);
      if (boardingIdx !== -1 && destIdx !== -1) {
        if (boardingIdx <= currentIdx && currentIdx < destIdx) {
          onboard += ticket.quantity;
        }
      }
    }

    let onboardAtTarget = 0;
    for (const ticket of busTickets) {
      const boardingIdx = stopsInOrder.findIndex((s) => s.name === ticket.boarding);
      const destIdx = stopsInOrder.findIndex((s) => s.name === ticket.destination);
      if (boardingIdx !== -1 && destIdx !== -1) {
        if (boardingIdx <= targetIdx && targetIdx < destIdx) {
          onboardAtTarget += ticket.quantity;
        }
      }
    }

    const pct = Math.min(100, Math.round((onboard / BUS_CAPACITY) * 100));
    const pctAtTarget = Math.min(100, Math.round((onboardAtTarget / BUS_CAPACITY) * 100));

    let label = "Low";
    let color = "#10B981";
    let bg = "#052e16";
    if (pct > 85) { label = "Full"; color = "#EF4444"; bg = "#1c0000"; }
    else if (pct > 65) { label = "High"; color = "#F97316"; bg = "#1c0a00"; }
    else if (pct > 30) { label = "Moderate"; color = "#F59E0B"; bg = "#1c1200"; }

    const nextStop = stopsInOrder[currentIdx + 1]?.name ?? null;
    const stopsUntilTarget = targetIdx - currentIdx;

    results.push({
      bus_number: bus.bus_number,
      route: bus.route,
      direction: bus.direction,
      current_stop: bus.current_stop,
      next_stop: nextStop,
      latitude: bus.latitude,
      longitude: bus.longitude,
      speed_kmh: bus.speed_kmh,
      last_updated: bus.last_updated,
      eta_minutes: eta,
      stops_away: stopsUntilTarget,
      onboard_now: onboard,
      onboard_at_stop: onboardAtTarget,
      capacity: BUS_CAPACITY,
      crowd_percent: pct,
      crowd_at_stop_percent: pctAtTarget,
      crowd_label: label,
      crowd_color: color,
      crowd_bg: bg,
    });
  }

  results.sort((a, b) => a.eta_minutes - b.eta_minutes);

  return NextResponse.json({ stop, buses: results });
}
