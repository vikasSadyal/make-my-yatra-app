import * as Updates from 'expo-updates';
import { TRAVEL_CATALOG } from '../data/travelData';
import {
  getCachedCatalog,
  refreshCatalogCache,
  syncPendingInquiries,
} from '../db/offlineStore';

// Replace with your live makesmyyatra.com API endpoint when backend docs are ready.
const API_BASE_URL = 'https://makesmyyatra.com/api';
const REQUEST_TIMEOUT_MS = 4000;

/**
 * Fetches JSON with an automatic timeout so poor mountain networks never hang the UI.
 */
async function fetchJsonWithTimeout(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Attempts a live catalog refresh when online, cleanly falling back to SQLite cache.
 */
export async function syncCatalogWithFallback(isOnline) {
  if (!isOnline) {
    return {
      ...getCachedCatalog(),
      source: 'offline-cache',
    };
  }

  try {
    // Future endpoint: `${API_BASE_URL}/catalog/`
    // For now we check if a JSON catalog endpoint exists; otherwise keep seeded catalog fresh.
    const data = await fetchJsonWithTimeout(`${API_BASE_URL}/catalog/`);
    const items = Array.isArray(data) ? data : TRAVEL_CATALOG;
    const lastSyncedAt = refreshCatalogCache(items);
    syncPendingInquiries();
    return { items, lastSyncedAt, source: 'live-api' };
  } catch {
    // Safe fallback to local SQLite cache if endpoint is not live yet or network drops.
    const lastSyncedAt = refreshCatalogCache(TRAVEL_CATALOG);
    syncPendingInquiries();
    return {
      ...getCachedCatalog(),
      lastSyncedAt,
      source: 'local-cache',
    };
  }
}

function compareVersions(a, b) {
  const pa = String(a || '0').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b || '0').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const va = pa[i] || 0;
    const vb = pb[i] || 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

/**
 * Checks OTA updates (in production EAS builds) and optional backend version API
 * to report whether the app is up to date.
 */
export async function checkAppUpdateStatus(currentVersion, isOnline) {
  if (!isOnline) {
    return {
      status: 'offline',
      currentVersion,
      message: 'Connect to internet to check for app updates.',
    };
  }

  if (!__DEV__ && Updates.isEnabled) {
    try {
      const ota = await Updates.checkForUpdateAsync();
      if (ota.isAvailable) {
        return {
          status: 'ota-available',
          currentVersion,
          message: 'A new app update is ready to install.',
        };
      }
    } catch {
      // Continue cleanly to API version check or up-to-date state
    }
  }

  try {
    const data = await fetchJsonWithTimeout(`${API_BASE_URL}/app-version/`);
    if (
      data?.latestVersion &&
      compareVersions(data.latestVersion, currentVersion) > 0
    ) {
      return {
        status: 'store-available',
        currentVersion,
        latestVersion: String(data.latestVersion),
        updateUrl: data.updateUrl || 'https://makesmyyatra.com/',
        message: `Update available: v${data.latestVersion}`,
      };
    }
  } catch {
    // Endpoint optional until backend provides /api/app-version/
  }

  return {
    status: 'up-to-date',
    currentVersion,
    message: `App is up to date (v${currentVersion}).`,
  };
}

/**
 * Downloads and applies an available Expo OTA update.
 */
export async function applyOtaUpdate() {
  if (__DEV__ || !Updates.isEnabled) return false;
  await Updates.fetchUpdateAsync();
  await Updates.reloadAsync();
  return true;
}
