import { getDatabase } from './offline-db';
import { supabase } from './supabase';

type SyncQueueItem = {
  id: number;
  table_name: string;
  record_id: string;
  action: 'insert' | 'update' | 'delete';
  payload: string;
  created_at: string;
};

const TABLE_MAP: Record<string, string> = {
  offline_groves: 'groves',
  offline_trees: 'trees',
  offline_work_logs: 'work_logs',
  offline_harvests: 'harvests',
};

export async function addToSyncQueue(
  tableName: string,
  recordId: string,
  action: 'insert' | 'update' | 'delete',
  payload: Record<string, unknown>,
) {
  const db = await getDatabase();
  await db.runAsync(
    'INSERT INTO sync_queue (table_name, record_id, action, payload) VALUES (?, ?, ?, ?)',
    tableName, recordId, action, JSON.stringify(payload),
  );
}

export async function getPendingSyncCount(): Promise<number> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM sync_queue WHERE synced = 0',
  );
  return result?.count ?? 0;
}

export async function syncToServer(): Promise<{ synced: number; failed: number }> {
  const db = await getDatabase();
  const items = await db.getAllAsync<SyncQueueItem>(
    'SELECT * FROM sync_queue WHERE synced = 0 ORDER BY created_at ASC LIMIT 50',
  );

  let synced = 0;
  let failed = 0;

  for (const item of items) {
    const remoteTable = TABLE_MAP[item.table_name] || item.table_name;
    const payload = JSON.parse(item.payload);

    try {
      if (item.action === 'insert') {
        const { error } = await supabase.from(remoteTable).insert(payload);
        if (error) throw error;
      } else if (item.action === 'update') {
        const { error } = await supabase.from(remoteTable).update(payload).eq('id', item.record_id);
        if (error) throw error;
      } else if (item.action === 'delete') {
        const { error } = await supabase.from(remoteTable).delete().eq('id', item.record_id);
        if (error) throw error;
      }

      await db.runAsync('UPDATE sync_queue SET synced = 1 WHERE id = ?', item.id);
      await db.runAsync(
        `UPDATE ${item.table_name} SET is_dirty = 0 WHERE id = ?`,
        item.record_id,
      );
      synced++;
    } catch {
      failed++;
    }
  }

  return { synced, failed };
}

export async function pullFromServer(organizationId: string): Promise<void> {
  const db = await getDatabase();

  const lastSync = await db.getFirstAsync<{ value: string }>(
    "SELECT value FROM sync_meta WHERE key = 'last_pull'",
  );
  const since = lastSync?.value || '1970-01-01T00:00:00Z';

  const [grovesRes, treesRes, workRes, harvestsRes] = await Promise.all([
    supabase.from('groves').select('*').eq('organization_id', organizationId).gte('updated_at', since),
    supabase.from('trees').select('*').eq('organization_id', organizationId).gte('updated_at', since),
    supabase.from('work_logs').select('*').eq('organization_id', organizationId).gte('updated_at', since),
    supabase.from('harvests').select('*').eq('organization_id', organizationId).gte('updated_at', since),
  ]);

  for (const grove of grovesRes.data ?? []) {
    await db.runAsync(
      `INSERT OR REPLACE INTO offline_groves (id, organization_id, name, description, elevation_m, soil_type, region, area_hectares, updated_at, is_dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      grove.id, grove.organization_id, grove.name, grove.description,
      grove.elevation_m, grove.soil_type, grove.region, grove.area_hectares,
      grove.updated_at,
    );
  }

  for (const tree of treesRes.data ?? []) {
    await db.runAsync(
      `INSERT OR REPLACE INTO offline_trees (id, organization_id, grove_id, variety, year_planted, health_status, trunk_circumference_cm, canopy_diameter_m, notes, latitude, longitude, updated_at, is_dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      tree.id, tree.organization_id, tree.grove_id, tree.variety,
      tree.year_planted, tree.health_status, tree.trunk_circumference_cm,
      tree.canopy_diameter_m, tree.notes,
      tree.location?.coordinates?.[1], tree.location?.coordinates?.[0],
      tree.updated_at,
    );
  }

  for (const log of workRes.data ?? []) {
    await db.runAsync(
      `INSERT OR REPLACE INTO offline_work_logs (id, organization_id, grove_id, tree_id, work_type_id, work_date, duration_minutes, product_used, dose, notes, updated_at, is_dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      log.id, log.organization_id, log.grove_id, log.tree_id,
      log.work_type_id, log.work_date, log.duration_minutes,
      log.product_used, log.dose, log.notes, log.updated_at,
    );
  }

  for (const harvest of harvestsRes.data ?? []) {
    await db.runAsync(
      `INSERT OR REPLACE INTO offline_harvests (id, organization_id, grove_id, harvest_date, method, quantity_kg, ripeness_index, workers_count, hours_spent, notes, updated_at, is_dirty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      harvest.id, harvest.organization_id, harvest.grove_id,
      harvest.harvest_date, harvest.method, harvest.quantity_kg,
      harvest.ripeness_index, harvest.workers_count, harvest.hours_spent,
      harvest.notes, harvest.updated_at,
    );
  }

  await db.runAsync(
    "INSERT OR REPLACE INTO sync_meta (key, value) VALUES ('last_pull', ?)",
    new Date().toISOString(),
  );
}

export async function getOfflineGroves(organizationId: string) {
  const db = await getDatabase();
  return db.getAllAsync(
    'SELECT * FROM offline_groves WHERE organization_id = ? ORDER BY name',
    organizationId,
  );
}

export async function getOfflineTrees(groveId: string) {
  const db = await getDatabase();
  return db.getAllAsync(
    'SELECT * FROM offline_trees WHERE grove_id = ? ORDER BY variety',
    groveId,
  );
}
