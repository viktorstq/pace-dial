import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { DistanceSlider, type PaceChangeDetail } from '../src/lib/distanceSlider';

beforeAll(() => {
  if (!customElements.get('distance-slider')) {
    customElements.define('distance-slider', DistanceSlider);
  }
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('<distance-slider>', () => {
  it('renders default 6-hour calculation in open shadow DOM with accessible controls', () => {
    const el = document.createElement('distance-slider') as DistanceSlider;
    el.setAttribute('duration', '360');
    document.body.appendChild(el);

    expect(el.shadowRoot).not.toBeNull();
    expect(el.shadowRoot?.mode).toBe('open');
    expect(el.shadowRoot?.querySelector('label')?.getAttribute('for')).toBe('pace-range');

    const paceText = el.shadowRoot?.querySelector('.pace-value')?.textContent;
    const distanceText = el.shadowRoot?.querySelector('.distance-value')?.textContent;
    const slider = el.shadowRoot?.querySelector<HTMLInputElement>('#pace-range');

    expect(paceText).toBe('06:00');
    expect(distanceText).toBe('60.00');
    expect(slider?.min).toBe('180');
    expect(slider?.max).toBe('600');
    expect(slider?.step).toBe('1');
    expect(slider?.getAttribute('aria-valuetext')).toContain('6 minutes 0 seconds per kilometer');
  });

  it('reacts to duration, pace, and unit attribute changes', () => {
    const el = document.createElement('distance-slider') as DistanceSlider;
    el.setAttribute('duration', '360');
    document.body.appendChild(el);

    el.setAttribute('duration', '720');
    expect(el.shadowRoot?.querySelector('.distance-value')?.textContent).toBe('120.00');

    el.setAttribute('pace', '5');
    expect(el.shadowRoot?.querySelector('.pace-value')?.textContent).toBe('05:00');
    expect(el.shadowRoot?.querySelector('.distance-value')?.textContent).toBe('144.00');

    el.setAttribute('unit', 'mi');
    expect(el.shadowRoot?.querySelector('.pace-unit')?.textContent).toBe('/mi');
    expect(el.shadowRoot?.querySelector('.distance-unit')?.textContent).toBe('mi');
    expect(el.shadowRoot?.querySelector('.speed')?.textContent).toBe('12.0 mph');
  });

  it('syncs properties with attributes and clamps pace within bounds', () => {
    const el = document.createElement('distance-slider') as DistanceSlider;
    document.body.appendChild(el);

    el.min = 4;
    el.max = 9;
    el.pace = 2; // clamped to min (4:00)
    expect(el.pace).toBe(4);
    expect(el.shadowRoot?.querySelector('.pace-value')?.textContent).toBe('04:00');

    el.pace = 12; // clamped to max (9:00)
    expect(el.pace).toBe(9);
    expect(el.shadowRoot?.querySelector('.pace-value')?.textContent).toBe('09:00');
  });

  it('emits pace-change event on slider input and nudge button clicks', () => {
    const el = document.createElement('distance-slider') as DistanceSlider;
    el.setAttribute('duration', '360');
    el.setAttribute('pace', '6');
    document.body.appendChild(el);

    const listener = vi.fn();
    el.addEventListener('pace-change', (ev) => {
      listener((ev as CustomEvent<PaceChangeDetail>).detail);
    });

    const fasterBtn = el.shadowRoot?.querySelector<HTMLButtonElement>('button[data-delta="-5"]');
    fasterBtn?.click();

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0]?.[0]).toMatchObject({
      formattedPace: '05:55',
      duration: 360,
      unit: 'km',
    });

    const slider = el.shadowRoot?.querySelector<HTMLInputElement>('#pace-range');
    if (slider) {
      slider.value = '300';
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    }

    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener.mock.calls[1]?.[0]).toMatchObject({
      paceMinutes: 5,
      formattedPace: '05:00',
      distance: 72,
    });
  });

  it('propagates disabled state to internal controls', () => {
    const el = document.createElement('distance-slider') as DistanceSlider;
    document.body.appendChild(el);

    el.disabled = true;
    const slider = el.shadowRoot?.querySelector<HTMLInputElement>('#pace-range');
    const nudge = el.shadowRoot?.querySelector<HTMLButtonElement>('.nudge');

    expect(el.hasAttribute('disabled')).toBe(true);
    expect(slider?.disabled).toBe(true);
    expect(nudge?.disabled).toBe(true);
  });
});
