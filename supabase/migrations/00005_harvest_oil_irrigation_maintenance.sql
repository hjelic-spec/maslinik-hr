-- Evidencija berbi
CREATE TABLE harvests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID REFERENCES groves(id) ON DELETE SET NULL,
  tree_id UUID REFERENCES trees(id) ON DELETE SET NULL,
  harvested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  quantity_kg NUMERIC(10,2) NOT NULL,
  ripeness_index NUMERIC(4,2),
  harvest_method TEXT CHECK (harvest_method IN ('manual', 'mechanical', 'combing', 'netting', 'mixed')),
  workers_count INTEGER,
  hours_spent NUMERIC(6,1),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_harvests_org ON harvests(organization_id);
CREATE INDEX idx_harvests_grove ON harvests(grove_id);
CREATE INDEX idx_harvests_date ON harvests(harvested_at);

-- Evidencija prerade u uljari
CREATE TABLE oil_pressings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  mill_name TEXT NOT NULL,
  pressed_at TIMESTAMPTZ NOT NULL,
  olives_kg NUMERIC(10,2) NOT NULL,
  oil_liters NUMERIC(10,2),
  oil_yield_pct NUMERIC(5,2),
  pressing_method TEXT CHECK (pressing_method IN ('cold_press', 'centrifugal_2phase', 'centrifugal_3phase', 'traditional')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_oil_pressings_org ON oil_pressings(organization_id);

-- Lotovi ulja — sljedivost
CREATE TABLE oil_lots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  lot_number TEXT NOT NULL,
  pressing_id UUID REFERENCES oil_pressings(id),
  harvest_ids UUID[],
  grove_ids UUID[],
  oil_liters NUMERIC(10,2),
  storage_location TEXT,
  bottled_at TIMESTAMPTZ,
  bottled_liters NUMERIC(10,2),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_oil_lots_org ON oil_lots(organization_id);
CREATE UNIQUE INDEX idx_oil_lots_number ON oil_lots(organization_id, lot_number);

CREATE TRIGGER trg_oil_lots_updated_at
  BEFORE UPDATE ON oil_lots FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Kvaliteta ulja
CREATE TABLE oil_quality (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  lot_id UUID NOT NULL REFERENCES oil_lots(id) ON DELETE CASCADE,
  analyzed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  lab_name TEXT,
  acidity_pct NUMERIC(4,2),
  peroxide_value NUMERIC(6,1),
  k232 NUMERIC(5,3),
  k270 NUMERIC(5,3),
  delta_k NUMERIC(5,3),
  polyphenols_mg_kg NUMERIC(7,1),
  tocopherols_mg_kg NUMERIC(7,1),
  sensory_score NUMERIC(4,1),
  defects_median NUMERIC(4,1),
  fruity_median NUMERIC(4,1),
  category TEXT CHECK (category IN ('extra_virgin', 'virgin', 'lampante')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_oil_quality_lot ON oil_quality(lot_id);

-- Sustavi navodnjavanja
CREATE TABLE irrigation_systems (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID NOT NULL REFERENCES groves(id) ON DELETE CASCADE,
  system_type TEXT NOT NULL CHECK (system_type IN ('drip', 'micro_sprinkler', 'manual', 'flood', 'other')),
  zone_name TEXT,
  capacity_lph NUMERIC(10,1),
  emitters_count INTEGER,
  emitter_flow_lph NUMERIC(6,2),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_irrigation_systems_grove ON irrigation_systems(grove_id);

CREATE TRIGGER trg_irrigation_systems_updated_at
  BEFORE UPDATE ON irrigation_systems FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Evidencija navodnjavanja
CREATE TABLE irrigation_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  system_id UUID REFERENCES irrigation_systems(id) ON DELETE SET NULL,
  grove_id UUID NOT NULL REFERENCES groves(id) ON DELETE CASCADE,
  irrigated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  duration_minutes INTEGER NOT NULL,
  water_liters NUMERIC(10,1),
  water_per_m2_l NUMERIC(6,2),
  source TEXT CHECK (source IN ('automatic', 'manual', 'schedule')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_irrigation_logs_grove ON irrigation_logs(grove_id);
CREATE INDEX idx_irrigation_logs_date ON irrigation_logs(irrigated_at);

-- Rasporedi navodnjavanja
CREATE TABLE irrigation_schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  system_id UUID REFERENCES irrigation_systems(id) ON DELETE CASCADE,
  grove_id UUID NOT NULL REFERENCES groves(id) ON DELETE CASCADE,
  schedule_type TEXT NOT NULL DEFAULT 'manual' CHECK (schedule_type IN ('manual', 'automatic', 'recommended')),
  day_of_week INTEGER[],
  start_time TIME,
  duration_minutes INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT true,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_irrigation_schedules_updated_at
  BEFORE UPDATE ON irrigation_schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Evidencija održavanja tla
CREATE TABLE ground_maintenance_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID NOT NULL REFERENCES groves(id) ON DELETE CASCADE,
  maintenance_type TEXT NOT NULL CHECK (maintenance_type IN ('mowing', 'mulching', 'herbicide', 'manual_clearing', 'mechanical_tilling', 'brush_clearing', 'firebreak')),
  performed_by UUID REFERENCES auth.users(id),
  performed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  area_m2 NUMERIC(10,1),
  cost_eur NUMERIC(10,2),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_ground_maintenance_grove ON ground_maintenance_logs(grove_id);

-- Pokrovne kulture
CREATE TABLE cover_crops (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID NOT NULL REFERENCES groves(id) ON DELETE CASCADE,
  crop_type TEXT NOT NULL CHECK (crop_type IN ('clover', 'vetch', 'rye', 'grass_mix', 'spontaneous', 'other')),
  sown_at TIMESTAMPTZ,
  incorporated_at TIMESTAMPTZ,
  area_m2 NUMERIC(10,1),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_cover_crops_grove ON cover_crops(grove_id);

-- Protupožarni pojasevi
CREATE TABLE fire_prevention (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID NOT NULL REFERENCES groves(id) ON DELETE CASCADE,
  cleared_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  strip_width_m NUMERIC(5,1),
  strip_length_m NUMERIC(7,1),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_fire_prevention_grove ON fire_prevention(grove_id);
