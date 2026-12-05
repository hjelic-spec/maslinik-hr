-- Maslinici
CREATE TABLE groves (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  location GEOMETRY(Polygon, 4326),
  centroid GEOMETRY(Point, 4326),
  altitude_m NUMERIC(6,1),
  soil_type TEXT,
  area_m2 NUMERIC(12,2),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_groves_org ON groves(organization_id);
CREATE INDEX idx_groves_location ON groves USING GIST(location);

CREATE TRIGGER trg_groves_updated_at
  BEFORE UPDATE ON groves FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Stabla
CREATE TABLE trees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID NOT NULL REFERENCES groves(id) ON DELETE CASCADE,
  location GEOMETRY(Point, 4326) NOT NULL,
  variety TEXT NOT NULL,
  planted_year INTEGER,
  health_status TEXT NOT NULL DEFAULT 'healthy' CHECK (health_status IN ('healthy', 'warning', 'diseased', 'dead', 'unknown')),
  trunk_circumference_cm NUMERIC(6,1),
  canopy_diameter_m NUMERIC(5,1),
  row_number INTEGER,
  tree_number INTEGER,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_trees_org ON trees(organization_id);
CREATE INDEX idx_trees_grove ON trees(grove_id);
CREATE INDEX idx_trees_location ON trees USING GIST(location);
CREATE INDEX idx_trees_variety ON trees(variety);

CREATE TRIGGER trg_trees_updated_at
  BEFORE UPDATE ON trees FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Fotografije stabala
CREATE TABLE tree_photos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  tree_id UUID NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  photo_type TEXT NOT NULL DEFAULT 'general' CHECK (photo_type IN ('general', 'growth', 'disease', 'phenology', 'before_work', 'after_work')),
  taken_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tree_photos_tree ON tree_photos(tree_id);

-- Time-lapse serije za praćenje rasta
CREATE TABLE tree_growth_series (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  tree_id UUID NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  interval_days INTEGER NOT NULL DEFAULT 30,
  reference_angle TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_growth_series_tree ON tree_growth_series(tree_id);

-- Zapažanja na terenu
CREATE TABLE tree_observations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  tree_id UUID NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
  observed_by UUID REFERENCES auth.users(id),
  observed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  health_status TEXT CHECK (health_status IN ('healthy', 'warning', 'diseased', 'dead', 'unknown')),
  fruit_load TEXT CHECK (fruit_load IN ('none', 'low', 'medium', 'high', 'very_high')),
  pest_observed TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tree_observations_tree ON tree_observations(tree_id);

-- AI detekcije bolesti
CREATE TABLE disease_detections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  tree_id UUID NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
  photo_id UUID REFERENCES tree_photos(id),
  disease_name TEXT NOT NULL,
  confidence NUMERIC(5,2) NOT NULL,
  model_output JSONB,
  recommendation TEXT,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_disease_detections_tree ON disease_detections(tree_id);
