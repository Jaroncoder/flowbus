export const ROUTE_STOPS = [
  { name: "Central Bus Stand",     km: 0.0  },
  { name: "Anna Salai Junction",   km: 0.8  },
  { name: "LIC Building",          km: 1.4  },
  { name: "Town Hall",             km: 2.4  },
  { name: "Flower Bazaar",         km: 3.0  },
  { name: "Market Road",           km: 4.1  },
  { name: "Pachaiyappa College",   km: 4.9  },
  { name: "Kellys Corner",         km: 5.6  },
  { name: "Railway Station",       km: 6.8  },
  { name: "Railway Colony",        km: 7.3  },
  { name: "Saidapet Bridge",       km: 7.9  },
  { name: "Little Mount",          km: 8.5  },
  { name: "Government Hospital",   km: 9.2  },
  { name: "Ashok Nagar",           km: 9.8  },
  { name: "KK Nagar West",         km: 10.4 },
  { name: "University Gate",       km: 11.5 },
  { name: "Kotturpuram",           km: 12.1 },
  { name: "Taramani Link Road",    km: 12.8 },
  { name: "Tech Park",             km: 14.0 },
  { name: "Perungudi",             km: 14.7 },
  { name: "Sholinganallur Signal", km: 15.4 },
  { name: "Old Bus Depot",         km: 16.3 },
  { name: "Medavakkam Junction",   km: 17.1 },
  { name: "Kovilambakkam",         km: 17.8 },
  { name: "Pallikaranai",          km: 18.5 },
  { name: "Airport Junction",      km: 19.7 },
  { name: "Meenambakkam",          km: 20.3 },
  { name: "Airport Gate",          km: 21.2 },
];

export const STOP_NAMES = ROUTE_STOPS.map((s) => s.name);

export const BUS_CAPACITY = 60;
export const AVG_BUS_SPEED_KMH = 20;

export function getStopKm(name: string): number | null {
  const stop = ROUTE_STOPS.find((s) => s.name === name);
  return stop ? stop.km : null;
}

export function getDistance(from: string, to: string): number | null {
  const a = getStopKm(from);
  const b = getStopKm(to);
  if (a === null || b === null) return null;
  return parseFloat(Math.abs(b - a).toFixed(1));
}

export function etaMinutes(fromStop: string, toStop: string): number {
  const dist = getDistance(fromStop, toStop);
  if (!dist) return 0;
  return Math.ceil((dist / AVG_BUS_SPEED_KMH) * 60);
}

export function crowdLevel(onboard: number, capacity = BUS_CAPACITY) {
  const pct = (onboard / capacity) * 100;
  if (pct <= 30)  return { label: "Low",      color: "#10B981", bg: "#052e16", pct };
  if (pct <= 65)  return { label: "Moderate", color: "#F59E0B", bg: "#1c1200", pct };
  if (pct <= 85)  return { label: "High",     color: "#F97316", bg: "#1c0a00", pct };
  return           { label: "Full",      color: "#EF4444", bg: "#1c0000", pct };
}
