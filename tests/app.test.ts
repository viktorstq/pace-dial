import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { DistanceSlider } from '../src/lib/distanceSlider';
import { initApp } from '../src/main';

const htmlTemplate = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

function mountApp(url = '/'): void {
  window.history.replaceState(null, '', url);
  const bodyMatch = htmlTemplate.match(/<body>([\s\S]*)<\/body>/i);
  document.body.innerHTML = (bodyMatch?.[1] ?? '').replace(/<script[\s\S]*?<\/script>/i, '');
  initApp(document);
}

afterEach(() => {
  document.body.innerHTML = '';
  window.history.replaceState(null, '', '/');
});

describe('pace-dial app integration', () => {
  it('mounts with default 6h duration, target distance, and milestone splits', () => {
    mountApp();

    const dial = document.querySelector<DistanceSlider>('#pace-dial');
    const badge = document.querySelector('#duration-badge');
    const targetDistance = document.querySelector<HTMLInputElement>('#target-distance');
    const rows = document.querySelectorAll('#splits-body tr');

    expect(dial?.duration).toBe(360);
    expect(badge?.textContent).toBe('6h');
    expect(targetDistance?.value).toBe('60.00');
    expect(rows.length).toBeGreaterThanOrEqual(6);
  });

  it('updates distance and milestones when switching event duration presets', () => {
    mountApp();

    const btn12h = document.querySelector<HTMLButtonElement>('button[data-duration="720"]');
    btn12h?.click();

    const dial = document.querySelector<DistanceSlider>('#pace-dial');
    const badge = document.querySelector('#duration-badge');
    const targetDistance = document.querySelector<HTMLInputElement>('#target-distance');

    expect(dial?.duration).toBe(720);
    expect(badge?.textContent).toBe('12h');
    expect(targetDistance?.value).toBe('120.00');
    expect(btn12h?.getAttribute('aria-pressed')).toBe('true');
  });

  it('computes required pace when user enters a target distance', () => {
    mountApp();

    const dial = document.querySelector<DistanceSlider>('#pace-dial');
    const targetDistance = document.querySelector<HTMLInputElement>('#target-distance');
    if (targetDistance) {
      targetDistance.value = '72';
      targetDistance.dispatchEvent(new Event('input', { bubbles: true }));
    }

    expect(dial?.pace).toBe(5);
    expect(dial?.shadowRoot?.querySelector('.pace-value')?.textContent).toBe('05:00');
  });

  it('converts pace and target distance when toggling between km and mi', () => {
    mountApp();

    const miBtn = document.querySelector<HTMLButtonElement>('button[data-unit="mi"]');
    const dial = document.querySelector<DistanceSlider>('#pace-dial');
    const targetDistance = document.querySelector<HTMLInputElement>('#target-distance');

    miBtn?.click();

    expect(dial?.unit).toBe('mi');
    expect(miBtn?.getAttribute('aria-pressed')).toBe('true');
    // 60 km in miles is ~37.28 mi
    expect(Number(targetDistance?.value)).toBeCloseTo(37.28, 1);
  });

  it('restores valid state from URL search params', () => {
    mountApp('/?duration=180&pace=5&unit=km');

    const dial = document.querySelector<DistanceSlider>('#pace-dial');
    const badge = document.querySelector('#duration-badge');
    const targetDistance = document.querySelector<HTMLInputElement>('#target-distance');

    expect(dial?.duration).toBe(180);
    expect(dial?.pace).toBe(5);
    expect(badge?.textContent).toBe('3h');
    expect(targetDistance?.value).toBe('36.00');
  });

  it('supports custom duration hours and minutes and clamps out-of-range target distance on blur', () => {
    mountApp();

    const customBtn = document.querySelector<HTMLButtonElement>('#custom-duration-btn');
    const customPanel = document.querySelector<HTMLElement>('#custom-duration-panel');
    const hoursInput = document.querySelector<HTMLInputElement>('#custom-hours');
    const minutesInput = document.querySelector<HTMLInputElement>('#custom-minutes');
    const dial = document.querySelector<DistanceSlider>('#pace-dial');
    const badge = document.querySelector('#duration-badge');

    customBtn?.click();
    expect(customPanel?.hidden).toBe(false);
    expect(customBtn?.getAttribute('aria-expanded')).toBe('true');

    if (hoursInput && minutesInput) {
      hoursInput.value = '2';
      minutesInput.value = '30';
      hoursInput.dispatchEvent(new Event('input', { bubbles: true }));
    }

    expect(dial?.duration).toBe(150);
    expect(badge?.textContent).toBe('2h 30m');

    const targetDistance = document.querySelector<HTMLInputElement>('#target-distance');
    if (targetDistance) {
      targetDistance.value = '500';
      targetDistance.dispatchEvent(new Event('input', { bubbles: true }));
      targetDistance.dispatchEvent(new Event('blur'));
      // 150 min at min pace 3:00/km = max 50.00 km
      expect(dial?.pace).toBe(3);
      expect(targetDistance.value).toBe('50.00');
    }
  });
});
