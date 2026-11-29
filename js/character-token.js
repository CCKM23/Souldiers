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
  function safeColor(value, fallback) {
    return Object.prototype.hasOwnProperty.call(PALETTE, value) ? value : fallback;
  }

  function renderCharacterToken({ primaryColor = 'Red', secondaryColor = 'Blue' } = {}) {
    const id = `souldiers-token-${++tokenInstance}`;
    const primary = PALETTE[safeColor(primaryColor, 'Red')];
    const secondary = PALETTE[safeColor(secondaryColor, 'Blue')];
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

  function installPickerBehavior() {
    const pickers = Array.from(document.querySelectorAll('.color-picker[data-trait]'));
    if (!pickers.length) return;

    const pinkChoiceByTrait = { primaryColor: false, secondaryColor: false };
    const pinkColors = {
      fill: '#9a4f78', light: '#d58dab', shadow: '#3d2131'
    };

    // Add Pink to both existing palettes without replacing the existing controls.
    for (const picker of pickers) {
      const options = picker.querySelector('.picker-options');
      if (!options || options.querySelector('[data-value="Pink"]')) continue;
      const trait = picker.dataset.trait === 'primaryColor' ? 'Primary' : 'Secondary';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice';
      button.dataset.value = 'Pink';
      button.setAttribute('aria-label', `${trait} color: Pink`);
      button.setAttribute('aria-pressed', 'false');
      button.title = 'Pink';
      const swatch = document.createElement('span');
      swatch.className = 'swatch';
      swatch.dataset.color = 'Pink';
      swatch.setAttribute('aria-hidden', 'true');
      button.append(swatch);
      options.append(button);
    }

    // The existing app accepts only its original palette list. Bridge Pink through
    // its color-selection handler, then restore Pink in the UI and token model.
    const characterApi = globalThis.SouldiersCharacter;
    if (characterApi && typeof characterApi.createCharacterEntity === 'function') {
      const createEntity = characterApi.createCharacterEntity;
      characterApi.createCharacterEntity = (options = {}) => {
        const appearance = { ...(options.appearance || {}) };
        if (pinkChoiceByTrait.primaryColor && appearance.primaryColor === 'Purple') appearance.primaryColor = 'Pink';
        if (pinkChoiceByTrait.secondaryColor && appearance.secondaryColor === 'Purple') appearance.secondaryColor = 'Pink';
        return createEntity({ ...options, appearance });
      };
    }
    const tokenApi = globalThis.SouldiersCharacterToken;
    if (tokenApi) {
      const renderToken = tokenApi.renderCharacterToken;
      tokenApi.renderCharacterToken = (colors = {}) => renderToken({
        ...colors,
        primaryColor: pinkChoiceByTrait.primaryColor && colors.primaryColor === 'Purple' ? 'Pink' : colors.primaryColor,
        secondaryColor: pinkChoiceByTrait.secondaryColor && colors.secondaryColor === 'Purple' ? 'Pink' : colors.secondaryColor
      });
      tokenApi.colors = Object.freeze(Object.keys(PALETTE));
    }

    document.addEventListener('click', (event) => {
      const target = event.target;
      const picker = target && typeof target.closest === 'function' ? target.closest('.color-picker[data-trait]') : null;
      const summary = target && typeof target.closest === 'function' ? target.closest('.color-picker summary') : null;
      if (!picker) {
        pickers.forEach((entry) => { entry.open = false; });
        return;
      }

      if (summary) {
        // Native <details> toggles after click propagation.
        window.setTimeout(() => {
          if (picker.open) pickers.forEach((entry) => { if (entry !== picker) entry.open = false; });
        }, 0);
        return;
      }

      const choice = target && typeof target.closest === 'function' ? target.closest('.picker-options .choice') : null;
      if (!choice) return;
      const trait = picker.dataset.trait;
      if (choice.dataset.value === 'Pink') {
        pinkChoiceByTrait[trait] = true;
        choice.dataset.value = 'Purple';
        window.setTimeout(() => {
          choice.dataset.value = 'Pink';
          picker.querySelectorAll('.choice').forEach((option) => {
            const selected = option === choice;
            option.classList.toggle('selected', selected);
            option.setAttribute('aria-pressed', String(selected));
          });
          const swatch = picker.querySelector('summary .swatch');
          if (swatch) swatch.dataset.color = 'Pink';
          const preview = document.getElementById('character-token-preview');
          if (preview && tokenApi) {
            preview.innerHTML = tokenApi.renderCharacterToken({
              primaryColor: pinkChoiceByTrait.primaryColor ? 'Pink' : picker.dataset.trait === 'primaryColor' ? 'Purple' : 'Red',
              secondaryColor: pinkChoiceByTrait.secondaryColor ? 'Pink' : picker.dataset.trait === 'secondaryColor' ? 'Purple' : 'Blue'
            });
          }
        }, 0);
      } else {
        pinkChoiceByTrait[trait] = false;
      }
      pickers.forEach((entry) => { entry.open = false; });
    }, true);

    // Covers keyboard-triggered opening as well as pointer interaction.
    pickers.forEach((picker) => picker.addEventListener('toggle', () => {
      if (picker.open) pickers.forEach((entry) => { if (entry !== picker) entry.open = false; });
    }));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') pickers.forEach((picker) => { picker.open = false; });
    });
    const newGame = document.getElementById('newGame');
    if (newGame) newGame.addEventListener('click', () => {
      pinkChoiceByTrait.primaryColor = false;
      pinkChoiceByTrait.secondaryColor = false;
    });
  }

  globalThis.SouldiersCharacterToken = Object.freeze({ renderCharacterToken, colors: Object.freeze(Object.keys(PALETTE)) });
  installPickerBehavior();
})();
