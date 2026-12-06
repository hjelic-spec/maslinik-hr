import { useEffect, useCallback, useRef, useState } from 'react';
import { useNetworkStatus } from './useNetworkStatus';
import { syncToServer, pullFromServer, getPendingSyncCount } from '../lib/sync-engine';
import { uploadPendingPhotos, getPendingPhotoCount } from '../lib/photo-queue';
import { useAuthStore } from '../stores/auth';

export function useSync() {
  const { isConnected } = useNetworkStatus();
  const { user } = useAuthStore();
  const orgId = user?.user_metadata?.organization_id ?? '';
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [syncing, setSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [pendingPhotos, setPendingPhotos] = useState(0);
  const [lastSync, setLastSync] = useState<Date | null>(null);

  const refreshCounts = useCallback(async () => {
    const [syncCount, photoCount] = await Promise.all([
      getPendingSyncCount(),
      getPendingPhotoCount(),
    ]);
    setPendingCount(syncCount);
    setPendingPhotos(photoCount);
  }, []);

  const doSync = useCallback(async () => {
    if (!isConnected || !orgId || syncing) return;

    setSyncing(true);
    try {
      await syncToServer();
      await uploadPendingPhotos();
      await pullFromServer(orgId);
      setLastSync(new Date());
      await refreshCounts();
    } catch {
      // silent — will retry next interval
    } finally {
      setSyncing(false);
    }
  }, [isConnected, orgId, syncing, refreshCounts]);

  useEffect(() => {
    refreshCounts();
  }, [refreshCounts]);

  useEffect(() => {
    if (isConnected && orgId) {
      doSync();
      intervalRef.current = setInterval(doSync, 5 * 60 * 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isConnected, orgId, doSync]);

  return { syncing, pendingCount, pendingPhotos, lastSync, doSync, refreshCounts };
}
