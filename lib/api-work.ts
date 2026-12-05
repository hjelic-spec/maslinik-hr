import { supabase } from './supabase';
import type { WorkType, WorkLog } from './types';

// --- Work Types ---

export async function fetchWorkTypes() {
  const { data, error } = await supabase
    .from('work_types')
    .select('*')
    .order('category')
    .order('name');

  if (error) throw error;
  return (data ?? []) as WorkType[];
}

// --- Work Logs ---

export async function fetchWorkLogs(filters: {
  organizationId?: string;
  groveId?: string;
  treeId?: string;
  limit?: number;
}) {
  let query = supabase
    .from('work_logs')
    .select('*, work_type:work_types(*)')
    .order('performed_at', { ascending: false });

  if (filters.organizationId) query = query.eq('organization_id', filters.organizationId);
  if (filters.groveId) query = query.eq('grove_id', filters.groveId);
  if (filters.treeId) query = query.eq('tree_id', filters.treeId);
  if (filters.limit) query = query.limit(filters.limit);

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as WorkLog[];
}

export async function createWorkLog(log: Partial<WorkLog>) {
  const { data, error } = await supabase
    .from('work_logs')
    .insert(log)
    .select('*, work_type:work_types(*)')
    .single();

  if (error) throw error;
  return data as WorkLog;
}

// --- Calendar ---

export interface CalendarEntry {
  id: string;
  template_id?: string;
  organization_id?: string;
  work_type_id: string;
  title: string;
  description?: string;
  bbch_phase_start?: string;
  bbch_phase_end?: string;
  month_start?: number;
  month_end?: number;
  day_start?: number;
  day_end?: number;
  weather_condition?: string;
  priority: 'low' | 'normal' | 'high' | 'critical';
  work_type?: WorkType;
}

export async function fetchCalendarEntries(region?: string) {
  let query = supabase
    .from('work_calendar')
    .select('*, work_type:work_types(*)')
    .order('month_start')
    .order('day_start');

  if (region) {
    query = query.or(`template_id.is.null,template_id.in.(select id from calendar_templates where region='${region}' or region='sve')`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as CalendarEntry[];
}

export function getCalendarEntriesForMonth(entries: CalendarEntry[], month: number): CalendarEntry[] {
  return entries.filter((e) => {
    if (!e.month_start) return false;
    if (e.month_end && e.month_end >= e.month_start) {
      return month >= e.month_start && month <= e.month_end;
    }
    if (e.month_end && e.month_end < e.month_start) {
      return month >= e.month_start || month <= e.month_end;
    }
    return month === e.month_start;
  });
}

const MONTH_NAMES_HR = [
  'Siječanj', 'Veljača', 'Ožujak', 'Travanj', 'Svibanj', 'Lipanj',
  'Srpanj', 'Kolovoz', 'Rujan', 'Listopad', 'Studeni', 'Prosinac',
];

export function getMonthName(month: number): string {
  return MONTH_NAMES_HR[month - 1] ?? '';
}

const CATEGORY_LABELS: Record<string, string> = {
  rezidba: 'Rezidba',
  zastita: 'Zaštita bilja',
  gnojidba: 'Gnojidba',
  berba: 'Berba',
  navodnjavanje: 'Navodnjavanje',
  odrzavanje: 'Održavanje',
  ostalo: 'Ostalo',
};

export function getCategoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? category;
}

const CATEGORY_COLORS: Record<string, string> = {
  rezidba: '#6D4C41',
  zastita: '#E53935',
  gnojidba: '#43A047',
  berba: '#F9A825',
  navodnjavanje: '#1E88E5',
  odrzavanje: '#8D6E63',
  ostalo: '#78909C',
};

export function getCategoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? '#9E9E9E';
}

const PRIORITY_LABELS: Record<string, string> = {
  low: 'Nizak',
  normal: 'Normalan',
  high: 'Visok',
  critical: 'Kritičan',
};

export function getPriorityLabel(priority: string): string {
  return PRIORITY_LABELS[priority] ?? priority;
}
