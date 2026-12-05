(() => {
  'use strict';

  const lines = [
    'A horn echoes through the night.',
    'Screams. Steel. Shields colliding.',
    'From the window, the courtyard burns with blood.',
    'The door splinters open.',
    'Blade drawn, ready to strike.',
    'Not an enemy.',
    'The Royal Guard Commander.',
    '"Follow me, Prince."',
    'Into the dark passages beneath the castle.',
    'Safe at last.',
    '"Where is my father? The King?"',
    '"He stayed to defend his people."',
    '"Your place was at your King\'s side!"',
    'The Commander looks at you.',
    '"I am."'
  ];

  const confirmButton = document.getElementById('confirmCharacter');
  const nameInput = document.getElementById('characterName');
  const characterScreen = document.getElementById('characterScreen');
  const journeyScreen = document.getElementById('journeyScreen');
  if (!confirmButton || !nameInput || !characterScreen || !journeyScreen) return;

  const screen = document.createElement('section');
  screen.id = 'introCutscene';
  screen.className = 'screen';
  screen.setAttribute('aria-label', 'Introduction');
  screen.setAttribute('aria-live', 'polite');
  screen.hidden = true;
  screen.innerHTML = '<button class="intro-cutscene-advance" type="button" aria-label="Advance story"><p class="intro-cutscene-line"></p></button><p class="intro-cutscene-progress" aria-hidden="true"></p>';
  document.querySelector('.game-shell')?.append(screen);

  const advanceButton = screen.querySelector('.intro-cutscene-advance');
  const lineElement = screen.querySelector('.intro-cutscene-line');
  const progressElement = screen.querySelector('.intro-cutscene-progress');
  let lineIndex = 0;
  let isTransitioning = false;

  function renderLine() {
    lineElement.textContent = lines[lineIndex];
    progressElement.textContent = `${lineIndex + 1} / ${lines.length}`;
  }

  function startCutscene() {
    if (!nameInput.value.trim()) return;
    lineIndex = 0;
    isTransitioning = false;
    renderLine();
    characterScreen.hidden = true;
    journeyScreen.hidden = true;
    screen.hidden = false;
    advanceButton.focus({ preventScroll: true });
  }

  function advanceCutscene() {
    if (screen.hidden || isTransitioning) return;
    isTransitioning = true;
    lineElement.classList.add('is-transitioning');
    window.setTimeout(() => {
      if (lineIndex === lines.length - 1) {
        screen.hidden = true;
        journeyScreen.hidden = false;
        isTransitioning = false;
        return;
      }
      lineIndex += 1;
      renderLine();
      requestAnimationFrame(() => {
        lineElement.classList.remove('is-transitioning');
        window.setTimeout(() => { isTransitioning = false; }, 460);
      });
    }, 460);
  }

  // app.js saves the character synchronously in its earlier click handler.
  // Start only after that handler has completed; validation's capture guard
  // prevents this listener from running for blank names.
  confirmButton.addEventListener('click', () => {
    if (!nameInput.value.trim()) return;
    window.setTimeout(startCutscene, 0);
  });
  advanceButton.addEventListener('click', advanceCutscene);
  screen.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      advanceCutscene();
    }
  });
  renderLine();
})();
