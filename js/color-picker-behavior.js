(() => {
  'use strict';

  const pinkSelection = { primaryColor: false, secondaryColor: false };
  globalThis.SouldiersPinkSelection = pinkSelection;

  const pickers = Array.from(document.querySelectorAll('.color-picker[data-trait]'));
  for (const picker of pickers) {
    const options = picker.querySelector('.picker-options');
    if (!options || options.querySelector('[data-value="Pink"]')) continue;
    const primary = picker.dataset.trait === 'primaryColor';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    button.dataset.value = 'Pink';
    button.setAttribute('aria-label', `${primary ? 'Primary' : 'Secondary'} color: Pink`);
    button.setAttribute('aria-pressed', 'false');
    button.title = 'Pink';
    const swatch = document.createElement('span');
    swatch.className = 'swatch';
    swatch.dataset.color = 'Pink';
    swatch.setAttribute('aria-hidden', 'true');
    button.append(swatch);
    options.append(button);
  }

  function closePickers(except = null) {
    pickers.forEach((picker) => { if (picker !== except) picker.open = false; });
  }
  function updatePinkSelection(picker, choice) {
    const trait = picker.dataset.trait;
    const color = choice.dataset.value;
    pinkSelection[trait] = color === 'Pink';
    if (color !== 'Pink') return;

    // The existing application handler knows every legacy color but not Pink yet.
    // Purple is used only while that handler runs; its saved and rendered color is
    // resolved to Pink by the model/token APIs using pinkSelection above.
    choice.dataset.value = 'Purple';
    window.setTimeout(() => {
      choice.dataset.value = 'Pink';
      picker.querySelectorAll('.picker-options .choice').forEach((option) => {
        const selected = option === choice;
        option.classList.toggle('selected', selected);
        option.setAttribute('aria-pressed', String(selected));
      });
      const swatch = picker.querySelector('summary .swatch');
      if (swatch) swatch.dataset.color = 'Pink';
    }, 0);
  }

  document.addEventListener('click', (event) => {
    const target = event.target;
    const picker = target && typeof target.closest === 'function'
      ? target.closest('.color-picker[data-trait]')
      : null;
    if (!picker) {
      closePickers();
      return;
    }

    const summary = target && typeof target.closest === 'function'
      ? target.closest('.color-picker summary')
      : null;
    if (summary) {
      window.setTimeout(() => {
        if (picker.open) closePickers(picker);
      }, 0);
      return;
    }

    const choice = target && typeof target.closest === 'function'
      ? target.closest('.picker-options .choice')
      : null;
    if (choice) {
      updatePinkSelection(picker, choice);
      closePickers();
    }
  }, true);

  // Native keyboard toggles must enforce the same one-picker-at-a-time rule.
  pickers.forEach((picker) => picker.addEventListener('toggle', () => {
    if (picker.open) closePickers(picker);
  }));
})();
