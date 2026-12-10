import { describe, expect, it } from 'vitest';
import {
  calculateDistance,
  calculatePace,
  calculateSpeed,
  calculateTime,
  combineToMinutes,
  convertDistance,
  convertPace,
  formatDuration,
  formatPace,
  getMilestoneSplits,
  KM_PER_MILE,
  splitMinutes,
} from '../src/lib/calculator';

describe('calculator', () => {
  describe('calculateDistance', () => {
    it('computes distance for a 6-hour run at 6:00/km', () => {
      expect(calculateDistance(360, 6)).toBe(60);
    });

    it('computes distance at 5:30/km for 360 minutes', () => {
      expect(calculateDistance(360, 5.5)).toBeCloseTo(65.4545, 4);
    });

    it('returns 0 for non-positive or non-finite inputs', () => {
      expect(calculateDistance(0, 6)).toBe(0);
      expect(calculateDistance(360, 0)).toBe(0);
      expect(calculateDistance(360, -5)).toBe(0);
      expect(calculateDistance(Number.NaN, 5)).toBe(0);
    });
  });

  describe('calculatePace & calculateTime & calculateSpeed', () => {
    it('computes pace from distance and duration', () => {
      expect(calculatePace(60, 360)).toBe(6);
      expect(calculatePace(42.195, 240)).toBeCloseTo(5.6879, 4);
    });

    it('computes elapsed time from distance and pace', () => {
      expect(calculateTime(10, 4.5)).toBe(45);
    });

    it('computes speed in units per hour', () => {
      expect(calculateSpeed(6)).toBe(10);
      expect(calculateSpeed(5)).toBe(12);
      expect(calculateSpeed(0)).toBe(0);
    });
  });

  describe('splitMinutes & formatPace', () => {
    it('splits whole and fractional minutes accurately', () => {
      expect(splitMinutes(5.5)).toEqual({ minutes: 5, seconds: 30 });
      expect(splitMinutes(4.25)).toEqual({ minutes: 4, seconds: 15 });
    });

    it('rolls 60 rounded seconds over into the next minute instead of producing :60', () => {
      expect(splitMinutes(3.9999)).toEqual({ minutes: 4, seconds: 0 });
      expect(formatPace(3.9999)).toBe('04:00');
      expect(formatPace(5.999)).toBe('06:00');
    });

    it('zero-pads single-digit minutes and seconds', () => {
      expect(formatPace(4 + 5 / 60)).toBe('04:05');
      expect(formatPace(0)).toBe('00:00');
    });
  });

  describe('formatDuration', () => {
    it('formats durations under 1 hour as MM:SS and >= 1 hour as H:MM:SS', () => {
      expect(formatDuration(25.5)).toBe('25:30');
      expect(formatDuration(60)).toBe('1:00:00');
      expect(formatDuration(360)).toBe('6:00:00');
      expect(formatDuration(90.9999)).toBe('1:31:00');
    });
  });

  describe('combineToMinutes & unit conversions', () => {
    it('combines minutes and seconds to decimal minutes', () => {
      expect(combineToMinutes(5, 30)).toBe(5.5);
    });

    it('converts paces and distances between km and mi', () => {
      expect(convertPace(5, 'km', 'km')).toBe(5);
      expect(convertPace(5, 'km', 'mi')).toBeCloseTo(5 * KM_PER_MILE, 6);
      expect(convertPace(8, 'mi', 'km')).toBeCloseTo(8 / KM_PER_MILE, 6);

      expect(convertDistance(10, 'km', 'mi')).toBeCloseTo(10 / KM_PER_MILE, 6);
      expect(convertDistance(10, 'mi', 'km')).toBeCloseTo(10 * KM_PER_MILE, 6);
    });
  });

  describe('getMilestoneSplits', () => {
    it('marks milestones achievable within event duration', () => {
      const splits = getMilestoneSplits(6, 360, 'km'); // 60 km in 6h
      const marathon = splits.find((s) => s.label === 'Marathon');
      const hundredK = splits.find((s) => s.label === '100K');

      expect(marathon?.achievable).toBe(true);
      expect(marathon?.elapsedMinutes).toBeCloseTo(42.195 * 6, 4);
      expect(hundredK?.achievable).toBe(false);
    });

    it('computes identical physical elapsed time regardless of display unit', () => {
      const kmSplits = getMilestoneSplits(5, 360, 'km');
      const miSplits = getMilestoneSplits(convertPace(5, 'km', 'mi'), 360, 'mi');

      const kmMarathon = kmSplits.find((s) => s.label === 'Marathon');
      const miMarathon = miSplits.find((s) => s.label === 'Marathon');
      expect(kmMarathon?.elapsedMinutes).toBeCloseTo(miMarathon?.elapsedMinutes ?? 0, 5);
    });
  });
});
