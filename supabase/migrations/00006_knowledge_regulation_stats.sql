-- Kategorije baze znanja
CREATE TABLE knowledge_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  parent_id UUID REFERENCES knowledge_categories(id),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Izvori znanja
CREATE TABLE knowledge_sources (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  url TEXT,
  source_type TEXT NOT NULL CHECK (source_type IN ('faculty', 'agency', 'ministry', 'journal', 'advisory', 'other')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Članci baze znanja
CREATE TABLE knowledge_articles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  summary TEXT,
  category_id UUID REFERENCES knowledge_categories(id),
  source_id UUID REFERENCES knowledge_sources(id),
  author TEXT,
  published_at TIMESTAMPTZ,
  tags TEXT[],
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_knowledge_articles_category ON knowledge_articles(category_id);
CREATE INDEX idx_knowledge_articles_tags ON knowledge_articles USING GIN(tags);

CREATE TRIGGER trg_knowledge_articles_updated_at
  BEFORE UPDATE ON knowledge_articles FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Praćeni feedovi/stranice
CREATE TABLE monitored_feeds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_id UUID REFERENCES knowledge_sources(id),
  url TEXT NOT NULL,
  feed_type TEXT NOT NULL DEFAULT 'rss' CHECK (feed_type IN ('rss', 'atom', 'web_scrape')),
  check_interval_hours INTEGER NOT NULL DEFAULT 12,
  last_checked_at TIMESTAMPTZ,
  last_item_hash TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Obavijesti iz praćenih izvora
CREATE TABLE source_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  feed_id UUID REFERENCES monitored_feeds(id) ON DELETE SET NULL,
  source_id UUID REFERENCES knowledge_sources(id),
  title TEXT NOT NULL,
  content TEXT,
  url TEXT,
  alert_type TEXT NOT NULL DEFAULT 'info' CHECK (alert_type IN ('disease', 'pest', 'work', 'regulation', 'info')),
  region TEXT,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_source_alerts_type ON source_alerts(alert_type);
CREATE INDEX idx_source_alerts_date ON source_alerts(published_at);

-- ARKOD parcele
CREATE TABLE arkod_parcels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID REFERENCES groves(id) ON DELETE SET NULL,
  arkod_id TEXT NOT NULL,
  land_use_code TEXT,
  land_use_name TEXT,
  area_ha NUMERIC(10,4),
  geometry GEOMETRY(Polygon, 4326),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_arkod_parcels_org ON arkod_parcels(organization_id);
CREATE INDEX idx_arkod_parcels_arkod_id ON arkod_parcels(arkod_id);

CREATE TRIGGER trg_arkod_parcels_updated_at
  BEFORE UPDATE ON arkod_parcels FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Upisnik maslinika (NN 103/24)
CREATE TABLE olive_register (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID REFERENCES groves(id) ON DELETE SET NULL,
  reporting_year INTEGER NOT NULL,
  total_trees INTEGER NOT NULL DEFAULT 0,
  productive_trees INTEGER NOT NULL DEFAULT 0,
  production_kg NUMERIC(10,2),
  oil_stock_liters NUMERIC(10,2),
  table_olives_kg NUMERIC(10,2),
  submitted_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_olive_register_org ON olive_register(organization_id);
CREATE UNIQUE INDEX idx_olive_register_year ON olive_register(organization_id, grove_id, reporting_year);

CREATE TRIGGER trg_olive_register_updated_at
  BEFORE UPDATE ON olive_register FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Certifikati
CREATE TABLE certifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  cert_type TEXT NOT NULL CHECK (cert_type IN ('organic', 'pdo', 'pgi', 'globalgap', 'iso', 'other')),
  cert_name TEXT NOT NULL,
  issuer TEXT,
  issued_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  cert_number TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'expired', 'suspended')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_certifications_org ON certifications(organization_id);

CREATE TRIGGER trg_certifications_updated_at
  BEFORE UPDATE ON certifications FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Evidencija usklađenosti
CREATE TABLE compliance_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  certification_id UUID REFERENCES certifications(id) ON DELETE SET NULL,
  inspection_date TIMESTAMPTZ NOT NULL,
  inspector TEXT,
  finding TEXT,
  corrective_action TEXT,
  resolved_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_compliance_logs_org ON compliance_logs(organization_id);

-- Troškovi
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  grove_id UUID REFERENCES groves(id) ON DELETE SET NULL,
  tree_id UUID REFERENCES trees(id) ON DELETE SET NULL,
  expense_type TEXT NOT NULL CHECK (expense_type IN ('product', 'labor', 'equipment', 'service', 'fuel', 'certification', 'other')),
  description TEXT NOT NULL,
  amount_eur NUMERIC(10,2) NOT NULL,
  expense_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  receipt_path TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_expenses_org ON expenses(organization_id);
CREATE INDEX idx_expenses_grove ON expenses(grove_id);
CREATE INDEX idx_expenses_date ON expenses(expense_date);

-- Generirani izvještaji
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_by UUID REFERENCES auth.users(id),
  report_type TEXT NOT NULL CHECK (report_type IN ('harvest', 'costs', 'health', 'work', 'annual', 'olive_register', 'custom')),
  title TEXT NOT NULL,
  parameters JSONB,
  storage_path TEXT,
  format TEXT NOT NULL DEFAULT 'pdf' CHECK (format IN ('pdf', 'csv', 'xlsx')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_reports_org ON reports(organization_id);
