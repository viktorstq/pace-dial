import './style.css';
import {
  calculateDistance,
  calculatePace,
  convertPace,
  DEFAULT_DURATION_MINUTES,
  type DistanceUnit,
  formatDuration,
  getMilestoneSplits,
} from './lib/calculator';
import { DistanceSlider, type PaceChangeDetail } from './lib/distanceSlider';

const PRESET_DURATIONS = new Set([60, 180, 360, 720, 1440]);
const KM_BOUNDS = { min: 3, max: 10 };
const MI_BOUNDS = { min: 4.5, max: 16 };

export function registerCustomElements(): void {
  if (!customElements.get('distance-slider')) {
    customElements.define('distance-slider', DistanceSlider);
  }
}

function formatBadgeDuration(durationMinutes: number): string {
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;
  if (minutes === 0 && hours > 0) {
    return `${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

function readInitialStateFromSearch(search: string): {
  duration: number;
  pace: number;
  unit: DistanceUnit;
} {
  const params = new URLSearchParams(search);
  const rawDuration = Number(params.get('duration'));
  const rawPace = Number(params.get('pace'));
  const rawUnit = params.get('unit');

  const unit: DistanceUnit = rawUnit === 'mi' ? 'mi' : 'km';
  const bounds = unit === 'mi' ? MI_BOUNDS : KM_BOUNDS;
  const duration =
    Number.isFinite(rawDuration) && rawDuration >= 1 && rawDuration <= 10080
      ? Math.round(rawDuration)
      : DEFAULT_DURATION_MINUTES;
  const defaultPace = unit === 'mi' ? 9.5 : 6;
  const pace =
    Number.isFinite(rawPace) && rawPace >= bounds.min && rawPace <= bounds.max
      ? rawPace
      : defaultPace;

  return { duration, pace, unit };
}

export function initApp(doc: Document = document): void {
  registerCustomElements();

  const dial = doc.querySelector<DistanceSlider>('#pace-dial');
  const durationBadge = doc.querySelector<HTMLElement>('#duration-badge');
  const unitButtons = Array.from(doc.querySelectorAll<HTMLButtonElement>('[data-unit]'));
  const presetButtons = Array.from(doc.querySelectorAll<HTMLButtonElement>('[data-duration]'));
  const customDurationBtn = doc.querySelector<HTMLButtonElement>('#custom-duration-btn');
  const customDurationPanel = doc.querySelector<HTMLElement>('#custom-duration-panel');
  const customHoursInput = doc.querySelector<HTMLInputElement>('#custom-hours');
  const customMinutesInput = doc.querySelector<HTMLInputElement>('#custom-minutes');
  const targetDistanceInput = doc.querySelector<HTMLInputElement>('#target-distance');
  const targetUnitLabel = doc.querySelector<HTMLElement>('#target-unit-label');
  const targetDistanceSuffix = doc.querySelector<HTMLElement>('#target-distance-suffix');
  const splitsBody = doc.querySelector<HTMLTableSectionElement>('#splits-body');

  if (!dial) return;

  const initial = readInitialStateFromSearch(window.location.search);
  const initialBounds = initial.unit === 'mi' ? MI_BOUNDS : KM_BOUNDS;
  dial.min = initialBounds.min;
  dial.max = initialBounds.max;
  dial.unit = initial.unit;
  dial.duration = initial.duration;
  dial.pace = initial.pace;

  const syncUrl = (snapshot: PaceChangeDetail): void => {
    const params = new URLSearchParams(window.location.search);
    params.set('duration', String(snapshot.duration));
    params.set('pace', snapshot.paceMinutes.toFixed(4));
    params.set('unit', snapshot.unit);
    const nextUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, '', nextUrl);
  };

  const renderSplits = (snapshot: PaceChangeDetail): void => {
    if (!splitsBody) return;
    const splits = getMilestoneSplits(snapshot.paceMinutes, snapshot.duration, snapshot.unit);
    const badgeLabel = formatBadgeDuration(snapshot.duration);

    const rows = splits.map((split) => {
      const tr = doc.createElement('tr');
      tr.dataset.achievable = String(split.achievable);

      const labelTd = doc.createElement('td');
      labelTd.textContent = split.label;

      const distTd = doc.createElement('td');
      distTd.textContent = `${split.distanceInUnit.toFixed(2)} ${snapshot.unit}`;

      const timeTd = doc.createElement('td');
      timeTd.textContent = formatDuration(split.elapsedMinutes);

      const statusTd = doc.createElement('td');
      const pill = doc.createElement('span');
      pill.className = 'status-pill';
      pill.dataset.achievable = String(split.achievable);

      const icon = doc.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = split.achievable ? '✓' : '—';

      const text = doc.createElement('span');
      text.textContent = split.achievable ? `Within ${badgeLabel}` : `Beyond ${badgeLabel}`;

      pill.append(icon, text);
      statusTd.appendChild(pill);
      tr.append(labelTd, distTd, timeTd, statusTd);
      return tr;
    });

    splitsBody.replaceChildren(...rows);
  };

  const syncControls = (snapshot: PaceChangeDetail, updateDistanceInput = true): void => {
    if (durationBadge) {
      durationBadge.textContent = formatBadgeDuration(snapshot.duration);
    }

    const isPreset = PRESET_DURATIONS.has(snapshot.duration);
    for (const button of presetButtons) {
      const val = button.dataset.duration;
      const pressed = val === 'custom' ? !isPreset : Number(val) === snapshot.duration;
      button.setAttribute('aria-pressed', String(pressed));
    }

    if (customDurationBtn && customDurationPanel) {
      const showCustom = customDurationBtn.getAttribute('aria-pressed') === 'true' || !isPreset;
      customDurationPanel.hidden = !showCustom;
      customDurationBtn.setAttribute('aria-expanded', String(showCustom));
    }

    if (customHoursInput && customMinutesInput) {
      if (doc.activeElement !== customHoursInput) {
        customHoursInput.value = String(Math.floor(snapshot.duration / 60));
      }
      if (doc.activeElement !== customMinutesInput) {
        customMinutesInput.value = String(snapshot.duration % 60);
      }
    }

    for (const button of unitButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.unit === snapshot.unit));
    }

    if (targetUnitLabel) targetUnitLabel.textContent = snapshot.unit;
    if (targetDistanceSuffix) targetDistanceSuffix.textContent = snapshot.unit;

    if (targetDistanceInput && updateDistanceInput && doc.activeElement !== targetDistanceInput) {
      targetDistanceInput.value = snapshot.distance.toFixed(2);
    }

    renderSplits(snapshot);
  };

  dial.addEventListener('pace-change', (ev) => {
    const detail = (ev as CustomEvent<PaceChangeDetail>).detail;
    syncControls(detail);
    syncUrl(detail);
  });

  for (const button of presetButtons) {
    button.addEventListener('click', () => {
      const raw = button.dataset.duration;
      if (raw === 'custom') {
        if (customDurationPanel && customDurationBtn) {
          customDurationPanel.hidden = false;
          customDurationBtn.setAttribute('aria-pressed', 'true');
          customDurationBtn.setAttribute('aria-expanded', 'true');
          for (const b of presetButtons) {
            if (b !== customDurationBtn) b.setAttribute('aria-pressed', 'false');
          }
          customHoursInput?.focus();
        }
        return;
      }
      const nextDuration = Number(raw);
      if (Number.isFinite(nextDuration) && nextDuration > 0) {
        if (customDurationBtn && customDurationPanel) {
          customDurationBtn.setAttribute('aria-pressed', 'false');
          customDurationBtn.setAttribute('aria-expanded', 'false');
          customDurationPanel.hidden = true;
        }
        dial.duration = nextDuration;
        const snapshot = dial.snapshot;
        syncControls(snapshot);
        syncUrl(snapshot);
      }
    });
  }

  const applyCustomDuration = (): void => {
    const hours = Math.max(
      0,
      Math.min(168, Math.floor(Number(customHoursInput?.value ?? '0') || 0)),
    );
    const mins = Math.max(
      0,
      Math.min(59, Math.floor(Number(customMinutesInput?.value ?? '0') || 0)),
    );
    const total = Math.max(1, hours * 60 + mins);
    dial.duration = total;
    const snapshot = dial.snapshot;
    syncControls(snapshot);
    syncUrl(snapshot);
  };

  customHoursInput?.addEventListener('input', applyCustomDuration);
  customMinutesInput?.addEventListener('input', applyCustomDuration);

  for (const button of unitButtons) {
    button.addEventListener('click', () => {
      const nextUnit: DistanceUnit = button.dataset.unit === 'mi' ? 'mi' : 'km';
      if (nextUnit === dial.unit) return;

      const convertedPace = convertPace(dial.pace, dial.unit, nextUnit);
      const nextBounds = nextUnit === 'mi' ? MI_BOUNDS : KM_BOUNDS;
      dial.min = nextBounds.min;
      dial.max = nextBounds.max;
      dial.unit = nextUnit;
      dial.pace = convertedPace;

      const snapshot = dial.snapshot;
      syncControls(snapshot);
      syncUrl(snapshot);
    });
  }

  targetDistanceInput?.addEventListener('input', () => {
    const targetDistance = Number(targetDistanceInput.value);
    if (!Number.isFinite(targetDistance) || targetDistance <= 0) return;
    const requiredPace = calculatePace(targetDistance, dial.duration);
    if (requiredPace <= 0) return;

    dial.pace = requiredPace;
    const snapshot = dial.snapshot;
    // Keep user's typed value in input while updating splits & badge;
    // clamp notice naturally reflects slider bounds.
    syncControls(snapshot, false);
    syncUrl(snapshot);
  });

  targetDistanceInput?.addEventListener('blur', () => {
    const snapshot = dial.snapshot;
    targetDistanceInput.value = calculateDistance(snapshot.duration, snapshot.paceMinutes).toFixed(
      2,
    );
  });

  syncControls(dial.snapshot);
}

if (typeof document !== 'undefined' && document.querySelector('#pace-dial')) {
  initApp(document);
}
