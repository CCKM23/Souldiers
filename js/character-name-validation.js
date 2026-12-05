(() => {
  'use strict';

  const nameInput = document.getElementById('characterName');
  const previewName = document.getElementById('previewName');
  const confirmButton = document.getElementById('confirmCharacter');
  if (!nameInput || !confirmButton) return;

  // Keep the requirement explicit in the DOM as well as enforced by the
  // click guard, including when saveNewCharacter is bound by app.js.
  nameInput.required = true;
  nameInput.setAttribute('aria-required', 'true');

  const validationMessage = document.createElement('p');
  validationMessage.className = 'name-validation-message';
  validationMessage.id = 'characterNameError';
  validationMessage.setAttribute('role', 'alert');
  validationMessage.hidden = true;
  validationMessage.textContent = 'Please enter a name for your soul.';
  nameInput.insertAdjacentElement('afterend', validationMessage);
  nameInput.setAttribute('aria-describedby', validationMessage.id);

  function trimmedName() {
    return nameInput.value.trim();
  }

  function updateNamePreview() {
    if (previewName) previewName.textContent = trimmedName();
    if (trimmedName()) {
      validationMessage.hidden = true;
      nameInput.removeAttribute('aria-invalid');
    }
  }

  // app.js updates its preview in the bubbling phase using a legacy fallback;
  // defer the clean, empty-when-blank value until after that listener has run.
  document.addEventListener('input', (event) => {
    if (event.target !== nameInput) return;
    window.setTimeout(updateNamePreview, 0);
  }, true);
  window.setTimeout(updateNamePreview, 0);

  function blockBlankName(event) {
    const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
    const isConfirmAction = path.includes(confirmButton) ||
      event.target === confirmButton || confirmButton.contains(event.target);
    if (!isConfirmAction || trimmedName()) {
      if (isConfirmAction) validationMessage.hidden = true;
      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();
    validationMessage.hidden = false;
    nameInput.setAttribute('aria-invalid', 'true');
    nameInput.focus();
  }

  // Document capture protects the app's save handler; button capture also
  // covers non-bubbling/synthetic activation paths.
  document.addEventListener('click', blockBlankName, true);
  confirmButton.addEventListener('click', blockBlankName, true);

  nameInput.addEventListener('input', () => {
    nameInput.removeAttribute('aria-invalid');
  });

  // Keep the cutscene modular while loading it from the already-included
  // character validation script, so index.html and its existing screens stay intact.
  const loader = document.createElement('script');
  loader.src = new URL('./intro-cutscene-loader.js', document.currentScript.src).href;
  document.head.append(loader);
})();
