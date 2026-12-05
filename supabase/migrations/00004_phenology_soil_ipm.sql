-- BBCH predlošci za masline
CREATE TABLE phenology_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  variety_group TEXT NOT NULL,
  region TEXT NOT NULL CHECK (region IN ('istra', 'kvarner', 'dalmacija', 'sve')),
  bbch_code TEXT NOT NULL,
  bbch_name TEXT NOT NULL,
  description TEXT,
  avg_start_month INTEGER CHECK (avg_start_month BETWEEN 1 AND 12),
  avg_start_day INTEGER CHECK (avg_start_day BETWEEN 1 AND 31),
  avg_end_month INTEGER CHECK (avg_end_month BETWEEN 1 AND 12),
  avg_end_day INTEGER CHECK (avg_end_day BETWEEN 1 AND 31),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Zapažanja fenoloških faza
CREATE TABLE phenology_observations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID REFERENCES groves(id) ON DELETE SET NULL,
  tree_id UUID REFERENCES trees(id) ON DELETE SET NULL,
  observed_by UUID REFERENCES auth.users(id),
  bbch_code TEXT NOT NULL,
  bbch_name TEXT,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  photo_id UUID REFERENCES tree_photos(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_phenology_obs_org ON phenology_observations(organization_id);
CREATE INDEX idx_phenology_obs_tree ON phenology_observations(tree_id);
CREATE INDEX idx_phenology_obs_date ON phenology_observations(observed_at);

-- Analize tla
CREATE TABLE soil_analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID NOT NULL REFERENCES groves(id) ON DELETE CASCADE,
  sampled_at TIMESTAMPTZ NOT NULL,
  lab_name TEXT,
  ph NUMERIC(4,2),
  nitrogen_pct NUMERIC(5,3),
  p2o5_ppm NUMERIC(7,1),
  k2o_ppm NUMERIC(7,1),
  cao_pct NUMERIC(5,2),
  mgo_pct NUMERIC(5,2),
  organic_matter_pct NUMERIC(5,2),
  ec_ms_cm NUMERIC(6,2),
  texture TEXT CHECK (texture IN ('sandy', 'loamy', 'clay', 'silty', 'mixed')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_soil_analyses_grove ON soil_analyses(grove_id);

-- Analize lista
CREATE TABLE leaf_analyses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID REFERENCES groves(id) ON DELETE SET NULL,
  tree_id UUID REFERENCES trees(id) ON DELETE SET NULL,
  sampled_at TIMESTAMPTZ NOT NULL,
  lab_name TEXT,
  n_pct NUMERIC(5,3),
  p_pct NUMERIC(5,3),
  k_pct NUMERIC(5,3),
  ca_pct NUMERIC(5,3),
  mg_pct NUMERIC(5,3),
  fe_ppm NUMERIC(7,1),
  b_ppm NUMERIC(7,1),
  zn_ppm NUMERIC(7,1),
  mn_ppm NUMERIC(7,1),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_leaf_analyses_grove ON leaf_analyses(grove_id);

-- Planovi gnojidbe
CREATE TABLE fertilization_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID NOT NULL REFERENCES groves(id) ON DELETE CASCADE,
  season_year INTEGER NOT NULL,
  based_on_soil_analysis_id UUID REFERENCES soil_analyses(id),
  based_on_leaf_analysis_id UUID REFERENCES leaf_analyses(id),
  recommendations JSONB,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_fertilization_plans_updated_at
  BEFORE UPDATE ON fertilization_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Evidencija gnojidbe
CREATE TABLE fertilization_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID REFERENCES groves(id) ON DELETE SET NULL,
  tree_id UUID REFERENCES trees(id) ON DELETE SET NULL,
  performed_by UUID REFERENCES auth.users(id),
  fertilizer_name TEXT NOT NULL,
  fertilizer_type TEXT CHECK (fertilizer_type IN ('mineral', 'organic', 'foliar', 'mixed')),
  dose_kg NUMERIC(8,2),
  dose_per_tree_kg NUMERIC(6,3),
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_fertilization_logs_grove ON fertilization_logs(grove_id);

-- Lovke u masliniku (IPM)
CREATE TABLE pest_traps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID NOT NULL REFERENCES groves(id) ON DELETE CASCADE,
  trap_type TEXT NOT NULL CHECK (trap_type IN ('mcphail', 'yellow_sticky', 'olipe', 'delta', 'other')),
  location GEOMETRY(Point, 4326),
  installed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  removed_at TIMESTAMPTZ,
  label TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pest_traps_grove ON pest_traps(grove_id);

-- Evidencija ulova
CREATE TABLE trap_counts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  trap_id UUID NOT NULL REFERENCES pest_traps(id) ON DELETE CASCADE,
  counted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  pest_species TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_trap_counts_trap ON trap_counts(trap_id);
CREATE INDEX idx_trap_counts_date ON trap_counts(counted_at);

-- Pragovi štetnosti
CREATE TABLE pest_thresholds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pest_species TEXT NOT NULL,
  trap_type TEXT NOT NULL,
  bbch_phase_start TEXT,
  bbch_phase_end TEXT,
  threshold_count INTEGER NOT NULL,
  threshold_period_days INTEGER NOT NULL DEFAULT 7,
  action_recommendation TEXT,
  source TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Registar sredstava za zaštitu bilja
CREATE TABLE plant_protection_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  active_substance TEXT NOT NULL,
  registration_number TEXT,
  withdrawal_days INTEGER NOT NULL DEFAULT 0,
  mrl_ppm NUMERIC(8,4),
  is_organic_allowed BOOLEAN NOT NULL DEFAULT false,
  target_pests TEXT[],
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Evidencija tretiranja
CREATE TABLE spray_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID REFERENCES groves(id) ON DELETE SET NULL,
  tree_id UUID REFERENCES trees(id) ON DELETE SET NULL,
  product_id UUID REFERENCES plant_protection_products(id),
  performed_by UUID REFERENCES auth.users(id),
  product_name TEXT NOT NULL,
  active_substance TEXT,
  dose_per_ha TEXT,
  water_volume_l NUMERIC(8,1),
  sprayed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  withdrawal_days INTEGER,
  withdrawal_until TIMESTAMPTZ,
  weather_conditions TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_spray_logs_grove ON spray_logs(grove_id);
CREATE INDEX idx_spray_logs_date ON spray_logs(sprayed_at);
