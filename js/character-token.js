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
    Purple: { fill: '#60466e', light: '#967ba1', shadow: '#2d2038' },
    Pink: { fill: '#9a4f78', light: '#d58dab', shadow: '#3d2131' }
  });

  function selectedColor(color, trait) {
    const pinkFlags = globalThis.SouldiersPinkSelection;
    return color === 'Purple' && pinkFlags && pinkFlags[trait] ? 'Pink' : color;
  }

  function renderCharacterToken({ primaryColor = 'Red', secondaryColor = 'Blue' } = {}) {
    const id = `souldiers-token-${++tokenInstance}`;
    const primary = PALETTE[Object.hasOwn(PALETTE, selectedColor(primaryColor, 'primaryColor')) ? selectedColor(primaryColor, 'primaryColor') : 'Red'];
    const secondary = PALETTE[Object.hasOwn(PALETTE, selectedColor(secondaryColor, 'secondaryColor')) ? selectedColor(secondaryColor, 'secondaryColor') : 'Blue'];
    return `
      <svg class="tactical-token" viewBox="0 0 120 120" role="presentation" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="--primary-fill:${primary.fill};--primary-light:${primary.light};--primary-shadow:${primary.shadow};--secondary-fill:${secondary.fill};--secondary-light:${secondary.light};--secondary-shadow:${secondary.shadow}">
        <defs>
          <radialGradient id="${id}-primary" cx="34%" cy="27%" r="78%"><stop offset="0" stop-color="var(--primary-light)"/><stop offset=".62" stop-color="var(--primary-fill)"/><stop offset="1" stop-color="var(--primary-shadow)"/></radialGradient>
          <radialGradient id="${id}-secondary" cx="34%" cy="27%" r="78%"><stop offset="0" stop-color="var(--secondary-light)"/><stop offset=".62" stop-color="var(--secondary-fill)"/><stop offset="1" stop-color="var(--secondary-shadow)"/></radialGradient>
          <clipPath id="${id}-left"><path d="M60 26a34 34 0 0 0 0 68z"/></clipPath>
          <clipPath id="${id}-right"><path d="M60 26a34 34 0 0 1 0 68z"/></clipPath>
          <filter id="${id}-silver-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.25" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <circle class="token-outer-rim" cx="60" cy="60" r="41.5" filter="url(#${id}-silver-glow)"/>
        <circle class="token-fill token-fill-primary" cx="60" cy="60" r="36" fill="url(#${id}-primary)" clip-path="url(#${id}-left)"/>
        <circle class="token-fill token-fill-secondary" cx="60" cy="60" r="36" fill="url(#${id}-secondary)" clip-path="url(#${id}-right)"/>
        <circle class="token-inner-outline" cx="60" cy="60" r="35"/>
        <path class="token-split" d="M60 25v70"/>
      </svg>`;
  }

  globalThis.SouldiersCharacterToken = Object.freeze({
    renderCharacterToken,
    colors: Object.freeze(Object.keys(PALETTE))
  });
})();
