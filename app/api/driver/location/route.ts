import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const {
    bus_number,
    route,
    direction,
    current_stop,
    next_stop,
    latitude,
    longitude,
    speed_kmh,
  } = body;

  if (!bus_number || !route || !current_stop) {
    return NextResponse.json(
      { error: "bus_number, route, current_stop required" },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("bus_locations")
    .upsert(
      {
        bus_number,
        route,
        direction: direction ?? "Up",
        current_stop,
        next_stop: next_stop ?? null,
        latitude: latitude ?? 13.0827,
        longitude: longitude ?? 80.2707,
        speed_kmh: speed_kmh ?? 0,
        last_updated: new Date().toISOString(),
      },
      { onConflict: "bus_number,route" }
    )
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, data });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const busNumber = searchParams.get("bus_number");
  const route = searchParams.get("route");

  if (!busNumber || !route) {
    return NextResponse.json({ error: "bus_number and route required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("bus_locations")
    .select("*")
    .eq("bus_number", busNumber)
    .eq("route", route)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
