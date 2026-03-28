import { useEffect, useState, useCallback } from 'react';
import { syncService, OrderSyncResult } from '@/lib/syncService';
import { useAuth } from '@/lib/auth-context';

export function useSyncService(autoStart: boolean = false, intervalMinutes: number = 30) {
  const { user } = useAuth();
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState<OrderSyncResult | null>(null);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(false);

  const syncNow = useCallback(async () => {
    if (!user) {
      console.error('Cannot sync: user not authenticated');
      return;
    }

    setIsSyncing(true);
    try {
      const result = await syncService.syncOrders(user.id);
      setLastSyncResult(result);
      return result;
    } finally {
      setIsSyncing(false);
    }
  }, [user]);

  const startAutoSync = useCallback(() => {
    if (!user) {
      console.error('Cannot start auto-sync: user not authenticated');
      return;
    }

    syncService.startAutoSync(user.id, intervalMinutes);
    setAutoSyncEnabled(true);
  }, [user, intervalMinutes]);

  const stopAutoSync = useCallback(() => {
    syncService.stopAutoSync();
    setAutoSyncEnabled(false);
  }, []);

  useEffect(() => {
    if (autoStart && user && !autoSyncEnabled) {
      startAutoSync();
    }

    return () => {
      if (autoSyncEnabled) {
        stopAutoSync();
      }
    };
  }, [autoStart, user, autoSyncEnabled, startAutoSync, stopAutoSync]);

  return {
    syncNow,
    isSyncing,
    lastSyncResult,
    autoSyncEnabled,
    startAutoSync,
    stopAutoSync
  };
}
