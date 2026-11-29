(() => {
  'use strict';

  let tokenInstance = 0;
  const PALETTE = Object.freeze({
    Red: { fill: '#8c3438', light: '#bd6867', shadow: '#351c23' },
    Blue: { fill: '#345a79', light: '#7298b1', shadow: '#172632' },
    Green: { fill: '#45634b', light: '#829779', shadow: '#1d3025' },
    Yellow: { fill: '#84713c', light: '#b5a15e', shadow: '#382d1a' },
    White: { fill: '#a7aaa2', light: '#e0e0d1', shadow: '#4b5050' },
    Black: { fill: '#34383a', light: '#686e6d', shadow: '#101416' },
    Purple: { fill: '#60466e', light: '#967ba1', shadow: '#2d2038' }
  });
  function safeColor(value, fallback) { return Object.hasOwn(PALETTE, value) ? value : fallback; }

  function renderCharacterToken({ rank = 'Soldier', primaryColor = 'Red', secondaryColor = 'Blue' } = {}) {
    const id = `souldiers-token-${++tokenInstance}`;
    const primary = PALETTE[safeColor(primaryColor, 'Red')];
    const secondary = PALETTE[safeColor(secondaryColor, 'Blue')];
    const ornaments = String(rank).toLowerCase() === 'prince'
      ? `<path class="token-prince-crown" d="M39 22c5-7 9-12 15-15l6 10 6-10c6 3 10 8 15 15M28 34c8-13 18-19 32-19s24 6 32 19"/><path class="token-filigree" d="M22 51c4-5 7-5 10 0s6 5 10 0m36 0c4-5 7-5 10 0s6 5 10 0M22 69c4 5 7 5 10 0s6-5 10 0m36 0c4 5 7 5 10 0s6-5 10 0"/><circle class="token-jewel" cx="60" cy="15" r="2.4"/>`
      : `<path class="token-filigree" d="M42 20q18-12 36 0"/>`;
    return `
      <svg class="tactical-token" viewBox="0 0 120 120" role="presentation" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"
        style="--primary-fill:${primary.fill};--primary-light:${primary.light};--primary-shadow:${primary.shadow};--secondary-fill:${secondary.fill};--secondary-light:${secondary.light};--secondary-shadow:${secondary.shadow}">
        <defs>
          <radialGradient id="${id}-aura"><stop offset="0" stop-color="#e8f4f3" stop-opacity=".2"/><stop offset=".72" stop-color="#dce9e7" stop-opacity=".06"/><stop offset="1" stop-color="#dce9e7" stop-opacity="0"/></radialGradient>
          <radialGradient id="${id}-primary" cx="34%" cy="27%" r="78%"><stop offset="0" stop-color="var(--primary-light)"/><stop offset=".62" stop-color="var(--primary-fill)"/><stop offset="1" stop-color="var(--primary-shadow)"/></radialGradient>
          <radialGradient id="${id}-secondary" cx="34%" cy="27%" r="78%"><stop offset="0" stop-color="var(--secondary-light)"/><stop offset=".62" stop-color="var(--secondary-fill)"/><stop offset="1" stop-color="var(--secondary-shadow)"/></radialGradient>
          <clipPath id="${id}-left"><path d="M60 26a34 34 0 0 0 0 68z"/></clipPath>
          <clipPath id="${id}-right"><path d="M60 26a34 34 0 0 1 0 68z"/></clipPath>
          <filter id="${id}-silver-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <circle class="token-aura" cx="60" cy="60" r="58" fill="url(#${id}-aura)"/>
        <circle class="token-shadow" cx="60" cy="62" r="43"/>
        <circle class="token-outer-rim" cx="60" cy="60" r="42"/>
        <circle class="token-ring" cx="60" cy="60" r="38"/>
        <circle class="token-fill token-fill-primary" cx="60" cy="60" r="34" fill="url(#${id}-primary)" clip-path="url(#${id}-left)"/>
        <circle class="token-fill token-fill-secondary" cx="60" cy="60" r="34" fill="url(#${id}-secondary)" clip-path="url(#${id}-right)"/>
        <path class="token-core-shade" d="M60 26a34 34 0 0 1 0 68z"/>
        <path class="token-split" d="M60 27v66"/>
        <path class="token-highlight" d="M39 39a30 30 0 0 1 42 0"/>
        <path class="token-facing" d="m60 3 6 12-6-2-6 2z"/>
        ${ornaments}
        <circle class="token-rivet" cx="30.3" cy="30.3" r="1.4"/><circle class="token-rivet" cx="89.7" cy="30.3" r="1.4"/>
        <circle class="token-rivet" cx="30.3" cy="89.7" r="1.4"/><circle class="token-rivet" cx="89.7" cy="89.7" r="1.4"/>
        <g class="token-embers"><circle class="ember ember-a" cx="12" cy="54" r="1.2"/><circle class="ember ember-b" cx="105" cy="49" r="1"/><circle class="ember ember-c" cx="17" cy="83" r=".8"/><circle class="ember ember-d" cx="101" cy="79" r="1.1"/><circle class="ember ember-e" cx="34" cy="12" r=".8"/></g>
      </svg>`;
  }
  globalThis.SouldiersCharacterToken = Object.freeze({ renderCharacterToken, colors: Object.freeze(Object.keys(PALETTE)) });
})();
