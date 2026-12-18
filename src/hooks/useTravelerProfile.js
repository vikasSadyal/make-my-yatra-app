import { useEffect, useState } from 'react';
import {
  getTravelerProfile,
  saveTravelerProfile,
} from '../db/offlineStore';
import { subscribeAuthProfileSync } from './useCustomerAuth';

const listeners = new Set();

/**
 * Shares the saved offline traveler profile across Home, Booking, and Support screens.
 */
export function useTravelerProfile() {
  const [profile, setProfile] = useState(() => getTravelerProfile());

  useEffect(() => {
    const onChange = (nextProfile) => setProfile(nextProfile);
    const onAuthSync = () => setProfile(getTravelerProfile());
    listeners.add(onChange);
    const unsubscribeAuth = subscribeAuthProfileSync(onAuthSync);
    return () => {
      listeners.delete(onChange);
      unsubscribeAuth();
    };
  }, []);

  const updateProfile = (partial) => {
    const next = saveTravelerProfile(partial);
    listeners.forEach((notify) => notify(next));
    return next;
  };

  return { profile, updateProfile };
}
