import { supabase } from './supabase';

// --- Interfaces ---

export interface KnowledgeCategory {
  id: string;
  name: string;
  slug: string;
  parent_id?: string;
  sort_order: number;
  created_at: string;
}

export interface KnowledgeSource {
  id: string;
  name: string;
  url?: string;
  source_type: 'faculty' | 'agency' | 'ministry' | 'journal' | 'advisory' | 'other';
  created_at: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  summary?: string;
  category_id?: string;
  source_id?: string;
  author?: string;
  published_at?: string;
  tags?: string[];
  is_published: boolean;
  created_at: string;
  updated_at: string;
  category?: KnowledgeCategory;
  source?: KnowledgeSource;
}

export interface SourceAlert {
  id: string;
  feed_id?: string;
  source_id?: string;
  title: string;
  content?: string;
  url?: string;
  alert_type: 'disease' | 'pest' | 'work' | 'regulation' | 'info';
  region?: string;
  published_at?: string;
  created_at: string;
  source?: KnowledgeSource;
}

export interface Certification {
  id: string;
  organization_id: string;
  cert_type: 'organic' | 'pdo' | 'pgi' | 'globalgap' | 'iso' | 'other';
  cert_name: string;
  issuer?: string;
  issued_at?: string;
  expires_at?: string;
  cert_number?: string;
  status: 'active' | 'pending' | 'expired' | 'suspended';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface OliveRegister {
  id: string;
  organization_id: string;
  grove_id?: string;
  reporting_year: number;
  total_trees: number;
  productive_trees: number;
  production_kg?: number;
  oil_stock_liters?: number;
  table_olives_kg?: number;
  submitted_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// --- Knowledge ---

export async function fetchCategories() {
  const { data, error } = await supabase
    .from('knowledge_categories')
    .select('*')
    .order('sort_order');

  if (error) throw error;
  return (data ?? []) as KnowledgeCategory[];
}

export async function fetchSources() {
  const { data, error } = await supabase
    .from('knowledge_sources')
    .select('*')
    .order('name');

  if (error) throw error;
  return (data ?? []) as KnowledgeSource[];
}

export async function fetchArticles(filters?: { categoryId?: string; search?: string }) {
  let query = supabase
    .from('knowledge_articles')
    .select('*, category:knowledge_categories(*), source:knowledge_sources(*)')
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  if (filters?.categoryId) query = query.eq('category_id', filters.categoryId);
  if (filters?.search) query = query.ilike('title', `%${filters.search}%`);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as KnowledgeArticle[];
}

export async function fetchArticle(id: string) {
  const { data, error } = await supabase
    .from('knowledge_articles')
    .select('*, category:knowledge_categories(*), source:knowledge_sources(*)')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data as KnowledgeArticle;
}

// --- Alerts ---

export async function fetchSourceAlerts(limit = 20) {
  const { data, error } = await supabase
    .from('source_alerts')
    .select('*, source:knowledge_sources(*)')
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []) as SourceAlert[];
}

// --- Certifications ---

export async function fetchCertifications(organizationId: string) {
  const { data, error } = await supabase
    .from('certifications')
    .select('*')
    .eq('organization_id', organizationId)
    .order('expires_at', { ascending: true });

  if (error) throw error;
  return (data ?? []) as Certification[];
}

export async function createCertification(cert: Partial<Certification>) {
  const { data, error } = await supabase
    .from('certifications')
    .insert(cert)
    .select()
    .single();

  if (error) throw error;
  return data as Certification;
}

// --- Olive Register ---

export async function fetchOliveRegister(organizationId: string) {
  const { data, error } = await supabase
    .from('olive_register')
    .select('*')
    .eq('organization_id', organizationId)
    .order('reporting_year', { ascending: false });

  if (error) throw error;
  return (data ?? []) as OliveRegister[];
}

export async function createOliveRegister(entry: Partial<OliveRegister>) {
  const { data, error } = await supabase
    .from('olive_register')
    .insert(entry)
    .select()
    .single();

  if (error) throw error;
  return data as OliveRegister;
}

// --- Helpers ---

export function getAlertTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    disease: 'Bolest',
    pest: 'Štetnik',
    work: 'Rad',
    regulation: 'Regulativa',
    info: 'Informacija',
  };
  return labels[type] || type;
}

export function getAlertTypeColor(type: string): string {
  const colors: Record<string, string> = {
    disease: '#D32F2F',
    pest: '#F57C00',
    work: '#1976D2',
    regulation: '#7B1FA2',
    info: '#388E3C',
  };
  return colors[type] || '#757575';
}

export function getAlertTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    disease: 'medical',
    pest: 'bug',
    work: 'construct',
    regulation: 'document-text',
    info: 'information-circle',
  };
  return icons[type] || 'information-circle';
}

export function getCertTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    organic: 'Ekološki',
    pdo: 'PDO (ZOI)',
    pgi: 'PGI (ZOZP)',
    globalgap: 'GlobalGAP',
    iso: 'ISO',
    other: 'Ostalo',
  };
  return labels[type] || type;
}

export function getCertStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    active: 'Aktivan',
    pending: 'U tijeku',
    expired: 'Istekao',
    suspended: 'Suspendiran',
  };
  return labels[status] || status;
}

export function getCertStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: '#388E3C',
    pending: '#F57C00',
    expired: '#D32F2F',
    suspended: '#757575',
  };
  return colors[status] || '#757575';
}

export function getSourceTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    faculty: 'Fakultet',
    agency: 'Agencija',
    ministry: 'Ministarstvo',
    journal: 'Časopis',
    advisory: 'Savjetodavna',
    other: 'Ostalo',
  };
  return labels[type] || type;
}
