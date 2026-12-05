(() => {
  'use strict';

  const nameInput = document.getElementById('characterName');
  const previewName = document.getElementById('previewName');
  const confirmButton = document.getElementById('confirmCharacter');
  if (!nameInput || !confirmButton) return;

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
    if (trimmedName()) validationMessage.hidden = true;
  }

  // app.js updates its preview in the bubbling phase using a legacy fallback;
  // defer this clean, empty-when-blank value until after that listener has run.
  document.addEventListener('input', (event) => {
    if (event.target !== nameInput) return;
    window.setTimeout(updateNamePreview, 0);
  }, true);
  window.setTimeout(updateNamePreview, 0);

  // Capture before the app's button handler so a blank name cannot start a journey.
  document.addEventListener('click', (event) => {
    if (event.target !== confirmButton) return;
    if (trimmedName()) {
      validationMessage.hidden = true;
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    validationMessage.hidden = false;
    nameInput.setAttribute('aria-invalid', 'true');
    nameInput.focus();
  }, true);

  nameInput.addEventListener('input', () => {
    nameInput.removeAttribute('aria-invalid');
  });
})();
