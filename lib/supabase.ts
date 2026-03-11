import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Ticket {
  id?: number;
  ticket_no: number;
  machine_id: string;
  route: string;
  direction: string;
  boarding: string;
  destination: string;
  distance_km: number;
  pass_type: string;
  quantity: number;
  fare_per_ticket: number;
  total_fare: number;
  payment_method: string;
  created_at: string;
}

export interface BusLocation {
  id: number;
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
