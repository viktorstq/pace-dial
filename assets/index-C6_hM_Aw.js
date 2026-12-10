(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=1.609344,t=[{label:`5K`,km:5},{label:`10K`,km:10},{label:`Half Marathon`,km:21.0975},{label:`Marathon`,km:42.195},{label:`50K`,km:50},{label:`50 mi`,km:50*e},{label:`100K`,km:100},{label:`100 mi`,km:100*e}];function n(e){return Number.isFinite(e)&&e>0}function r(e,t){return!n(e)||!n(t)?0:e/t}function i(e,t){return!n(e)||!n(t)?0:t/e}function a(e,t){return!n(e)||!n(t)?0:e*t}function o(e){return n(e)?60/e:0}function s(e){let t=n(e)?e:0,r=Math.round(t*60);return{minutes:Math.floor(r/60),seconds:r%60}}function c(e){let{minutes:t,seconds:n}=s(e);return`${String(t).padStart(2,`0`)}:${String(n).padStart(2,`0`)}`}function l(e){let t=n(e)?e:0,r=Math.round(t*60),i=Math.floor(r/3600),a=Math.floor(r%3600/60),o=r%60;return i>0?`${i}:${String(a).padStart(2,`0`)}:${String(o).padStart(2,`0`)}`:`${String(a).padStart(2,`0`)}:${String(o).padStart(2,`0`)}`}function u(t,r,i){return n(t)?r===i?t:r===`km`?t*e:t/e:0}function d(t,r,i){return n(t)?r===i?t:r===`km`?t/e:t*e:0}function f(e,n,r){return t.map(t=>{let i=d(t.km,`km`,r),o=a(i,e);return{label:t.label,distanceKm:t.km,distanceInUnit:i,elapsedMinutes:o,achievable:o>0&&o<=n+1e-9}})}var p=3,m=10,h=6,g=360,_=1,v=document.createElement(`template`);v.innerHTML=`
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
`;var y=`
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
`,b=null;function x(){return typeof CSSStyleSheet>`u`?null:(b||(b=new CSSStyleSheet,b.replaceSync(y)),b)}function S(e,t){if(e===null||e.trim()===``)return t;let n=Number(e);return Number.isFinite(n)&&n>0?n:t}var C=class extends HTMLElement{static observedAttributes=[`duration`,`pace`,`min`,`max`,`step`,`unit`,`disabled`];#e=g;#t=p;#n=m;#r=360;#i=_;#a=`km`;#o;#s;#c;#l;#u;#d;#f;#p;#m;#h;#g=null;constructor(){super();let e=this.attachShadow({mode:`open`,delegatesFocus:!0}),t=x();if(t&&`adoptedStyleSheets`in e)e.adoptedStyleSheets=[t];else{let t=document.createElement(`style`);t.textContent=y,e.appendChild(t)}e.appendChild(v.content.cloneNode(!0)),this.#o=e.querySelector(`#pace-range`),this.#s=e.querySelector(`.pace-value`),this.#c=e.querySelector(`.pace-unit`),this.#l=e.querySelector(`.distance-value`),this.#u=e.querySelector(`.distance-unit`),this.#d=e.querySelector(`.speed`),this.#f=e.querySelector(`.tick-min`),this.#p=e.querySelector(`.tick-mid`),this.#m=e.querySelector(`.tick-max`),this.#h=Array.from(e.querySelectorAll(`.nudge`))}get duration(){return this.#e}set duration(e){let t=Number.isFinite(e)&&e>0?e:g;t!==this.#e&&(this.#e=t,this.setAttribute(`duration`,String(t)),this.#y())}get min(){return this.#t}set min(e){let t=Number.isFinite(e)&&e>0?e:p;t!==this.#t&&(this.#t=t,this.setAttribute(`min`,String(t)),this.#v())}get max(){return this.#n}set max(e){let t=Number.isFinite(e)&&e>this.#t?e:Math.max(this.#t+1,m);t!==this.#n&&(this.#n=t,this.setAttribute(`max`,String(t)),this.#v())}get step(){return this.#i}set step(e){let t=Number.isFinite(e)&&e>=1?Math.round(e):_;t!==this.#i&&(this.#i=t,this.setAttribute(`step`,String(t)),this.#y())}get pace(){return this.#r/60}set pace(e){if(!Number.isFinite(e)||e<=0)return;let t=Math.round(this.#t*60),n=Math.round(this.#n*60),r=Math.min(n,Math.max(t,Math.round(e*60)));r!==this.#r&&(this.#r=r,this.setAttribute(`pace`,String(this.pace)),this.#y())}get unit(){return this.#a}set unit(e){let t=e===`mi`?`mi`:`km`;t!==this.#a&&(this.#a=t,this.setAttribute(`unit`,t),this.#y())}get disabled(){return this.hasAttribute(`disabled`)}set disabled(e){this.toggleAttribute(`disabled`,!!e)}get snapshot(){let e=this.pace;return{paceMinutes:e,formattedPace:c(e),distance:r(this.#e,e),duration:this.#e,speed:o(e),unit:this.#a}}connectedCallback(){this.#_(),this.#y(),this.#g?.abort(),this.#g=new AbortController;let{signal:e}=this.#g;this.#o.addEventListener(`input`,()=>{let e=Number(this.#o.value);Number.isFinite(e)&&(this.#r=e,this.#y(),this.#b())},{signal:e});for(let t of this.#h)t.addEventListener(`click`,()=>{let e=Number(t.dataset.delta??`0`);if(!Number.isFinite(e)||e===0)return;let n=Math.round(this.#t*60),r=Math.round(this.#n*60),i=Math.min(r,Math.max(n,this.#r+e));i!==this.#r&&(this.#r=i,this.#y(),this.#b())},{signal:e})}disconnectedCallback(){this.#g?.abort(),this.#g=null}attributeChangedCallback(e,t,n){if(t!==n)switch(e){case`duration`:this.#e=S(n,g),this.#y();break;case`min`:this.#t=S(n,p),this.#v();break;case`max`:this.#n=Math.max(this.#t+1,S(n,m)),this.#v();break;case`step`:this.#i=Math.max(1,Math.round(S(n,_))),this.#y();break;case`pace`:{let e=S(n,this.pace),t=Math.round(this.#t*60),r=Math.round(this.#n*60);this.#r=Math.min(r,Math.max(t,Math.round(e*60))),this.#y();break}case`unit`:this.#a=n===`mi`?`mi`:`km`,this.#y();break;case`disabled`:this.#y()}}#_(){this.#e=S(this.getAttribute(`duration`),this.#e),this.#t=S(this.getAttribute(`min`),this.#t),this.#n=Math.max(this.#t+1,S(this.getAttribute(`max`),this.#n)),this.#i=Math.max(1,Math.round(S(this.getAttribute(`step`),this.#i)));let e=this.getAttribute(`unit`);(e===`mi`||e===`km`)&&(this.#a=e);let t=this.getAttribute(`pace`);if(t!==null){let e=S(t,h);this.#r=Math.round(e*60)}let n=Math.round(this.#t*60),r=Math.round(this.#n*60);this.#r=Math.min(r,Math.max(n,this.#r))}#v(){let e=Math.round(this.#t*60),t=Math.round(this.#n*60);this.#r=Math.min(t,Math.max(e,this.#r)),this.#y()}#y(){let e=Math.round(this.#t*60),t=Math.round(this.#n*60),n=this.#r/60,i=r(this.#e,n),a=o(n),l=c(n),u=this.disabled;this.#o.min=String(e),this.#o.max=String(t),this.#o.step=String(this.#i),this.#o.value=String(this.#r),this.#o.disabled=u,this.#o.style.setProperty(`--attr-min`,String(e)),this.#o.style.setProperty(`--attr-max`,String(t)),this.#o.style.setProperty(`--control-value`,String(this.#r));let{minutes:d,seconds:f}=s(n),p=this.#a===`mi`?`mile`:`kilometer`,m=this.#a===`mi`?`miles`:`kilometers`;this.#o.setAttribute(`aria-valuetext`,`${d} minutes ${f} seconds per ${p}, ${i.toFixed(2)} ${m}`),this.#s.textContent=l,this.#c.textContent=`/${this.#a}`,this.#l.textContent=i.toFixed(2),this.#u.textContent=this.#a,this.#d.textContent=`${a.toFixed(1)} ${this.#a===`mi`?`mph`:`km/h`}`,this.#f.textContent=c(this.#t),this.#p.textContent=c((this.#t+this.#n)/2),this.#m.textContent=c(this.#n);for(let e of this.#h)e.disabled=u}#b(){this.dispatchEvent(new CustomEvent(`pace-change`,{detail:this.snapshot,bubbles:!0,composed:!0}))}},w=new Set([60,180,360,720,1440]),T={min:3,max:10},E={min:4.5,max:16};function D(){customElements.get(`distance-slider`)||customElements.define(`distance-slider`,C)}function O(e){let t=Math.floor(e/60),n=e%60;return n===0&&t>0?`${t}h`:t>0?`${t}h ${n}m`:`${n}m`}function k(e){let t=new URLSearchParams(e),n=Number(t.get(`duration`)),r=Number(t.get(`pace`)),i=t.get(`unit`)===`mi`?`mi`:`km`,a=i===`mi`?E:T,o=Number.isFinite(n)&&n>=1&&n<=10080?Math.round(n):360,s=i===`mi`?9.5:6;return{duration:o,pace:Number.isFinite(r)&&r>=a.min&&r<=a.max?r:s,unit:i}}function A(e=document){D();let t=e.querySelector(`#pace-dial`),n=e.querySelector(`#duration-badge`),a=Array.from(e.querySelectorAll(`[data-unit]`)),o=Array.from(e.querySelectorAll(`[data-duration]`)),s=e.querySelector(`#custom-duration-btn`),c=e.querySelector(`#custom-duration-panel`),d=e.querySelector(`#custom-hours`),p=e.querySelector(`#custom-minutes`),m=e.querySelector(`#target-distance`),h=e.querySelector(`#target-unit-label`),g=e.querySelector(`#target-distance-suffix`),_=e.querySelector(`#splits-body`);if(!t)return;let v=k(window.location.search),y=v.unit===`mi`?E:T;t.min=y.min,t.max=y.max,t.unit=v.unit,t.duration=v.duration,t.pace=v.pace;let b=e=>{let t=new URLSearchParams(window.location.search);t.set(`duration`,String(e.duration)),t.set(`pace`,e.paceMinutes.toFixed(4)),t.set(`unit`,e.unit);let n=`${window.location.pathname}?${t.toString()}`;window.history.replaceState(null,``,n)},x=t=>{if(!_)return;let n=f(t.paceMinutes,t.duration,t.unit),r=O(t.duration),i=n.map(n=>{let i=e.createElement(`tr`);i.dataset.achievable=String(n.achievable);let a=e.createElement(`td`);a.textContent=n.label;let o=e.createElement(`td`);o.textContent=`${n.distanceInUnit.toFixed(2)} ${t.unit}`;let s=e.createElement(`td`);s.textContent=l(n.elapsedMinutes);let c=e.createElement(`td`),u=e.createElement(`span`);u.className=`status-pill`,u.dataset.achievable=String(n.achievable);let d=e.createElement(`span`);d.setAttribute(`aria-hidden`,`true`),d.textContent=n.achievable?`✓`:`—`;let f=e.createElement(`span`);return f.textContent=n.achievable?`Within ${r}`:`Beyond ${r}`,u.append(d,f),c.appendChild(u),i.append(a,o,s,c),i});_.replaceChildren(...i)},S=(t,r=!0)=>{n&&(n.textContent=O(t.duration));let i=w.has(t.duration);for(let e of o){let n=e.dataset.duration,r=n===`custom`?!i:Number(n)===t.duration;e.setAttribute(`aria-pressed`,String(r))}if(s&&c){let e=s.getAttribute(`aria-pressed`)===`true`||!i;c.hidden=!e,s.setAttribute(`aria-expanded`,String(e))}d&&p&&(e.activeElement!==d&&(d.value=String(Math.floor(t.duration/60))),e.activeElement!==p&&(p.value=String(t.duration%60)));for(let e of a)e.setAttribute(`aria-pressed`,String(e.dataset.unit===t.unit));h&&(h.textContent=t.unit),g&&(g.textContent=t.unit),m&&r&&e.activeElement!==m&&(m.value=t.distance.toFixed(2)),x(t)};t.addEventListener(`pace-change`,e=>{let t=e.detail;S(t),b(t)});for(let e of o)e.addEventListener(`click`,()=>{let n=e.dataset.duration;if(n===`custom`){if(c&&s){c.hidden=!1,s.setAttribute(`aria-pressed`,`true`),s.setAttribute(`aria-expanded`,`true`);for(let e of o)e!==s&&e.setAttribute(`aria-pressed`,`false`);d?.focus()}return}let r=Number(n);if(Number.isFinite(r)&&r>0){s&&c&&(s.setAttribute(`aria-pressed`,`false`),s.setAttribute(`aria-expanded`,`false`),c.hidden=!0),t.duration=r;let e=t.snapshot;S(e),b(e)}});let C=()=>{let e=Math.max(0,Math.min(168,Math.floor(Number(d?.value??`0`)||0))),n=Math.max(0,Math.min(59,Math.floor(Number(p?.value??`0`)||0))),r=Math.max(1,e*60+n);t.duration=r;let i=t.snapshot;S(i),b(i)};d?.addEventListener(`input`,C),p?.addEventListener(`input`,C);for(let e of a)e.addEventListener(`click`,()=>{let n=e.dataset.unit===`mi`?`mi`:`km`;if(n===t.unit)return;let r=u(t.pace,t.unit,n),i=n===`mi`?E:T;t.min=i.min,t.max=i.max,t.unit=n,t.pace=r;let a=t.snapshot;S(a),b(a)});m?.addEventListener(`input`,()=>{let e=Number(m.value);if(!Number.isFinite(e)||e<=0)return;let n=i(e,t.duration);if(n<=0)return;t.pace=n;let r=t.snapshot;S(r,!1),b(r)}),m?.addEventListener(`blur`,()=>{let e=t.snapshot;m.value=r(e.duration,e.paceMinutes).toFixed(2)}),S(t.snapshot)}typeof document<`u`&&document.querySelector(`#pace-dial`)&&A(document);