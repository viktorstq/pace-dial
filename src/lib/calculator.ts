export type DistanceUnit = 'km' | 'mi';

export interface SplitTime {
  minutes: number;
  seconds: number;
}

export interface MilestoneSplit {
  label: string;
  distanceKm: number;
  distanceInUnit: number;
  elapsedMinutes: number;
  achievable: boolean;
}

export const KM_PER_MILE = 1.609344;
export const DEFAULT_DURATION_MINUTES = 360;

export const STANDARD_MILESTONES_KM = [
  { label: '5K', km: 5 },
  { label: '10K', km: 10 },
  { label: 'Half Marathon', km: 21.0975 },
  { label: 'Marathon', km: 42.195 },
  { label: '50K', km: 50 },
  { label: '50 mi', km: 50 * KM_PER_MILE },
  { label: '100K', km: 100 },
  { label: '100 mi', km: 100 * KM_PER_MILE },
] as const;

function isPositiveFinite(value: number): boolean {
  return Number.isFinite(value) && value > 0;
}

/**
 * Calculates total distance covered for a given event duration and pace.
 */
export function calculateDistance(durationMinutes: number, paceMinutesPerUnit: number): number {
  if (!isPositiveFinite(durationMinutes) || !isPositiveFinite(paceMinutesPerUnit)) {
    return 0;
  }
  return durationMinutes / paceMinutesPerUnit;
}

/**
 * Calculates required pace (minutes per unit) to cover a distance in a given duration.
 */
export function calculatePace(distance: number, durationMinutes: number): number {
  if (!isPositiveFinite(distance) || !isPositiveFinite(durationMinutes)) {
    return 0;
  }
  return durationMinutes / distance;
}

/**
 * Calculates elapsed time in minutes for a distance at a given pace.
 */
export function calculateTime(distance: number, paceMinutesPerUnit: number): number {
  if (!isPositiveFinite(distance) || !isPositiveFinite(paceMinutesPerUnit)) {
    return 0;
  }
  return distance * paceMinutesPerUnit;
}

/**
 * Calculates average speed in units per hour from a pace in minutes per unit.
 */
export function calculateSpeed(paceMinutesPerUnit: number): number {
  if (!isPositiveFinite(paceMinutesPerUnit)) {
    return 0;
  }
  return 60 / paceMinutesPerUnit;
}

/**
 * Splits decimal minutes into whole minutes and seconds (0-59),
 * avoiding 60-second rounding overflow (e.g. 3.9999 min -> 4:00, not 3:60).
 */
export function splitMinutes(minutes: number): SplitTime {
  const safeMinutes = isPositiveFinite(minutes) ? minutes : 0;
  const totalSeconds = Math.round(safeMinutes * 60);
  return {
    minutes: Math.floor(totalSeconds / 60),
    seconds: totalSeconds % 60,
  };
}

/**
 * Formats a pace in decimal minutes as MM:SS (e.g. "05:30").
 */
export function formatPace(paceMinutes: number): string {
  const { minutes, seconds } = splitMinutes(paceMinutes);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Formats an elapsed duration in minutes as H:MM:SS (or MM:SS under 1 hour).
 */
export function formatDuration(totalMinutes: number): string {
  const safeMinutes = isPositiveFinite(totalMinutes) ? totalMinutes : 0;
  const totalSeconds = Math.round(safeMinutes * 60);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Combines whole minutes and seconds into decimal minutes.
 */
export function combineToMinutes(minutes: number, seconds: number): number {
  const safeMinutes = Number.isFinite(minutes) ? minutes : 0;
  const safeSeconds = Number.isFinite(seconds) ? seconds : 0;
  return safeMinutes + safeSeconds / 60;
}

/**
 * Converts a pace value between min/km and min/mi.
 */
export function convertPace(
  paceMinutesPerUnit: number,
  from: DistanceUnit,
  to: DistanceUnit,
): number {
  if (!isPositiveFinite(paceMinutesPerUnit)) return 0;
  if (from === to) return paceMinutesPerUnit;
  return from === 'km' ? paceMinutesPerUnit * KM_PER_MILE : paceMinutesPerUnit / KM_PER_MILE;
}

/**
 * Converts a distance value between km and mi.
 */
export function convertDistance(distance: number, from: DistanceUnit, to: DistanceUnit): number {
  if (!isPositiveFinite(distance)) return 0;
  if (from === to) return distance;
  return from === 'km' ? distance / KM_PER_MILE : distance * KM_PER_MILE;
}

/**
 * Computes split ETAs for standard race milestones at the given pace and event duration.
 */
export function getMilestoneSplits(
  paceMinutesPerUnit: number,
  durationMinutes: number,
  unit: DistanceUnit,
): MilestoneSplit[] {
  return STANDARD_MILESTONES_KM.map((milestone) => {
    const distanceInUnit = convertDistance(milestone.km, 'km', unit);
    const elapsedMinutes = calculateTime(distanceInUnit, paceMinutesPerUnit);
    return {
      label: milestone.label,
      distanceKm: milestone.km,
      distanceInUnit,
      elapsedMinutes,
      achievable: elapsedMinutes > 0 && elapsedMinutes <= durationMinutes + 1e-9,
    };
  });
}
