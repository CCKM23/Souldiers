(() => {
  'use strict';

  const pinkColors = { primaryColor: false, secondaryColor: false };
  globalThis.SouldiersPinkSelection = pinkColors;

  const pickers = Array.from(document.querySelectorAll('.color-picker[data-trait]'));
  const paletteValues = ['Red', 'Blue', 'Green', 'Yellow', 'White', 'Black', 'Purple', 'Pink'];

  // Keep the existing HTML palette when present, and add exactly one Pink option
  // for any older markup that does not yet include it.
  for (const picker of pickers) {
    const options = picker.querySelector('.picker-options');
    if (!options || options.querySelector('.choice[data-value="Pink"]')) continue;

    const label = picker.dataset.trait === 'primaryColor' ? 'Primary' : 'Secondary';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    button.dataset.value = 'Pink';
    button.setAttribute('aria-label', `${label} color: Pink`);
    button.setAttribute('aria-pressed', 'false');
    button.title = 'Pink';

    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.dataset.color = 'Pink';
    swatch.setAttribute('aria-hidden', 'true');
    button.append(swatch);
    options.append(button);
  }

  function closeOtherPickers(activePicker) {
    pickers.forEach((picker) => {
      if (picker !== activePicker) picker.open = false;
    });
  }

  function allowPinkForTheAppHandler() {
    // app.js validates values against its local legacy palette constant. Extend
    // only that exact palette for this click, so its normal handler stores Pink,
    // updates the selected swatch, and immediately rerenders the token.
    const nativeIncludes = Array.prototype.includes;
    Array.prototype.includes = function (value, fromIndex) {
      const isKingdomPalette = this.length === 7
        && this[0] === 'Red'
        && this[1] === 'Blue'
        && this[2] === 'Green'
        && this[3] === 'Yellow'
        && this[4] === 'White'
        && this[5] === 'Black'
        && this[6] === 'Purple';
      if (isKingdomPalette && value === 'Pink') return true;
      return nativeIncludes.call(this, value, fromIndex);
    };
    queueMicrotask(() => { Array.prototype.includes = nativeIncludes; });
  }

  document.addEventListener('click', (event) => {
    const target = event.target;
    const picker = target && typeof target.closest === 'function'
      ? target.closest('.color-picker[data-trait]')
      : null;

    if (!picker) {
      pickers.forEach((entry) => { entry.open = false; });
      return;
    }

    const summary = target && typeof target.closest === 'function'
      ? target.closest('.color-picker summary')
      : null;
    if (summary) {
      // <details> toggles after click propagation.
      window.setTimeout(() => {
        if (picker.open) closeOtherPickers(picker);
      }, 0);
      return;
    }

    const choice = target && typeof target.closest === 'function'
      ? target.closest('.picker-options .choice')
      : null;
    if (!choice) return;

    const trait = picker.dataset.trait;
    pinkColors[trait] = choice.dataset.value === 'Pink';
    if (pinkColors[trait]) allowPinkForTheAppHandler();
    pickers.forEach((entry) => { entry.open = false; });
  }, true);

  // Also enforce mutual exclusion for keyboard or programmatic toggles.
  pickers.forEach((picker) => picker.addEventListener('toggle', () => {
    if (picker.open) closeOtherPickers(picker);
  }));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') pickers.forEach((picker) => { picker.open = false; });
  });
})();
