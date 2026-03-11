import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { ROUTE_STOPS, etaMinutes } from "@/lib/routes";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const busNumber = searchParams.get("bus_number");
  const route = searchParams.get("route");
  const destination = searchParams.get("destination");

  if (!busNumber || !route || !destination) {
    return NextResponse.json(
      { error: "bus_number, route, and destination required" },
      { status: 400 }
    );
  }

  const { data: bus, error } = await supabase
    .from("bus_locations")
    .select("*")
    .eq("bus_number", busNumber)
    .eq("route", route)
    .single();

  if (error || !bus) {
    return NextResponse.json({ error: "Bus not found" }, { status: 404 });
  }

  const stopsInOrder =
    bus.direction === "Up" ? ROUTE_STOPS : [...ROUTE_STOPS].reverse();

  const currentIdx = stopsInOrder.findIndex((s) => s.name === bus.current_stop);
  const destIdx = stopsInOrder.findIndex((s) => s.name === destination);

  if (currentIdx === -1 || destIdx === -1) {
    return NextResponse.json({ error: "Invalid stops" }, { status: 400 });
  }

  const remainingStops = stopsInOrder
    .slice(currentIdx, destIdx + 1)
    .map((s, i, arr) => ({
      name: s.name,
      km: s.km,
      eta_minutes: i === 0 ? 0 : etaMinutes(arr[0].name, s.name),
    }));

  const etaToDest = etaMinutes(bus.current_stop, destination);

  return NextResponse.json({
    bus_number: busNumber,
    route,
    direction: bus.direction,
    current_stop: bus.current_stop,
    destination,
    eta_to_destination_minutes: etaToDest,
    remaining_stops: remainingStops,
    latitude: bus.latitude,
    longitude: bus.longitude,
    last_updated: bus.last_updated,
  });
}
