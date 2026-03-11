"use client";

import { useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";

export function useRealtimeUpdates(onUpdate: () => void) {
  const cb = useRef(onUpdate);
  cb.current = onUpdate;

  useEffect(() => {
    const channel = supabase
      .channel("flowbus-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bus_locations" },
        () => cb.current()
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "tickets" },
        () => cb.current()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);
}
