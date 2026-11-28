(() => {
  'use strict';

  let tokenInstance = 0;
  const PALETTE = Object.freeze({
    Red: Object.freeze({ fill: '#8c3438', light: '#bd6867', shadow: '#351c23', accent: '#703b39' }),
    Blue: Object.freeze({ fill: '#345a79', light: '#7298b1', shadow: '#172632', accent: '#49677d' }),
    Green: Object.freeze({ fill: '#45634b', light: '#829779', shadow: '#1d3025', accent: '#4d694e' }),
    Yellow: Object.freeze({ fill: '#84713c', light: '#b5a15e', shadow: '#382d1a', accent: '#78683c' }),
    White: Object.freeze({ fill: '#a7aaa2', light: '#e0e0d1', shadow: '#4b5050', accent: '#7d8582' }),
    Black: Object.freeze({ fill: '#34383a', light: '#686e6d', shadow: '#101416', accent: '#343b3c' }),
    Purple: Object.freeze({ fill: '#60466e', light: '#967ba1', shadow: '#2d2038', accent: '#634c70' })
  });

  function safeColor(value, fallback) {
    return Object.prototype.hasOwnProperty.call(PALETTE, value) ? value : fallback;
  }

  /** Render the two active kingdom colors in equal core halves with rank ornaments. */
  function renderCharacterToken({ rank = 'Soldier', primaryColor = 'Red', secondaryColor = 'Blue' } = {}) {
    const id = `souldiers-token-${++tokenInstance}`;
    const primary = PALETTE[safeColor(primaryColor, 'Red')];
    const secondary = PALETTE[safeColor(secondaryColor, 'Blue')];
    const prince = String(rank).toLowerCase() === 'prince';
    const ornaments = prince
      ? `<path class="token-prince-crown" d="m40 20 7-10 7 8 6-12 6 12 7-8 7 10"/><path class="token-prince-arc" d="M31 31a41 41 0 0 1 58 0"/><circle class="token-jewel" cx="60" cy="15" r="2.5"/><circle class="token-jewel-small" cx="47" cy="19" r="1.3"/><circle class="token-jewel-small" cx="73" cy="19" r="1.3"/>`
      : `<path class="token-rank-mark" d="M51 18h18"/>`;

    return `
      <svg class="tactical-token" viewBox="0 0 120 120" role="presentation" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"
        style="--primary-fill:${primary.fill};--primary-light:${primary.light};--primary-shadow:${primary.shadow};--secondary-fill:${secondary.fill};--secondary-light:${secondary.light};--secondary-shadow:${secondary.shadow};--secondary-accent:${secondary.accent}">
        <defs>
          <radialGradient id="${id}-aura"><stop offset="0" stop-color="#9ed9dc" stop-opacity=".2"/><stop offset=".7" stop-color="#8dcbd0" stop-opacity=".06"/><stop offset="1" stop-color="#8dcbd0" stop-opacity="0"/></radialGradient>
          <radialGradient id="${id}-primary" cx="34%" cy="27%" r="78%"><stop offset="0" stop-color="var(--primary-light)"/><stop offset=".62" stop-color="var(--primary-fill)"/><stop offset="1" stop-color="var(--primary-shadow)"/></radialGradient>
          <radialGradient id="${id}-secondary" cx="34%" cy="27%" r="78%"><stop offset="0" stop-color="var(--secondary-light)"/><stop offset=".62" stop-color="var(--secondary-fill)"/><stop offset="1" stop-color="var(--secondary-shadow)"/></radialGradient>
          <linearGradient id="${id}-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--secondary-light)"/><stop offset="1" stop-color="var(--secondary-accent)"/></linearGradient>
          <clipPath id="${id}-left"><path d="M60 26a34 34 0 0 0 0 68z"/></clipPath>
          <clipPath id="${id}-right"><path d="M60 26a34 34 0 0 1 0 68z"/></clipPath>
          <filter id="${id}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <circle class="token-aura" cx="60" cy="60" r="58" fill="url(#${id}-aura)"/>
        <circle class="token-shadow" cx="60" cy="62" r="43"/>
        <circle class="token-outer-rim" cx="60" cy="60" r="42" stroke="url(#${id}-rim)" filter="url(#${id}-glow)"/>
        <circle class="token-ring" cx="60" cy="60" r="38" stroke="var(--secondary-accent)"/>
        <circle class="token-fill token-fill-primary" cx="60" cy="60" r="34" fill="url(#${id}-primary)" clip-path="url(#${id}-left)"/>
        <circle class="token-fill token-fill-secondary" cx="60" cy="60" r="34" fill="url(#${id}-secondary)" clip-path="url(#${id}-right)"/>
        <path class="token-core-shade" d="M60 26a34 34 0 0 1 0 68z"/>
        <path class="token-split" d="M60 27v66"/>
        <path class="token-highlight" d="M39 39a30 30 0 0 1 42 0"/>
        <path class="token-facing" d="m60 3 6 12-6-2-6 2z"/>
        <path class="token-facing-line" d="M52 17h16"/>
        ${ornaments}
        <circle class="token-rivet" cx="30.3" cy="30.3" r="1.5"/><circle class="token-rivet" cx="89.7" cy="30.3" r="1.5"/>
        <circle class="token-rivet" cx="30.3" cy="89.7" r="1.5"/><circle class="token-rivet" cx="89.7" cy="89.7" r="1.5"/>
        <g class="token-embers"><circle class="ember ember-a" cx="12" cy="54" r="1.2"/><circle class="ember ember-b" cx="105" cy="49" r="1"/><circle class="ember ember-c" cx="17" cy="83" r=".8"/><circle class="ember ember-d" cx="101" cy="79" r="1.1"/><circle class="ember ember-e" cx="34" cy="12" r=".8"/><circle class="ember ember-f" cx="83" cy="108" r=".9"/></g>
      </svg>`;
  }

  globalThis.SouldiersCharacterToken = Object.freeze({ renderCharacterToken, colors: Object.freeze(Object.keys(PALETTE)) });
})();
