-- Grant table privileges to authenticated role
-- RLS handles row-level filtering; these grants allow table-level access

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  organizations,
  organization_members,
  groves,
  trees,
  tree_photos,
  tree_growth_series,
  tree_observations,
  disease_detections,
  work_types,
  work_logs,
  work_calendar,
  calendar_templates,
  weather_data,
  weather_alerts,
  weather_stations,
  phenology_observations,
  phenology_templates,
  soil_analyses,
  leaf_analyses,
  fertilization_plans,
  fertilization_logs,
  pest_traps,
  trap_counts,
  pest_thresholds,
  spray_logs,
  plant_protection_products,
  harvests,
  oil_pressings,
  oil_quality,
  oil_lots,
  ground_maintenance_logs,
  cover_crops,
  fire_prevention,
  irrigation_systems,
  irrigation_logs,
  irrigation_schedules,
  arkod_parcels,
  olive_register,
  certifications,
  compliance_logs,
  knowledge_articles,
  knowledge_categories,
  knowledge_sources,
  source_alerts,
  monitored_feeds,
  expenses,
  reports
TO authenticated;

-- Anon role needs SELECT on knowledge tables (public read)
GRANT SELECT ON TABLE
  knowledge_articles,
  knowledge_categories,
  knowledge_sources
TO anon;
