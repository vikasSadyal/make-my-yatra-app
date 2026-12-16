import { useEffect, useState } from 'react';
import NetInfo, { useNetInfo } from '@react-native-community/netinfo';
import {
  getPendingInquiryCount,
  refreshCatalogCache,
  syncPendingInquiries,
} from '../db/offlineStore';

/**
 * Subscribes to live device network state and auto-syncs queued offline items on reconnect.
 */
export function useNetworkStatus() {
  const netInfo = useNetInfo();
  const [syncVersion, setSyncVersion] = useState(0);
  const [lastSyncedAt, setLastSyncedAt] = useState('Just now');

  const isOnline =
    netInfo.isConnected !== false && netInfo.isInternetReachable !== false;

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const online =
        state.isConnected !== false && state.isInternetReachable !== false;
      if (online) {
        syncPendingInquiries();
        const updatedTime = refreshCatalogCache();
        setLastSyncedAt(updatedTime);
        setSyncVersion((prev) => prev + 1);
      }
    });

    return () => unsubscribe();
  }, []);

  return {
    isOnline,
    connectionType: netInfo.type || 'unknown',
    lastSyncedAt,
    pendingCount: getPendingInquiryCount(),
    syncVersion,
  };
}
