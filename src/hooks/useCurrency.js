import { useEffect, useState } from 'react';
import { formatCurrencyPrice } from '../constants/currency';
import {
  getSelectedCurrency,
  setSelectedCurrency,
} from '../db/offlineStore';

const listeners = new Set();

/**
 * React hook sharing the selected display currency across all screens via SQLite.
 */
export function useCurrency() {
  const [currency, setCurrency] = useState(() => getSelectedCurrency());

  useEffect(() => {
    const onChange = (nextCode) => setCurrency(nextCode);
    listeners.add(onChange);
    return () => {
      listeners.delete(onChange);
    };
  }, []);

  const updateCurrency = (nextCode) => {
    setSelectedCurrency(nextCode);
    listeners.forEach((notify) => notify(nextCode));
  };

  return {
    currency,
    updateCurrency,
    formatPrice: (inrPrice) => formatCurrencyPrice(inrPrice, currency),
  };
}
