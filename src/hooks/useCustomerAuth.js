import { useEffect, useState } from 'react';
import {
  clearAuthSession,
  getAuthSession,
  saveAuthSession,
  saveTravelerProfile,
} from '../db/offlineStore';
import {
  fetchCustomerProfile,
  loginCustomer,
  signupCustomer,
  updateCustomerProfile,
} from '../services/authApi';

const authListeners = new Set();
const profileListeners = new Set();

function broadcastSession(nextSession) {
  authListeners.forEach((notify) => notify(nextSession));
}

function syncLocalTravelerFromUser(user) {
  if (!user) return;
  const partial = {};
  if (user.name) partial.name = user.name;
  if (user.phone) partial.phone = user.phone;
  if (user.email) partial.email = user.email;
  if (Object.keys(partial).length > 0) {
    saveTravelerProfile(partial);
    profileListeners.forEach((notify) => notify());
  }
}

/**
 * Allows hooks/components to observe profile sync triggered by auth login.
 */
export function subscribeAuthProfileSync(listener) {
  profileListeners.add(listener);
  return () => profileListeners.delete(listener);
}

/**
 * Manages persisted customer session, backend sign-in/sign-up, and profile syncing.
 */
export function useCustomerAuth() {
  const [session, setSession] = useState(() => getAuthSession());

  useEffect(() => {
    const onChange = (nextSession) => setSession(nextSession);
    authListeners.add(onChange);
    return () => {
      authListeners.delete(onChange);
    };
  }, []);

  const persistSession = (nextSession) => {
    const saved = saveAuthSession(nextSession);
    broadcastSession(saved);
    if (saved?.user) {
      syncLocalTravelerFromUser(saved.user);
    }
    return saved;
  };

  const signIn = async ({ username, identifier, password }) => {
    const nextSession = await loginCustomer({ username, identifier, password });
    return persistSession(nextSession);
  };

  const signUp = async ({
    firstName,
    lastName,
    name,
    email,
    username,
    password,
    confirmPassword,
  }) => {
    const nextSession = await signupCustomer({
      firstName,
      lastName,
      name,
      email,
      username,
      password,
      confirmPassword,
    });
    return persistSession(nextSession);
  };

  const syncProfile = async () => {
    const current = getAuthSession();
    if (!current?.accessToken) {
      throw new Error('Sign in to sync your customer profile.');
    }

    const { profile, tokens } = await fetchCustomerProfile(current);
    return persistSession({
      ...current,
      ...tokens,
      user: {
        ...current.user,
        ...profile,
      },
      lastSyncedAt: new Date().toLocaleTimeString(),
    });
  };

  const updateRemoteProfile = async (partial) => {
    const current = getAuthSession();
    if (!current?.accessToken) {
      return null;
    }

    const { profile, tokens } = await updateCustomerProfile(current, partial);
    return persistSession({
      ...current,
      ...tokens,
      user: {
        ...current.user,
        ...profile,
        ...partial,
      },
      lastSyncedAt: new Date().toLocaleTimeString(),
    });
  };

  const signOut = () => {
    clearAuthSession();
    broadcastSession(null);
  };

  return {
    session,
    user: session?.user || null,
    isSignedIn: Boolean(session?.accessToken),
    signIn,
    signUp,
    syncProfile,
    updateRemoteProfile,
    signOut,
  };
}
