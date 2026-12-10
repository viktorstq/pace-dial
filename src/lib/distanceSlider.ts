import {
  calculateDistance,
  calculateSpeed,
  type DistanceUnit,
  formatPace,
  splitMinutes,
} from './calculator';

export interface PaceChangeDetail {
  paceMinutes: number;
  formattedPace: string;
  distance: number;
  duration: number;
  speed: number;
  unit: DistanceUnit;
}

const DEFAULT_MIN_PACE = 3;
const DEFAULT_MAX_PACE = 10;
const DEFAULT_PACE = 6;
const DEFAULT_DURATION = 360;
const DEFAULT_STEP_SECONDS = 1;

const template = document.createElement('template');
template.innerHTML = `
  <div class="dial" part="base">
    <div class="header">
      <label class="label" for="pace-range" part="label">Target pace</label>
      <span class="speed" part="speed">10.0 km/h</span>
    </div>

    <div class="readouts">
      <div class="metric">
        <span class="metric-caption">Pace</span>
        <output class="pace" for="pace-range" part="pace">
          <span class="pace-value">06:00</span>
          <span class="unit pace-unit">/km</span>
        </output>
      </div>
      <div class="metric metric-end">
        <span class="metric-caption">Projected distance</span>
        <output class="distance" for="pace-range" part="distance">
          <span class="distance-value">60.00</span>
          <span class="unit distance-unit">km</span>
        </output>
      </div>
    </div>

    <div class="slider-row">
      <button
        type="button"
        class="nudge"
        data-delta="-5"
        aria-label="Faster by 5 seconds"
        part="nudge-button"
      >-5s</button>
      <input
        id="pace-range"
        class="slider"
        type="range"
        part="slider"
      />
      <button
        type="button"
        class="nudge"
        data-delta="5"
        aria-label="Slower by 5 seconds"
        part="nudge-button"
      >+5s</button>
    </div>

    <div class="ticks" aria-hidden="true">
      <span class="tick-min">3:00</span>
      <span class="tick-mid">6:30</span>
      <span class="tick-max">10:00</span>
    </div>
  </div>
`;

const styles = `
@layer base, theme;

@layer base {
  :host {
    display: block;
    container-type: inline-size;

    --_surface: var(--dial-surface, #ffffff);
    --_border: var(--dial-border, #cbd5e1);
    --_text: var(--dial-text, #0f172a);
    --_muted: var(--dial-muted, #475569);
    --_accent: var(--dial-accent, #0f766e);
    --_accent-contrast: var(--dial-accent-contrast, #ffffff);
    --_track: var(--dial-track, #cbd5e1);
    --_nudge-bg: var(--dial-nudge-bg, #f1f5f9);
    --_nudge-hover: var(--dial-nudge-hover, #e2e8f0);
    --_focus-ring: var(--dial-focus-ring, #0f766e);
  }

  @media (prefers-color-scheme: dark) {
    :host {
      --_surface: var(--dial-surface, #111827);
      --_border: var(--dial-border, #334155);
      --_text: var(--dial-text, #f8fafc);
      --_muted: var(--dial-muted, #94a3b8);
      --_accent: var(--dial-accent, #2dd4bf);
      --_accent-contrast: var(--dial-accent-contrast, #042f2e);
      --_track: var(--dial-track, #334155);
      --_nudge-bg: var(--dial-nudge-bg, #1e293b);
      --_nudge-hover: var(--dial-nudge-hover, #334155);
      --_focus-ring: var(--dial-focus-ring, #2dd4bf);
    }
  }

  @supports (color: light-dark(white, black)) {
    :host {
      --_surface: var(--dial-surface, light-dark(#ffffff, #111827));
      --_border: var(--dial-border, light-dark(#cbd5e1, #334155));
      --_text: var(--dial-text, light-dark(#0f172a, #f8fafc));
      --_muted: var(--dial-muted, light-dark(#475569, #94a3b8));
      --_accent: var(--dial-accent, light-dark(#0f766e, #2dd4bf));
      --_accent-contrast: var(--dial-accent-contrast, light-dark(#ffffff, #042f2e));
      --_track: var(--dial-track, light-dark(#cbd5e1, #334155));
      --_nudge-bg: var(--dial-nudge-bg, light-dark(#f1f5f9, #1e293b));
      --_nudge-hover: var(--dial-nudge-hover, light-dark(#e2e8f0, #334155));
      --_focus-ring: var(--dial-focus-ring, light-dark(#0f766e, #2dd4bf));
    }
  }

  :host([hidden]) {
    display: none;
  }

  :host([disabled]) {
    opacity: 0.55;
    pointer-events: none;
  }

  .dial {
    background: var(--_surface);
    color: var(--_text);
    border: 1px solid var(--_border);
    border-radius: 1rem;
    padding: 1.25rem;
    display: grid;
    gap: 1rem;
  }

  .header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
  }

  .label {
    font-size: 0.9375rem;
    font-weight: 600;
    color: var(--_text);
  }

  .speed {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--_muted);
    font-variant-numeric: tabular-nums;
  }

  .readouts {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
    align-items: end;
  }

  .metric {
    display: grid;
    gap: 0.25rem;
  }

  .metric-end {
    text-align: end;
  }

  .metric-caption {
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--_muted);
  }

  .pace,
  .distance {
    display: inline-flex;
    align-items: baseline;
    gap: 0.25rem;
    font-size: clamp(1.5rem, 1.15rem + 2cqi, 2.25rem);
    font-weight: 700;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }

  .metric-end .distance {
    justify-self: end;
  }

  .unit {
    font-size: 0.95rem;
    font-weight: 500;
    color: var(--_muted);
  }

  .slider-row {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 0.75rem;
  }

  .nudge {
    font: inherit;
    font-size: 0.875rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--_text);
    background: var(--_nudge-bg);
    border: 1px solid var(--_border);
    border-radius: 0.625rem;
    min-inline-size: 2.75rem;
    min-block-size: 2.5rem;
    padding: 0.375rem 0.625rem;
    cursor: pointer;
    transition: background-color 0.15s ease, border-color 0.15s ease;
  }

  .nudge:hover:not(:disabled) {
    background: var(--_nudge-hover);
    border-color: var(--_accent);
  }

  .nudge:focus-visible {
    outline: 2px solid var(--_focus-ring);
    outline-offset: 2px;
  }

  .slider {
    --_track-size: 0.5rem;
    --_thumb-size: 1.375rem;
    --_direction: to right;
    --_progress: calc(
      progress(var(--control-value, 360), var(--attr-min, 180), var(--attr-max, 600)) * 100%
    );

    appearance: none;
    inline-size: 100%;
    block-size: 2.75rem;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    cursor: pointer;
    font: inherit;
    color: inherit;
  }

  .slider:dir(rtl) {
    --_direction: to left;
  }

  @supports not (opacity: progress(1, 0, 100)) {
    .slider {
      --_progress: calc(
        (var(--control-value, 360) - var(--attr-min, 180)) /
        max(1, var(--attr-max, 600) - var(--attr-min, 180)) * 100%
      );
    }
  }

  .slider:focus-visible {
    outline: 2px solid var(--_focus-ring);
    outline-offset: 4px;
    border-radius: 0.5rem;
  }

  /* WebKit / Blink */
  .slider::-webkit-slider-runnable-track {
    block-size: var(--_track-size);
    border: 0;
    border-radius: 999px;
    background: linear-gradient(
      var(--_direction),
      var(--_accent) var(--_progress),
      var(--_track) var(--_progress)
    );
  }

  .slider::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    inline-size: var(--_thumb-size);
    block-size: var(--_thumb-size);
    margin-block-start: calc((var(--_track-size) - var(--_thumb-size)) / 2);
    border: 2px solid var(--_surface);
    border-radius: 50%;
    background: var(--_accent);
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.25);
  }

  /* Firefox */
  .slider::-moz-range-track {
    block-size: var(--_track-size);
    border: 0;
    border-radius: 999px;
    background: var(--_track);
  }

  .slider::-moz-range-progress {
    block-size: var(--_track-size);
    border-radius: 999px;
    background: var(--_accent);
  }

  .slider::-moz-range-thumb {
    inline-size: var(--_thumb-size);
    block-size: var(--_thumb-size);
    border: 2px solid var(--_surface);
    border-radius: 50%;
    background: var(--_accent);
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.25);
  }

  .ticks {
    display: flex;
    justify-content: space-between;
    font-size: 0.75rem;
    color: var(--_muted);
    font-variant-numeric: tabular-nums;
    padding-inline: 3.5rem;
  }

  @container (max-width: 24rem) {
    .dial {
      padding: 1rem;
    }

    .readouts {
      grid-template-columns: 1fr;
    }

    .metric-end {
      text-align: start;
    }

    .metric-end .distance {
      justify-self: start;
    }

    .ticks {
      padding-inline: 0;
    }
  }

  @media (forced-colors: active) {
    .dial,
    .nudge {
      border-color: ButtonBorder;
    }

    .slider::-webkit-slider-runnable-track {
      background: CanvasText;
      border: 1px solid ButtonBorder;
    }

    .slider::-webkit-slider-thumb {
      background: Highlight;
      border-color: HighlightText;
    }

    .slider::-moz-range-track {
      background: CanvasText;
    }

    .slider::-moz-range-progress {
      background: Highlight;
    }

    .slider::-moz-range-thumb {
      background: Highlight;
      border-color: HighlightText;
    }
  }
}
`;

let sharedSheet: CSSStyleSheet | null = null;

function getSharedStyleSheet(): CSSStyleSheet | null {
  if (typeof CSSStyleSheet === 'undefined') return null;
  if (!sharedSheet) {
    sharedSheet = new CSSStyleSheet();
    sharedSheet.replaceSync(styles);
  }
  return sharedSheet;
}

function parsePositiveNumber(value: string | null, fallback: number): number {
  if (value === null || value.trim() === '') return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export class DistanceSlider extends HTMLElement {
  static observedAttributes = ['duration', 'pace', 'min', 'max', 'step', 'unit', 'disabled'];

  #duration = DEFAULT_DURATION;
  #minPace = DEFAULT_MIN_PACE;
  #maxPace = DEFAULT_MAX_PACE;
  #paceSeconds = DEFAULT_PACE * 60;
  #stepSeconds = DEFAULT_STEP_SECONDS;
  #unit: DistanceUnit = 'km';

  #slider: HTMLInputElement;
  #paceValueEl: HTMLElement;
  #paceUnitEl: HTMLElement;
  #distanceValueEl: HTMLElement;
  #distanceUnitEl: HTMLElement;
  #speedEl: HTMLElement;
  #tickMinEl: HTMLElement;
  #tickMidEl: HTMLElement;
  #tickMaxEl: HTMLElement;
  #nudgeButtons: HTMLButtonElement[];
  #abortController: AbortController | null = null;

  constructor() {
    super();

    const shadow = this.attachShadow({ mode: 'open', delegatesFocus: true });
    const sheet = getSharedStyleSheet();
    if (sheet && 'adoptedStyleSheets' in shadow) {
      shadow.adoptedStyleSheets = [sheet];
    } else {
      const styleEl = document.createElement('style');
      styleEl.textContent = styles;
      shadow.appendChild(styleEl);
    }

    shadow.appendChild(template.content.cloneNode(true));

    this.#slider = shadow.querySelector('#pace-range') as HTMLInputElement;
    this.#paceValueEl = shadow.querySelector('.pace-value') as HTMLElement;
    this.#paceUnitEl = shadow.querySelector('.pace-unit') as HTMLElement;
    this.#distanceValueEl = shadow.querySelector('.distance-value') as HTMLElement;
    this.#distanceUnitEl = shadow.querySelector('.distance-unit') as HTMLElement;
    this.#speedEl = shadow.querySelector('.speed') as HTMLElement;
    this.#tickMinEl = shadow.querySelector('.tick-min') as HTMLElement;
    this.#tickMidEl = shadow.querySelector('.tick-mid') as HTMLElement;
    this.#tickMaxEl = shadow.querySelector('.tick-max') as HTMLElement;
    this.#nudgeButtons = Array.from(shadow.querySelectorAll<HTMLButtonElement>('.nudge'));
  }

  get duration(): number {
    return this.#duration;
  }

  set duration(value: number) {
    const next = Number.isFinite(value) && value > 0 ? value : DEFAULT_DURATION;
    if (next === this.#duration) return;
    this.#duration = next;
    this.setAttribute('duration', String(next));
    this.#render();
  }

  get min(): number {
    return this.#minPace;
  }

  set min(value: number) {
    const next = Number.isFinite(value) && value > 0 ? value : DEFAULT_MIN_PACE;
    if (next === this.#minPace) return;
    this.#minPace = next;
    this.setAttribute('min', String(next));
    this.#clampAndRender();
  }

  get max(): number {
    return this.#maxPace;
  }

  set max(value: number) {
    const next =
      Number.isFinite(value) && value > this.#minPace
        ? value
        : Math.max(this.#minPace + 1, DEFAULT_MAX_PACE);
    if (next === this.#maxPace) return;
    this.#maxPace = next;
    this.setAttribute('max', String(next));
    this.#clampAndRender();
  }

  get step(): number {
    return this.#stepSeconds;
  }

  set step(seconds: number) {
    const next =
      Number.isFinite(seconds) && seconds >= 1 ? Math.round(seconds) : DEFAULT_STEP_SECONDS;
    if (next === this.#stepSeconds) return;
    this.#stepSeconds = next;
    this.setAttribute('step', String(next));
    this.#render();
  }

  get pace(): number {
    return this.#paceSeconds / 60;
  }

  set pace(minutes: number) {
    if (!Number.isFinite(minutes) || minutes <= 0) return;
    const minSeconds = Math.round(this.#minPace * 60);
    const maxSeconds = Math.round(this.#maxPace * 60);
    const clamped = Math.min(maxSeconds, Math.max(minSeconds, Math.round(minutes * 60)));
    if (clamped === this.#paceSeconds) return;
    this.#paceSeconds = clamped;
    this.setAttribute('pace', String(this.pace));
    this.#render();
  }

  get unit(): DistanceUnit {
    return this.#unit;
  }

  set unit(value: DistanceUnit) {
    const next: DistanceUnit = value === 'mi' ? 'mi' : 'km';
    if (next === this.#unit) return;
    this.#unit = next;
    this.setAttribute('unit', next);
    this.#render();
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled');
  }

  set disabled(value: boolean) {
    this.toggleAttribute('disabled', Boolean(value));
  }

  get snapshot(): PaceChangeDetail {
    const paceMinutes = this.pace;
    return {
      paceMinutes,
      formattedPace: formatPace(paceMinutes),
      distance: calculateDistance(this.#duration, paceMinutes),
      duration: this.#duration,
      speed: calculateSpeed(paceMinutes),
      unit: this.#unit,
    };
  }

  connectedCallback(): void {
    this.#syncFromAttributes();
    this.#render();

    this.#abortController?.abort();
    this.#abortController = new AbortController();
    const { signal } = this.#abortController;

    this.#slider.addEventListener(
      'input',
      () => {
        const nextSeconds = Number(this.#slider.value);
        if (Number.isFinite(nextSeconds)) {
          this.#paceSeconds = nextSeconds;
          this.#render();
          this.#emitPaceChange();
        }
      },
      { signal },
    );

    for (const button of this.#nudgeButtons) {
      button.addEventListener(
        'click',
        () => {
          const delta = Number(button.dataset.delta ?? '0');
          if (!Number.isFinite(delta) || delta === 0) return;
          const minSeconds = Math.round(this.#minPace * 60);
          const maxSeconds = Math.round(this.#maxPace * 60);
          const nextSeconds = Math.min(maxSeconds, Math.max(minSeconds, this.#paceSeconds + delta));
          if (nextSeconds !== this.#paceSeconds) {
            this.#paceSeconds = nextSeconds;
            this.#render();
            this.#emitPaceChange();
          }
        },
        { signal },
      );
    }
  }

  disconnectedCallback(): void {
    this.#abortController?.abort();
    this.#abortController = null;
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;

    switch (name) {
      case 'duration':
        this.#duration = parsePositiveNumber(newValue, DEFAULT_DURATION);
        this.#render();
        break;
      case 'min':
        this.#minPace = parsePositiveNumber(newValue, DEFAULT_MIN_PACE);
        this.#clampAndRender();
        break;
      case 'max':
        this.#maxPace = Math.max(
          this.#minPace + 1,
          parsePositiveNumber(newValue, DEFAULT_MAX_PACE),
        );
        this.#clampAndRender();
        break;
      case 'step':
        this.#stepSeconds = Math.max(
          1,
          Math.round(parsePositiveNumber(newValue, DEFAULT_STEP_SECONDS)),
        );
        this.#render();
        break;
      case 'pace': {
        const parsed = parsePositiveNumber(newValue, this.pace);
        const minSeconds = Math.round(this.#minPace * 60);
        const maxSeconds = Math.round(this.#maxPace * 60);
        this.#paceSeconds = Math.min(maxSeconds, Math.max(minSeconds, Math.round(parsed * 60)));
        this.#render();
        break;
      }
      case 'unit':
        this.#unit = newValue === 'mi' ? 'mi' : 'km';
        this.#render();
        break;
      case 'disabled':
        this.#render();
        break;
    }
  }

  #syncFromAttributes(): void {
    this.#duration = parsePositiveNumber(this.getAttribute('duration'), this.#duration);
    this.#minPace = parsePositiveNumber(this.getAttribute('min'), this.#minPace);
    this.#maxPace = Math.max(
      this.#minPace + 1,
      parsePositiveNumber(this.getAttribute('max'), this.#maxPace),
    );
    this.#stepSeconds = Math.max(
      1,
      Math.round(parsePositiveNumber(this.getAttribute('step'), this.#stepSeconds)),
    );
    const unitAttr = this.getAttribute('unit');
    if (unitAttr === 'mi' || unitAttr === 'km') {
      this.#unit = unitAttr;
    }
    const paceAttr = this.getAttribute('pace');
    if (paceAttr !== null) {
      const parsedPace = parsePositiveNumber(paceAttr, DEFAULT_PACE);
      this.#paceSeconds = Math.round(parsedPace * 60);
    }
    const minSeconds = Math.round(this.#minPace * 60);
    const maxSeconds = Math.round(this.#maxPace * 60);
    this.#paceSeconds = Math.min(maxSeconds, Math.max(minSeconds, this.#paceSeconds));
  }

  #clampAndRender(): void {
    const minSeconds = Math.round(this.#minPace * 60);
    const maxSeconds = Math.round(this.#maxPace * 60);
    this.#paceSeconds = Math.min(maxSeconds, Math.max(minSeconds, this.#paceSeconds));
    this.#render();
  }

  #render(): void {
    const minSeconds = Math.round(this.#minPace * 60);
    const maxSeconds = Math.round(this.#maxPace * 60);
    const paceMinutes = this.#paceSeconds / 60;
    const distance = calculateDistance(this.#duration, paceMinutes);
    const speed = calculateSpeed(paceMinutes);
    const formattedPace = formatPace(paceMinutes);
    const isDisabled = this.disabled;

    this.#slider.min = String(minSeconds);
    this.#slider.max = String(maxSeconds);
    this.#slider.step = String(this.#stepSeconds);
    this.#slider.value = String(this.#paceSeconds);
    this.#slider.disabled = isDisabled;

    this.#slider.style.setProperty('--attr-min', String(minSeconds));
    this.#slider.style.setProperty('--attr-max', String(maxSeconds));
    this.#slider.style.setProperty('--control-value', String(this.#paceSeconds));

    const { minutes, seconds } = splitMinutes(paceMinutes);
    const unitWord = this.#unit === 'mi' ? 'mile' : 'kilometer';
    const distanceWord = this.#unit === 'mi' ? 'miles' : 'kilometers';
    this.#slider.setAttribute(
      'aria-valuetext',
      `${minutes} minutes ${seconds} seconds per ${unitWord}, ${distance.toFixed(2)} ${distanceWord}`,
    );

    this.#paceValueEl.textContent = formattedPace;
    this.#paceUnitEl.textContent = `/${this.#unit}`;
    this.#distanceValueEl.textContent = distance.toFixed(2);
    this.#distanceUnitEl.textContent = this.#unit;
    this.#speedEl.textContent = `${speed.toFixed(1)} ${this.#unit === 'mi' ? 'mph' : 'km/h'}`;

    this.#tickMinEl.textContent = formatPace(this.#minPace);
    this.#tickMidEl.textContent = formatPace((this.#minPace + this.#maxPace) / 2);
    this.#tickMaxEl.textContent = formatPace(this.#maxPace);

    for (const button of this.#nudgeButtons) {
      button.disabled = isDisabled;
    }
  }

  #emitPaceChange(): void {
    this.dispatchEvent(
      new CustomEvent<PaceChangeDetail>('pace-change', {
        detail: this.snapshot,
        bubbles: true,
        composed: true,
      }),
    );
  }
}
