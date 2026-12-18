import * as SQLite from 'expo-sqlite';
import { SAMPLE_BOOKINGS, TRAVEL_CATALOG } from '../data/travelData';

const db = SQLite.openDatabaseSync('makesmyyatra.db');
const CATALOG_VERSION = 'v3-origin';
const BOOKINGS_VERSION = 'v2-auth-scoped';

let isInitialized = false;

/**
 * Creates local SQLite tables on first access and seeds offline demo data.
 */
function ensureInitialized() {
  if (isInitialized) return;

  db.execSync(`
    CREATE TABLE IF NOT EXISTS saved_packages (
      id TEXT PRIMARY KEY,
      saved_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS callback_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      route_note TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cached_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  const existingCatalog = db.getFirstSync(
    'SELECT value FROM cached_meta WHERE key = ?',
    ['catalog_json']
  );
  const existingVersion = db.getFirstSync(
    'SELECT value FROM cached_meta WHERE key = ?',
    ['catalog_version']
  );
  if (!existingCatalog || existingVersion?.value !== CATALOG_VERSION) {
    db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
      'catalog_json',
      JSON.stringify(TRAVEL_CATALOG),
    ]);
    db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
      'catalog_version',
      CATALOG_VERSION,
    ]);
    db.runSync(
      'INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)',
      ['last_synced_at', new Date().toLocaleTimeString()]
    );
  }

  const existingBookings = db.getFirstSync(
    'SELECT value FROM cached_meta WHERE key = ?',
    ['bookings_json']
  );
  const existingBookingsVersion = db.getFirstSync(
    'SELECT value FROM cached_meta WHERE key = ?',
    ['bookings_version']
  );
  const demoIds = new Set(['MMY-CAB-4821', 'MMY-HTL-9034', 'MMY-FLT-3107']);
  if (!existingBookings || existingBookingsVersion?.value !== BOOKINGS_VERSION) {
    db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
      'bookings_json',
      JSON.stringify([]),
    ]);
    db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
      'bookings_version',
      BOOKINGS_VERSION,
    ]);
  } else {
    try {
      const parsed = JSON.parse(existingBookings.value);
      if (Array.isArray(parsed) && parsed.some((b) => demoIds.has(b.id))) {
        const cleaned = parsed.filter((b) => !demoIds.has(b.id));
        db.runSync(
          'INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)',
          ['bookings_json', JSON.stringify(cleaned)]
        );
      }
    } catch {
      db.runSync(
        'INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)',
        ['bookings_json', JSON.stringify([])]
      );
    }
  }

  isInitialized = true;
}

/**
 * Reads cached catalog items and last sync timestamp from SQLite.
 */
export function getCachedCatalog() {
  ensureInitialized();
  const row = db.getFirstSync('SELECT value FROM cached_meta WHERE key = ?', [
    'catalog_json',
  ]);
  const syncedRow = db.getFirstSync(
    'SELECT value FROM cached_meta WHERE key = ?',
    ['last_synced_at']
  );

  return {
    items: row ? JSON.parse(row.value) : TRAVEL_CATALOG,
    lastSyncedAt: syncedRow ? syncedRow.value : 'Just now',
  };
}

/**
 * Finds a single package from the cached catalog by ID.
 */
export function getPackageById(id) {
  const { items } = getCachedCatalog();
  return items.find((item) => item.id === id) || null;
}

/**
 * Refreshes the local catalog cache and timestamp when online.
 */
export function refreshCatalogCache(items = TRAVEL_CATALOG) {
  ensureInitialized();
  const now = new Date().toLocaleTimeString();
  db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
    'catalog_json',
    JSON.stringify(items),
  ]);
  db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
    'last_synced_at',
    now,
  ]);
  return now;
}

/**
 * Reads saved trip vouchers from SQLite scoped to the signed-in user.
 * Returns [] when no customer is signed in so unauthenticated users never see saved trips.
 */
export function getCachedBookings(ownerKey) {
  ensureInitialized();
  if (!ownerKey) {
    return [];
  }
  const row = db.getFirstSync('SELECT value FROM cached_meta WHERE key = ?', [
    'bookings_json',
  ]);
  const all = row ? JSON.parse(row.value) : SAMPLE_BOOKINGS;
  return Array.isArray(all)
    ? all.filter((booking) => booking.ownerKey === ownerKey)
    : [];
}

function readAllCachedBookings() {
  ensureInitialized();
  const row = db.getFirstSync('SELECT value FROM cached_meta WHERE key = ?', [
    'bookings_json',
  ]);
  if (!row) return [];
  try {
    const parsed = JSON.parse(row.value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const CATEGORY_LABELS = {
  cabs: 'Cab Booking',
  hotels: 'Hotel Stay',
  flights: 'Domestic Flight',
};

/**
 * Saves a new customer booking locally scoped to the signed-in account.
 */
export function addOfflineBooking(
  { pkg, travelerName, phone, travelDate, applyPromo, ownerKey },
  isOnline
) {
  ensureInitialized();
  if (!ownerKey) {
    return null;
  }
  const existing = readAllCachedBookings();
  const shortId = Date.now().toString().slice(-4);
  const prefix =
    pkg.category === 'hotels'
      ? 'HTL'
      : pkg.category === 'flights'
        ? 'FLT'
        : 'CAB';

  const newBooking = {
    id: `MMY-${prefix}-${shortId}`,
    ownerKey,
    type: CATEGORY_LABELS[pkg.category] || 'Travel Booking',
    title: pkg.title,
    date: travelDate,
    status: isOnline ? 'Confirmed' : 'Pending Sync',
    details: `Traveler: ${travelerName} (${phone}) • Price: ${pkg.price}`,
    location: pkg.subtitle,
    paidStatus: applyPromo
      ? 'Promo WELCOME10 applied • Saved on phone'
      : 'Standard fare • Saved on phone',
  };

  const updated = [newBooking, ...existing];
  db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
    'bookings_json',
    JSON.stringify(updated),
  ]);
  return newBooking;
}

/**
 * Deletes a locally cached booking voucher by ID.
 */
export function removeOfflineBooking(bookingId, ownerKey) {
  ensureInitialized();
  const updated = readAllCachedBookings().filter(
    (b) => !(b.id === bookingId && (!ownerKey || b.ownerKey === ownerKey))
  );
  db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
    'bookings_json',
    JSON.stringify(updated),
  ]);
  return ownerKey ? getCachedBookings(ownerKey) : [];
}

/**
 * Returns all saved package IDs stored on the phone.
 */
export function getSavedPackageIds() {
  ensureInitialized();
  const rows = db.getAllSync('SELECT id FROM saved_packages');
  return rows.map((row) => row.id);
}

/**
 * Toggles a package ID in SQLite and returns the updated list of saved IDs.
 */
export function toggleSavedPackageId(id) {
  ensureInitialized();
  const existing = db.getFirstSync(
    'SELECT id FROM saved_packages WHERE id = ?',
    [id]
  );

  if (existing) {
    db.runSync('DELETE FROM saved_packages WHERE id = ?', [id]);
  } else {
    db.runSync('INSERT INTO saved_packages (id, saved_at) VALUES (?, ?)', [
      id,
      new Date().toISOString(),
    ]);
  }

  return getSavedPackageIds();
}

/**
 * Returns all callback inquiries (newest first) from SQLite.
 */
export function getInquiries() {
  ensureInitialized();
  return db.getAllSync(
    'SELECT id, customer_name, route_note, status, created_at FROM callback_inquiries ORDER BY id DESC'
  );
}

/**
 * Saves a callback inquiry locally as Synced (online) or Pending Sync (offline).
 */
export function addInquiry(customerName, routeNote, isOnline) {
  ensureInitialized();
  const status = isOnline ? 'Synced' : 'Pending Sync';
  db.runSync(
    'INSERT INTO callback_inquiries (customer_name, route_note, status, created_at) VALUES (?, ?, ?, ?)',
    [customerName, routeNote, status, new Date().toLocaleTimeString()]
  );
  return { status, items: getInquiries() };
}

/**
 * Marks all queued offline inquiries and bookings as Synced/Confirmed once online.
 */
export function syncPendingInquiries() {
  ensureInitialized();
  const result = db.runSync(
    "UPDATE callback_inquiries SET status = 'Synced' WHERE status = 'Pending Sync'"
  );

  const bookings = readAllCachedBookings();
  let updatedBookings = 0;
  const syncedBookings = bookings.map((b) => {
    if (b.status === 'Pending Sync') {
      updatedBookings += 1;
      return { ...b, status: 'Confirmed' };
    }
    return b;
  });

  if (updatedBookings > 0) {
    db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
      'bookings_json',
      JSON.stringify(syncedBookings),
    ]);
  }

  return result.changes + updatedBookings;
}

/**
 * Reads the user's preferred display currency from SQLite (defaults to INR).
 */
export function getSelectedCurrency() {
  ensureInitialized();
  const row = db.getFirstSync('SELECT value FROM cached_meta WHERE key = ?', [
    'selected_currency',
  ]);
  return row ? row.value : 'INR';
}

/**
 * Saves the selected display currency in SQLite for offline persistence.
 */
export function setSelectedCurrency(currencyCode) {
  ensureInitialized();
  db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
    'selected_currency',
    currencyCode,
  ]);
  return currencyCode;
}

/**
 * Reads saved traveler details from SQLite for form auto-fill.
 */
export function getTravelerProfile() {
  ensureInitialized();
  const row = db.getFirstSync('SELECT value FROM cached_meta WHERE key = ?', [
    'traveler_profile_json',
  ]);
  if (!row) {
    return { name: '', phone: '', email: '' };
  }
  try {
    const parsed = JSON.parse(row.value);
    return {
      name: String(parsed?.name || ''),
      phone: String(parsed?.phone || ''),
      email: String(parsed?.email || ''),
    };
  } catch {
    return { name: '', phone: '', email: '' };
  }
}

/**
 * Saves traveler details into SQLite so booking and support forms pre-fill.
 */
export function saveTravelerProfile(profile) {
  ensureInitialized();
  const current = getTravelerProfile();
  const next = {
    name: profile?.name !== undefined ? String(profile.name).trim() : current.name,
    phone:
      profile?.phone !== undefined ? String(profile.phone).trim() : current.phone,
    email:
      profile?.email !== undefined ? String(profile.email).trim() : current.email,
  };
  db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
    'traveler_profile_json',
    JSON.stringify(next),
  ]);
  return next;
}

/**
 * Reads the persisted theme preference ('light' or 'dark') from SQLite.
 */
export function getThemeMode() {
  ensureInitialized();
  const row = db.getFirstSync('SELECT value FROM cached_meta WHERE key = ?', [
    'theme_mode',
  ]);
  return row?.value === 'dark' ? 'dark' : 'light';
}

/**
 * Persists the selected theme mode ('light' or 'dark') in SQLite.
 */
export function setThemeMode(mode) {
  ensureInitialized();
  const safeMode = mode === 'dark' ? 'dark' : 'light';
  db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
    'theme_mode',
    safeMode,
  ]);
  return safeMode;
}

/**
 * Reads the saved customer auth session (tokens and synced account details) from SQLite.
 */
export function getAuthSession() {
  ensureInitialized();
  const row = db.getFirstSync('SELECT value FROM cached_meta WHERE key = ?', [
    'customer_auth_session',
  ]);
  if (!row) return null;
  try {
    const parsed = JSON.parse(row.value);
    if (!parsed || !parsed.accessToken) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Persists the customer auth session in SQLite so login survives app restarts offline.
 */
export function saveAuthSession(session) {
  ensureInitialized();
  if (!session || !session.accessToken) {
    return clearAuthSession();
  }
  db.runSync('INSERT OR REPLACE INTO cached_meta (key, value) VALUES (?, ?)', [
    'customer_auth_session',
    JSON.stringify(session),
  ]);
  return session;
}

/**
 * Removes the saved customer auth session from SQLite on sign out.
 */
export function clearAuthSession() {
  ensureInitialized();
  db.runSync('DELETE FROM cached_meta WHERE key = ?', ['customer_auth_session']);
  return null;
}
