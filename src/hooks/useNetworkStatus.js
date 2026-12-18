import { useEffect, useState } from 'react';
import NetInfo, { useNetInfo } from '@react-native-community/netinfo';
import {
  refreshCatalogCache,
  syncPendingInquiries,
} from '../db/offlineStore';

let sharedSyncVersion = 0;
let sharedLastSyncedAt = 'Just now';
let activeSubscribers = 0;
let netInfoUnsubscribe = null;
const syncListeners = new Set();

function ensureSharedNetworkSync() {
  if (netInfoUnsubscribe) return;
  netInfoUnsubscribe = NetInfo.addEventListener((state) => {
    const online =
      state.isConnected !== false && state.isInternetReachable !== false;
    if (online) {
      syncPendingInquiries();
      sharedLastSyncedAt = refreshCatalogCache();
      sharedSyncVersion += 1;
      syncListeners.forEach((notify) =>
        notify({
          syncVersion: sharedSyncVersion,
          lastSyncedAt: sharedLastSyncedAt,
        })
      );
    }
  });
}

/**
 * Subscribes to live device network state using a single shared auto-sync listener.
 */
export function useNetworkStatus() {
  const netInfo = useNetInfo();
  const [syncMeta, setSyncMeta] = useState(() => ({
    syncVersion: sharedSyncVersion,
    lastSyncedAt: sharedLastSyncedAt,
  }));

  useEffect(() => {
    activeSubscribers += 1;
    ensureSharedNetworkSync();
    syncListeners.add(setSyncMeta);

    return () => {
      syncListeners.delete(setSyncMeta);
      activeSubscribers -= 1;
      if (activeSubscribers <= 0 && netInfoUnsubscribe) {
        netInfoUnsubscribe();
        netInfoUnsubscribe = null;
      }
    };
  }, []);

  const isOnline =
    netInfo.isConnected !== false && netInfo.isInternetReachable !== false;

  return {
    isOnline,
    connectionType: netInfo.type || 'unknown',
    lastSyncedAt: syncMeta.lastSyncedAt,
    syncVersion: syncMeta.syncVersion,
  };
}
