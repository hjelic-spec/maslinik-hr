-- Omogući RLS na svim tablicama s organization_id

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE groves ENABLE ROW LEVEL SECURITY;
ALTER TABLE trees ENABLE ROW LEVEL SECURITY;
ALTER TABLE tree_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE tree_growth_series ENABLE ROW LEVEL SECURITY;
ALTER TABLE tree_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE disease_detections ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE weather_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE weather_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE phenology_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE soil_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaf_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE fertilization_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE fertilization_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE pest_traps ENABLE ROW LEVEL SECURITY;
ALTER TABLE trap_counts ENABLE ROW LEVEL SECURITY;
ALTER TABLE spray_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE harvests ENABLE ROW LEVEL SECURITY;
ALTER TABLE oil_pressings ENABLE ROW LEVEL SECURITY;
ALTER TABLE oil_lots ENABLE ROW LEVEL SECURITY;
ALTER TABLE oil_quality ENABLE ROW LEVEL SECURITY;
ALTER TABLE irrigation_systems ENABLE ROW LEVEL SECURITY;
ALTER TABLE irrigation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE irrigation_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE ground_maintenance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE cover_crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE fire_prevention ENABLE ROW LEVEL SECURITY;
ALTER TABLE arkod_parcels ENABLE ROW LEVEL SECURITY;
ALTER TABLE olive_register ENABLE ROW LEVEL SECURITY;
ALTER TABLE certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- Organizacije: korisnik vidi samo svoje
CREATE POLICY org_select ON organizations FOR SELECT
  USING (id IN (SELECT user_organization_ids()));

CREATE POLICY org_insert ON organizations FOR INSERT
  WITH CHECK (true);

CREATE POLICY org_update ON organizations FOR UPDATE
  USING (id IN (SELECT om.organization_id FROM organization_members om WHERE om.user_id = auth.uid() AND om.role IN ('owner', 'editor')));

-- Članovi: korisnik vidi članove svojih organizacija
CREATE POLICY org_members_select ON organization_members FOR SELECT
  USING (organization_id IN (SELECT user_organization_ids()));

CREATE POLICY org_members_insert ON organization_members FOR INSERT
  WITH CHECK (organization_id IN (SELECT om.organization_id FROM organization_members om WHERE om.user_id = auth.uid() AND om.role = 'owner'));

CREATE POLICY org_members_delete ON organization_members FOR DELETE
  USING (organization_id IN (SELECT om.organization_id FROM organization_members om WHERE om.user_id = auth.uid() AND om.role = 'owner'));

-- Generička politika: SELECT za sve tablice s organization_id
-- Makro za kreiranje standardnih RLS politika
DO $$
DECLARE
  tbl TEXT;
  tbls TEXT[] := ARRAY[
    'groves', 'trees', 'tree_photos', 'tree_growth_series', 'tree_observations',
    'disease_detections', 'work_logs', 'work_calendar',
    'phenology_observations', 'soil_analyses', 'leaf_analyses', 'fertilization_plans',
    'fertilization_logs', 'pest_traps', 'trap_counts', 'spray_logs',
    'harvests', 'oil_pressings', 'oil_lots', 'oil_quality',
    'irrigation_systems', 'irrigation_logs', 'irrigation_schedules',
    'ground_maintenance_logs', 'cover_crops', 'fire_prevention',
    'arkod_parcels', 'olive_register', 'certifications', 'compliance_logs',
    'expenses', 'reports'
  ];
BEGIN
  FOREACH tbl IN ARRAY tbls LOOP
    EXECUTE format(
      'CREATE POLICY %I_org_select ON %I FOR SELECT USING (organization_id IN (SELECT user_organization_ids()))',
      tbl, tbl
    );
    EXECUTE format(
      'CREATE POLICY %I_org_insert ON %I FOR INSERT WITH CHECK (organization_id IN (SELECT user_organization_ids()))',
      tbl, tbl
    );
    EXECUTE format(
      'CREATE POLICY %I_org_update ON %I FOR UPDATE USING (organization_id IN (SELECT user_organization_ids()))',
      tbl, tbl
    );
    EXECUTE format(
      'CREATE POLICY %I_org_delete ON %I FOR DELETE USING (organization_id IN (SELECT user_organization_ids()))',
      tbl, tbl
    );
  END LOOP;
END $$;

-- Weather tablice: RLS preko grove_id → groves.organization_id
CREATE POLICY weather_data_select ON weather_data FOR SELECT
  USING (grove_id IN (SELECT id FROM groves WHERE organization_id IN (SELECT user_organization_ids())));
CREATE POLICY weather_data_insert ON weather_data FOR INSERT
  WITH CHECK (grove_id IN (SELECT id FROM groves WHERE organization_id IN (SELECT user_organization_ids())));
CREATE POLICY weather_data_update ON weather_data FOR UPDATE
  USING (grove_id IN (SELECT id FROM groves WHERE organization_id IN (SELECT user_organization_ids())));
CREATE POLICY weather_data_delete ON weather_data FOR DELETE
  USING (grove_id IN (SELECT id FROM groves WHERE organization_id IN (SELECT user_organization_ids())));

CREATE POLICY weather_alerts_select ON weather_alerts FOR SELECT
  USING (grove_id IN (SELECT id FROM groves WHERE organization_id IN (SELECT user_organization_ids())));
CREATE POLICY weather_alerts_insert ON weather_alerts FOR INSERT
  WITH CHECK (grove_id IN (SELECT id FROM groves WHERE organization_id IN (SELECT user_organization_ids())));
CREATE POLICY weather_alerts_update ON weather_alerts FOR UPDATE
  USING (grove_id IN (SELECT id FROM groves WHERE organization_id IN (SELECT user_organization_ids())));
CREATE POLICY weather_alerts_delete ON weather_alerts FOR DELETE
  USING (grove_id IN (SELECT id FROM groves WHERE organization_id IN (SELECT user_organization_ids())));

-- Javne tablice (bez organization_id) — čitanje za sve autenticirane korisnike
ALTER TABLE work_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE weather_stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE phenology_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE pest_thresholds ENABLE ROW LEVEL SECURITY;
ALTER TABLE plant_protection_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE monitored_feeds ENABLE ROW LEVEL SECURITY;
ALTER TABLE source_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY public_read_work_types ON work_types FOR SELECT USING (is_system = true OR organization_id IN (SELECT user_organization_ids()));
CREATE POLICY public_read_calendar_templates ON calendar_templates FOR SELECT TO authenticated USING (true);
CREATE POLICY public_read_weather_stations ON weather_stations FOR SELECT TO authenticated USING (true);
CREATE POLICY public_read_phenology_templates ON phenology_templates FOR SELECT TO authenticated USING (true);
CREATE POLICY public_read_pest_thresholds ON pest_thresholds FOR SELECT TO authenticated USING (true);
CREATE POLICY public_read_ppp ON plant_protection_products FOR SELECT TO authenticated USING (true);
CREATE POLICY public_read_knowledge_categories ON knowledge_categories FOR SELECT TO authenticated USING (true);
CREATE POLICY public_read_knowledge_sources ON knowledge_sources FOR SELECT TO authenticated USING (true);
CREATE POLICY public_read_knowledge_articles ON knowledge_articles FOR SELECT TO authenticated USING (is_published = true);
CREATE POLICY public_read_monitored_feeds ON monitored_feeds FOR SELECT TO authenticated USING (true);
CREATE POLICY public_read_source_alerts ON source_alerts FOR SELECT TO authenticated USING (true);

-- Custom work_types: korisnici mogu dodavati svoje
CREATE POLICY custom_work_types_insert ON work_types FOR INSERT
  WITH CHECK (is_system = false AND organization_id IN (SELECT user_organization_ids()));
CREATE POLICY custom_work_types_update ON work_types FOR UPDATE
  USING (is_system = false AND organization_id IN (SELECT user_organization_ids()));
