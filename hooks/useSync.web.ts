import { useState } from 'react';

export function useSync() {
  const [syncing] = useState(false);
  const [pendingCount] = useState(0);
  const [pendingPhotos] = useState(0);
  const [lastSync] = useState<Date | null>(null);

  const doSync = async () => {};
  const refreshCounts = async () => {};

  return { syncing, pendingCount, pendingPhotos, lastSync, doSync, refreshCounts };
}
