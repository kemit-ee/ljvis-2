import type { Driver } from '../../types';

/** Koondvormi `drivers` tuleb API-st kas massiivi või JSON-stringina. */
export const parseDrivers = (drivers: unknown): Driver[] => {
  if (Array.isArray(drivers)) return drivers as Driver[];
  if (typeof drivers === 'string') {
    try {
      const parsed: unknown = JSON.parse(drivers);
      return Array.isArray(parsed) ? (parsed as Driver[]) : [];
    } catch {
      return [];
    }
  }
  return [];
};
