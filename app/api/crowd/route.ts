import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { ROUTE_STOPS, BUS_CAPACITY, getStopKm } from "@/lib/routes";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const route = searchParams.get("route");
  const busNumber = searchParams.get("bus_number");

  if (!route || !busNumber) {
    return NextResponse.json({ error: "route and bus_number required" }, { status: 400 });
  }

  const { data: busLoc, error: locErr } = await supabase
    .from("bus_locations")
    .select("*")
    .eq("bus_number", busNumber)
    .eq("route", route)
    .single();

  if (locErr || !busLoc) {
    return NextResponse.json({ error: "Bus location not found" }, { status: 404 });
  }

  const currentStopKm = getStopKm(busLoc.current_stop);
  if (currentStopKm === null) {
    return NextResponse.json({ error: "Invalid current stop" }, { status: 400 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data: tickets, error: ticketErr } = await supabase
    .from("tickets")
    .select("boarding, destination, quantity, direction")
    .eq("route", route)
    .eq("direction", busLoc.direction)
    .gte("created_at", today.toISOString());

  if (ticketErr) {
    return NextResponse.json({ error: ticketErr.message }, { status: 500 });
  }

  const stopsInOrder =
    busLoc.direction === "Up"
      ? ROUTE_STOPS
      : [...ROUTE_STOPS].reverse();

  const currentIdx = stopsInOrder.findIndex((s) => s.name === busLoc.current_stop);

  let onboard = 0;
  for (const ticket of tickets || []) {
    const boardingIdx = stopsInOrder.findIndex((s) => s.name === ticket.boarding);
    const destIdx = stopsInOrder.findIndex((s) => s.name === ticket.destination);
    if (boardingIdx !== -1 && destIdx !== -1) {
      if (boardingIdx <= currentIdx && currentIdx < destIdx) {
        onboard += ticket.quantity;
      }
    }
  }

  const pct = Math.min(100, Math.round((onboard / BUS_CAPACITY) * 100));
  let label = "Low";
  let color = "#10B981";
  if (pct > 85) { label = "Full"; color = "#EF4444"; }
  else if (pct > 65) { label = "High"; color = "#F97316"; }
  else if (pct > 30) { label = "Moderate"; color = "#F59E0B"; }

  return NextResponse.json({
    bus_number: busNumber,
    route,
    direction: busLoc.direction,
    current_stop: busLoc.current_stop,
    onboard,
    capacity: BUS_CAPACITY,
    percent: pct,
    label,
    color,
  });
}
