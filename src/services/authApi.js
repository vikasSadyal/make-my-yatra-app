const API_ORIGIN = 'https://makesmyyatra.com';
const AUTH_TIMEOUT_MS = 8000;

/**
 * Runs a fetch call with an explicit timeout and parsed JSON/text payload.
 */
async function requestJson(path, { method = 'GET', body, headers = {} } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AUTH_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_ORIGIN}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { rawText: text };
      }
    }

    return { ok: response.ok, status: response.status, data };
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error('Request timed out. Check your signal and try again.');
    }
    throw new Error('Unable to reach makesmyyatra.com right now.');
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Extracts a human-readable error message from Django/DRF error responses.
 */
function formatApiError(data, status) {
  if (!data) {
    return `Server returned HTTP ${status}.`;
  }
  if (typeof data === 'string') {
    return data;
  }
  if (typeof data.detail === 'string') {
    return data.detail;
  }
  if (typeof data.message === 'string') {
    return data.message;
  }
  if (typeof data.error === 'string') {
    return data.error;
  }
  if (Array.isArray(data.non_field_errors) && data.non_field_errors.length) {
    return String(data.non_field_errors[0]);
  }
  if (typeof data === 'object' && !data.rawText) {
    const firstEntry = Object.entries(data).find(
      ([key, val]) =>
        key !== 'status' &&
        (typeof val === 'string' || (Array.isArray(val) && val.length > 0))
    );
    if (firstEntry) {
      const [field, val] = firstEntry;
      const msg = Array.isArray(val) ? String(val[0]) : String(val);
      return `${field}: ${msg}`;
    }
  }
  return `Authentication failed (HTTP ${status}).`;
}

/**
 * Normalizes JWT / token fields across SimpleJWT or custom response objects.
 */
function extractTokens(data) {
  if (!data || typeof data !== 'object') {
    return { accessToken: '', refreshToken: '', tokenScheme: 'Bearer' };
  }

  const tokenSource =
    data.tokens && typeof data.tokens === 'object'
      ? data.tokens
      : data.data && typeof data.data === 'object'
        ? data.data
        : data;

  const accessToken = String(
    tokenSource.access ||
      tokenSource.access_token ||
      tokenSource.token ||
      tokenSource.key ||
      ''
  );
  const refreshToken = String(
    tokenSource.refresh || tokenSource.refresh_token || ''
  );
  const tokenScheme =
    !tokenSource.access && !tokenSource.access_token && tokenSource.key
      ? 'Token'
      : 'Bearer';

  return { accessToken, refreshToken, tokenScheme };
}

/**
 * Normalizes customer profile fields matching /api/customer/profile/.
 */
export function normalizeProfilePayload(data) {
  const source =
    data?.user ||
    data?.customer ||
    data?.profile ||
    (data?.data && typeof data.data === 'object' ? data.data : data) ||
    {};

  const firstName = String(source.first_name || '').trim();
  const lastName = String(source.last_name || '').trim();
  const combinedName = [firstName, lastName].filter(Boolean).join(' ').trim();

  return {
    id: source.id !== undefined ? String(source.id) : '',
    firstName,
    lastName,
    name: String(
      source.full_name || source.name || combinedName || source.username || ''
    ).trim(),
    phone: String(
      source.phone ||
        source.phone_number ||
        source.mobile ||
        source.mobile_number ||
        ''
    ).trim(),
    email: String(source.email || '').trim(),
    username: String(source.username || '').trim(),
  };
}

/**
 * Signs in an existing customer against POST /api/customer/login/ ({ username, password }).
 */
export async function loginCustomer({ username, identifier, password }) {
  const cleanUsername = String(username || identifier || '').trim();

  const res = await requestJson('/api/customer/login/', {
    method: 'POST',
    body: {
      username: cleanUsername,
      password: String(password || ''),
    },
  });

  if (!res.ok) {
    throw new Error(formatApiError(res.data, res.status));
  }

  const tokens = extractTokens(res.data);
  if (!tokens.accessToken) {
    throw new Error(
      'Login response did not contain an access token. Please try Website Login.'
    );
  }

  let profile = normalizeProfilePayload(res.data);
  try {
    const fetched = await fetchCustomerProfile(tokens);
    profile = fetched.profile;
  } catch {
    if (!profile.username) {
      profile.username = cleanUsername;
    }
  }

  return {
    ...tokens,
    user: profile,
    signedInAt: new Date().toISOString(),
    lastSyncedAt: new Date().toLocaleTimeString(),
  };
}

/**
 * Registers a new customer against POST /api/customer/signup/ matching backend fields:
 * { first_name, last_name, email, username, password, confirm_password }.
 */
export async function signupCustomer({
  firstName,
  lastName,
  name,
  email,
  username,
  password,
  confirmPassword,
}) {
  const fallbackParts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const cleanFirstName = String(firstName || fallbackParts[0] || '').trim();
  const cleanLastName = String(
    lastName || fallbackParts.slice(1).join(' ')
  ).trim();
  const cleanEmail = String(email || '').trim();
  const cleanUsername = String(username || cleanEmail).trim();
  const cleanPassword = String(password || '');
  const cleanConfirm = String(confirmPassword ?? cleanPassword);

  const res = await requestJson('/api/customer/signup/', {
    method: 'POST',
    body: {
      first_name: cleanFirstName,
      last_name: cleanLastName,
      email: cleanEmail,
      username: cleanUsername,
      password: cleanPassword,
      confirm_password: cleanConfirm,
    },
  });

  if (!res.ok) {
    throw new Error(formatApiError(res.data, res.status));
  }

  const createdUser = normalizeProfilePayload(res.data);
  const tokens = extractTokens(res.data);
  if (tokens.accessToken) {
    return {
      ...tokens,
      user: createdUser,
      signedInAt: new Date().toISOString(),
      lastSyncedAt: new Date().toLocaleTimeString(),
    };
  }

  // Signup returns 201 user object without tokens, so immediately sign in with username.
  const session = await loginCustomer({
    username: createdUser.username || cleanUsername,
    password: cleanPassword,
  });

  return {
    ...session,
    user: {
      ...createdUser,
      ...session.user,
    },
  };
}

/**
 * Refreshes an expired access token via POST /api/customer/token/refresh/.
 */
export async function refreshAuthToken(refreshToken) {
  if (!refreshToken) {
    throw new Error('Session expired. Please sign in again.');
  }

  const res = await requestJson('/api/customer/token/refresh/', {
    method: 'POST',
    body: { refresh: refreshToken },
  });

  if (!res.ok) {
    throw new Error(formatApiError(res.data, res.status));
  }

  const tokens = extractTokens(res.data);
  if (!tokens.accessToken) {
    throw new Error('Unable to refresh session. Please sign in again.');
  }

  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken || refreshToken,
    tokenScheme: tokens.tokenScheme,
  };
}

/**
 * Runs an authenticated request with JWT Bearer header and automatic 401 refresh retry.
 */
export async function authorizedRequest(
  path,
  { accessToken, refreshToken, tokenScheme = 'Bearer' },
  options = {}
) {
  const sendWithToken = async (token, scheme) =>
    requestJson(path, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `${scheme} ${token}`,
      },
    });

  let res = await sendWithToken(accessToken, tokenScheme);
  let activeTokens = { accessToken, refreshToken, tokenScheme };

  if (res.status === 401 && refreshToken) {
    activeTokens = await refreshAuthToken(refreshToken);
    res = await sendWithToken(
      activeTokens.accessToken,
      activeTokens.tokenScheme
    );
  }

  if (!res.ok) {
    throw new Error(formatApiError(res.data, res.status));
  }

  return { data: res.data, tokens: activeTokens };
}

/**
 * Fetches authenticated customer profile from GET /api/customer/profile/.
 */
export async function fetchCustomerProfile(sessionTokens) {
  const { data, tokens } = await authorizedRequest(
    '/api/customer/profile/',
    sessionTokens,
    { method: 'GET' }
  );

  return {
    profile: normalizeProfilePayload(data),
    tokens,
  };
}

/**
 * Updates editable profile fields (first_name, last_name) on PATCH /api/customer/profile/.
 */
export async function updateCustomerProfile(sessionTokens, partialProfile) {
  const parts = String(partialProfile?.name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const firstName = String(
    partialProfile?.firstName ?? parts[0] ?? ''
  ).trim();
  const lastName = String(
    partialProfile?.lastName ?? parts.slice(1).join(' ')
  ).trim();

  const body = {
    ...(firstName ? { first_name: firstName } : {}),
    ...(lastName !== undefined ? { last_name: lastName } : {}),
  };

  try {
    const { data, tokens } = await authorizedRequest(
      '/api/customer/profile/',
      sessionTokens,
      { method: 'PATCH', body }
    );
    return { profile: normalizeProfilePayload(data), tokens };
  } catch {
    const { data, tokens } = await authorizedRequest(
      '/api/customer/profile/',
      sessionTokens,
      { method: 'PUT', body }
    );
    return { profile: normalizeProfilePayload(data), tokens };
  }
}
