-- ═══════════════════════════════════════════════════════════════════
-- FLOWBUS PASSENGER APP — SUPABASE SQL SETUP
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ═══════════════════════════════════════════════════════════════════

-- ─── 1. Add created_at to existing tickets table ─────────────────
ALTER TABLE tickets
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- ─── 2. Create bus_locations table ────────────────────────────────
CREATE TABLE IF NOT EXISTS bus_locations (
  id           BIGSERIAL PRIMARY KEY,
  bus_number   TEXT        NOT NULL,
  route        TEXT        NOT NULL,
  direction    TEXT        NOT NULL DEFAULT 'Up',  -- 'Up' or 'Down'
  current_stop TEXT        NOT NULL,
  next_stop    TEXT,
  latitude     NUMERIC(10,6) NOT NULL DEFAULT 13.0827,
  longitude    NUMERIC(10,6) NOT NULL DEFAULT 80.2707,
  speed_kmh    INTEGER     NOT NULL DEFAULT 0,
  last_updated TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (bus_number, route)
);

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_bus_locations_route ON bus_locations(route);
CREATE INDEX IF NOT EXISTS idx_bus_locations_updated ON bus_locations(last_updated);

-- ─── 3. Enable Row Level Security (allow public reads) ────────────
ALTER TABLE bus_locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read bus_locations"
  ON bus_locations FOR SELECT USING (true);

CREATE POLICY "Public insert/update bus_locations"
  ON bus_locations FOR INSERT WITH CHECK (true);

CREATE POLICY "Public update bus_locations"
  ON bus_locations FOR UPDATE USING (true);

-- ─── 4. Enable Realtime for both tables ──────────────────────────
-- In Supabase Dashboard → Database → Replication → Tables,
-- enable replication for: tickets, bus_locations
-- OR run:
ALTER PUBLICATION supabase_realtime ADD TABLE bus_locations;
ALTER PUBLICATION supabase_realtime ADD TABLE tickets;

-- ─── 5. Sample bus_locations data (3 buses at different stops) ────
-- Bus 1: TN01AB1234 on Route 21B — Upbound, currently at Railway Station
INSERT INTO bus_locations (bus_number, route, direction, current_stop, next_stop, latitude, longitude, speed_kmh, last_updated)
VALUES (
  'TN01AB1234', '21B', 'Up',
  'Railway Station', 'Railway Colony',
  13.0827, 80.2752, 25,
  now()
)
ON CONFLICT (bus_number, route) DO UPDATE SET
  current_stop = EXCLUDED.current_stop,
  next_stop    = EXCLUDED.next_stop,
  latitude     = EXCLUDED.latitude,
  longitude    = EXCLUDED.longitude,
  speed_kmh    = EXCLUDED.speed_kmh,
  last_updated = EXCLUDED.last_updated;

-- Bus 2: TN02CD5678 on Route 21B — Upbound, at Town Hall
INSERT INTO bus_locations (bus_number, route, direction, current_stop, next_stop, latitude, longitude, speed_kmh, last_updated)
VALUES (
  'TN02CD5678', '21B', 'Up',
  'Town Hall', 'Flower Bazaar',
  13.0592, 80.2565, 20,
  now() - INTERVAL '2 minutes'
)
ON CONFLICT (bus_number, route) DO UPDATE SET
  current_stop = EXCLUDED.current_stop,
  next_stop    = EXCLUDED.next_stop,
  latitude     = EXCLUDED.latitude,
  longitude    = EXCLUDED.longitude,
  speed_kmh    = EXCLUDED.speed_kmh,
  last_updated = EXCLUDED.last_updated;

-- Bus 3: TN03EF9012 on Route 21B — Downbound, at Tech Park
INSERT INTO bus_locations (bus_number, route, direction, current_stop, next_stop, latitude, longitude, speed_kmh, last_updated)
VALUES (
  'TN03EF9012', '21B', 'Down',
  'Tech Park', 'Taramani Link Road',
  12.9711, 80.2436, 30,
  now() - INTERVAL '1 minute'
)
ON CONFLICT (bus_number, route) DO UPDATE SET
  current_stop = EXCLUDED.current_stop,
  next_stop    = EXCLUDED.next_stop,
  latitude     = EXCLUDED.latitude,
  longitude    = EXCLUDED.longitude,
  speed_kmh    = EXCLUDED.speed_kmh,
  last_updated = EXCLUDED.last_updated;

-- ─── 6. Sample tickets data (simulates passengers onboard) ────────
INSERT INTO tickets (ticket_no, machine_id, route, direction, boarding, destination, distance_km, pass_type, quantity, fare_per_ticket, total_fare, payment_method, created_at)
VALUES
  -- Bus TN01AB1234 passengers (boarded before Railway Station, going further)
  (1001, 'ETM-001', '21B', 'Up', 'Central Bus Stand',   'Sholinganallur Signal', 15.4, 'Normal',       2, 17, 34, 'CASH', now() - INTERVAL '40 minutes'),
  (1002, 'ETM-001', '21B', 'Up', 'Anna Salai Junction', 'Airport Gate',          20.4, 'Normal',       3, 22, 66, 'UPI',  now() - INTERVAL '35 minutes'),
  (1003, 'ETM-001', '21B', 'Up', 'Town Hall',           'Tech Park',             11.6, 'Student Pass', 4,  0,  0, 'CASH', now() - INTERVAL '30 minutes'),
  (1004, 'ETM-001', '21B', 'Up', 'Market Road',         'Kotturpuram',            8.0, 'Normal',       2,  9, 18, 'CASH', now() - INTERVAL '25 minutes'),
  (1005, 'ETM-001', '21B', 'Up', 'Railway Station',     'Medavakkam Junction',   10.3, 'Elder Pass',   2,  6, 12, 'UPI',  now() - INTERVAL '5 minutes'),
  (1006, 'ETM-001', '21B', 'Up', 'Kellys Corner',       'Airport Junction',      14.1, 'Normal',       1, 16, 16, 'CASH', now() - INTERVAL '20 minutes'),
  (1007, 'ETM-001', '21B', 'Up', 'LIC Building',        'Perungudi',             13.3, 'Women''s Pass',2,  0,  0, 'CASH', now() - INTERVAL '38 minutes'),

  -- Bus TN02CD5678 passengers (boarded before Town Hall)
  (2001, 'ETM-002', '21B', 'Up', 'Central Bus Stand',   'Railway Station',        6.8, 'Normal',       3,  7, 21, 'CASH', now() - INTERVAL '50 minutes'),
  (2002, 'ETM-002', '21B', 'Up', 'Anna Salai Junction', 'Little Mount',           7.7, 'Normal',       2,  8, 16, 'UPI',  now() - INTERVAL '45 minutes'),
  (2003, 'ETM-002', '21B', 'Up', 'LIC Building',        'Ashok Nagar',            8.4, 'Student Pass', 5,  0,  0, 'CASH', now() - INTERVAL '43 minutes'),
  (2004, 'ETM-002', '21B', 'Up', 'Town Hall',           'Tech Park',             11.6, 'Normal',       2, 13, 26, 'CASH', now() - INTERVAL '15 minutes'),

  -- Bus TN03EF9012 passengers (Downbound)
  (3001, 'ETM-003', '21B', 'Down', 'Airport Gate',      'Railway Station',       14.4, 'Normal',       2, 16, 32, 'UPI',  now() - INTERVAL '60 minutes'),
  (3002, 'ETM-003', '21B', 'Down', 'Meenambakkam',      'Town Hall',             17.3, 'Normal',       3, 19, 57, 'CASH', now() - INTERVAL '55 minutes'),
  (3003, 'ETM-003', '21B', 'Down', 'Airport Junction',  'Flower Bazaar',         16.7, 'Disability Pass',1, 9, 9, 'CASH', now() - INTERVAL '50 minutes'),
  (3004, 'ETM-003', '21B', 'Down', 'Pallikaranai',      'Central Bus Stand',     18.5, 'Normal',       4, 20, 80, 'UPI',  now() - INTERVAL '45 minutes'),
  (3005, 'ETM-003', '21B', 'Down', 'Tech Park',         'Anna Salai Junction',   13.2, 'Normal',       2, 15, 30, 'CASH', now() - INTERVAL '10 minutes')
ON CONFLICT DO NOTHING;
