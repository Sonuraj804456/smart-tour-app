-- Enable useful extensions if available (ignore failures)
DO $$
BEGIN
  PERFORM 1 FROM pg_extension WHERE extname = 'pgcrypto';
  IF NOT FOUND THEN
    CREATE EXTENSION IF NOT EXISTS pgcrypto;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    -- extension might not be allowed in serverless, ignore
    NULL;
END$$;

-- Tourists table
CREATE TABLE IF NOT EXISTS tourists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  document_id TEXT,
  phone TEXT,
  email TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  trip_start TIMESTAMP WITH TIME ZONE,
  trip_end TIMESTAMP WITH TIME ZONE,
  safety_score INTEGER NOT NULL DEFAULT 100,
  blockchain_id_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Geofences (simple circular zones)
CREATE TABLE IF NOT EXISTS geofences (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  center_lat DOUBLE PRECISION NOT NULL,
  center_lng DOUBLE PRECISION NOT NULL,
  radius_m INTEGER NOT NULL CHECK (radius_m > 0),
  risk_level TEXT NOT NULL DEFAULT 'medium', -- low | medium | high | restricted
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Locations (tourist pings)
CREATE TABLE IF NOT EXISTS locations (
  id BIGSERIAL PRIMARY KEY,
  tourist_id UUID NOT NULL REFERENCES tourists(id) ON DELETE CASCADE,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Alerts
CREATE TABLE IF NOT EXISTS alerts (
  id BIGSERIAL PRIMARY KEY,
  tourist_id UUID REFERENCES tourists(id) ON DELETE SET NULL,
  type TEXT NOT NULL, -- PANIC | GEOFENCE | ANOMALY
  message TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  resolved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Helpful index for latest locations
CREATE INDEX IF NOT EXISTS idx_locations_tourist_created_at
  ON locations (tourist_id, created_at DESC);

-- Seed some sample geofences (optional)
INSERT INTO geofences (name, center_lat, center_lng, radius_m, risk_level)
VALUES
  ('Restricted Zone A', 26.2006, 92.9376, 800, 'restricted'),
  ('High Risk Valley', 27.0830, 88.2670, 2000, 'high')
ON CONFLICT DO NOTHING;
