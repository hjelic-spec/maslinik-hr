import { supabase } from './supabase';

// --- Interfaces ---

export interface Expense {
  id: string;
  organization_id: string;
  grove_id?: string;
  tree_id?: string;
  expense_type: 'product' | 'labor' | 'equipment' | 'service' | 'fuel' | 'certification' | 'other';
  description: string;
  amount_eur: number;
  expense_date: string;
  receipt_path?: string;
  notes?: string;
  created_at: string;
}

export interface Report {
  id: string;
  organization_id: string;
  created_by?: string;
  report_type: 'harvest' | 'costs' | 'health' | 'work' | 'annual' | 'olive_register' | 'custom';
  title: string;
  parameters?: Record<string, unknown>;
  storage_path?: string;
  format: 'pdf' | 'csv' | 'xlsx';
  created_at: string;
}

export interface DashboardStats {
  totalGroves: number;
  totalTrees: number;
  totalHarvestKg: number;
  totalExpensesEur: number;
  totalWorkLogs: number;
  totalOilLiters: number;
}

// --- Expenses ---

export async function fetchExpenses(organizationId: string, filters?: { groveId?: string; year?: number }) {
  let query = supabase
    .from('expenses')
    .select('*')
    .eq('organization_id', organizationId)
    .order('expense_date', { ascending: false });

  if (filters?.groveId) query = query.eq('grove_id', filters.groveId);
  if (filters?.year) {
    query = query
      .gte('expense_date', `${filters.year}-01-01`)
      .lt('expense_date', `${filters.year + 1}-01-01`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Expense[];
}

export async function createExpense(expense: Partial<Expense>) {
  const { data, error } = await supabase
    .from('expenses')
    .insert(expense)
    .select()
    .single();

  if (error) throw error;
  return data as Expense;
}

// --- Reports ---

export async function fetchReports(organizationId: string) {
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .eq('organization_id', organizationId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Report[];
}

// --- Dashboard Stats ---

export async function fetchDashboardStats(organizationId: string): Promise<DashboardStats> {
  const [groves, trees, harvests, expenses, workLogs, pressings] = await Promise.all([
    supabase.from('groves').select('id', { count: 'exact', head: true }).eq('organization_id', organizationId),
    supabase.from('trees').select('id', { count: 'exact', head: true }).eq('organization_id', organizationId),
    supabase.from('harvests').select('quantity_kg').eq('organization_id', organizationId),
    supabase.from('expenses').select('amount_eur').eq('organization_id', organizationId),
    supabase.from('work_logs').select('id', { count: 'exact', head: true }).eq('organization_id', organizationId),
    supabase.from('oil_pressings').select('oil_liters').eq('organization_id', organizationId),
  ]);

  const totalHarvestKg = (harvests.data ?? []).reduce((sum, h) => sum + (h.quantity_kg || 0), 0);
  const totalExpensesEur = (expenses.data ?? []).reduce((sum, e) => sum + (e.amount_eur || 0), 0);
  const totalOilLiters = (pressings.data ?? []).reduce((sum, p) => sum + (p.oil_liters || 0), 0);

  return {
    totalGroves: groves.count ?? 0,
    totalTrees: trees.count ?? 0,
    totalHarvestKg,
    totalExpensesEur,
    totalWorkLogs: workLogs.count ?? 0,
    totalOilLiters,
  };
}

// --- Helpers ---

export function getExpenseTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    product: 'Sredstvo',
    labor: 'Rad',
    equipment: 'Oprema',
    service: 'Usluga',
    fuel: 'Gorivo',
    certification: 'Certifikacija',
    other: 'Ostalo',
  };
  return labels[type] || type;
}

export function getExpenseTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    product: 'flask',
    labor: 'people',
    equipment: 'build',
    service: 'briefcase',
    fuel: 'car',
    certification: 'shield-checkmark',
    other: 'ellipsis-horizontal',
  };
  return icons[type] || 'ellipsis-horizontal';
}

export function getExpenseTypeColor(type: string): string {
  const colors: Record<string, string> = {
    product: '#1976D2',
    labor: '#F57C00',
    equipment: '#7B1FA2',
    service: '#00897B',
    fuel: '#D32F2F',
    certification: '#388E3C',
    other: '#757575',
  };
  return colors[type] || '#757575';
}

export function getReportTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    harvest: 'Berba',
    costs: 'Troškovi',
    health: 'Zdravlje',
    work: 'Radovi',
    annual: 'Godišnji',
    olive_register: 'Upisnik',
    custom: 'Prilagođeni',
  };
  return labels[type] || type;
}
