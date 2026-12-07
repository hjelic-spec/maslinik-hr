export async function addToSyncQueue(
  _tableName: string,
  _recordId: string,
  _action: 'insert' | 'update' | 'delete',
  _payload: Record<string, unknown>,
) {
  // no-op on web
}

export async function getPendingSyncCount(): Promise<number> {
  return 0;
}

export async function syncToServer(): Promise<{ synced: number; failed: number }> {
  return { synced: 0, failed: 0 };
}

export async function pullFromServer(_organizationId: string): Promise<void> {
  // no-op on web
}

export async function getOfflineGroves(_organizationId: string) {
  return [];
}

export async function getOfflineTrees(_groveId: string) {
  return [];
}
