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
