-- Katalog vrsta radova
CREATE TABLE work_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('rezidba', 'zastita', 'gnojidba', 'berba', 'navodnjavanje', 'odrzavanje', 'ostalo')),
  description TEXT,
  is_system BOOLEAN NOT NULL DEFAULT false,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Evidencija obavljenih radova
CREATE TABLE work_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID REFERENCES groves(id) ON DELETE SET NULL,
  tree_id UUID REFERENCES trees(id) ON DELETE SET NULL,
  work_type_id UUID NOT NULL REFERENCES work_types(id),
  performed_by UUID REFERENCES auth.users(id),
  performed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  duration_minutes INTEGER,
  product_name TEXT,
  product_dose TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_work_logs_org ON work_logs(organization_id);
CREATE INDEX idx_work_logs_grove ON work_logs(grove_id);
CREATE INDEX idx_work_logs_tree ON work_logs(tree_id);
CREATE INDEX idx_work_logs_date ON work_logs(performed_at);

CREATE TRIGGER trg_work_logs_updated_at
  BEFORE UPDATE ON work_logs FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Predlošci godišnjih kalendara
CREATE TABLE calendar_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  region TEXT NOT NULL CHECK (region IN ('istra', 'kvarner', 'dalmacija', 'sve')),
  variety_group TEXT,
  source TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Planirani radovi iz kalendara
CREATE TABLE work_calendar (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  template_id UUID REFERENCES calendar_templates(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  work_type_id UUID NOT NULL REFERENCES work_types(id),
  title TEXT NOT NULL,
  description TEXT,
  bbch_phase_start TEXT,
  bbch_phase_end TEXT,
  month_start INTEGER CHECK (month_start BETWEEN 1 AND 12),
  month_end INTEGER CHECK (month_end BETWEEN 1 AND 12),
  day_start INTEGER CHECK (day_start BETWEEN 1 AND 31),
  day_end INTEGER CHECK (day_end BETWEEN 1 AND 31),
  weather_condition TEXT,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'critical')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_work_calendar_template ON work_calendar(template_id);
CREATE INDEX idx_work_calendar_org ON work_calendar(organization_id);

-- Vremenske postaje
CREATE TABLE weather_stations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  dhmz_id TEXT,
  location GEOMETRY(Point, 4326) NOT NULL,
  altitude_m NUMERIC(6,1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_weather_stations_location ON weather_stations USING GIST(location);

-- Vremenski podaci
CREATE TABLE weather_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  grove_id UUID REFERENCES groves(id) ON DELETE CASCADE,
  station_id UUID REFERENCES weather_stations(id),
  recorded_at TIMESTAMPTZ NOT NULL,
  granularity TEXT NOT NULL DEFAULT 'daily' CHECK (granularity IN ('hourly', 'daily')),
  temp_max_c NUMERIC(5,1),
  temp_min_c NUMERIC(5,1),
  temp_avg_c NUMERIC(5,1),
  precipitation_mm NUMERIC(6,1),
  humidity_pct NUMERIC(5,1),
  wind_speed_ms NUMERIC(5,1),
  wind_gust_ms NUMERIC(5,1),
  dew_point_c NUMERIC(5,1),
  vpd_kpa NUMERIC(5,2),
  solar_radiation_wm2 NUMERIC(7,1),
  et0_mm NUMERIC(5,2),
  frost_risk BOOLEAN DEFAULT false,
  source TEXT NOT NULL DEFAULT 'open-meteo' CHECK (source IN ('open-meteo', 'dhmz', 'manual')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_weather_data_grove ON weather_data(grove_id);
CREATE INDEX idx_weather_data_date ON weather_data(recorded_at);
CREATE UNIQUE INDEX idx_weather_data_unique ON weather_data(grove_id, recorded_at, granularity);

-- Vremenska upozorenja
CREATE TABLE weather_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  grove_id UUID NOT NULL REFERENCES groves(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('frost', 'ice', 'heat', 'heavy_rain', 'drought', 'wind', 'hail')),
  severity TEXT NOT NULL DEFAULT 'warning' CHECK (severity IN ('info', 'warning', 'danger')),
  message TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  acknowledged BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_weather_alerts_grove ON weather_alerts(grove_id);
