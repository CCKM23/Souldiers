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

  const FADE_MS = 460;
  const FINAL_PAUSE_MS = 4800;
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
  let advanceTimer = 0;

  function readingDuration(line) {
    // Scale reading time by line length, clamped to a comfortable 2.5–3.5 sec.
    return Math.max(2500, Math.min(3500, 2500 + Math.max(0, line.length - 30) * 35));
  }

  function renderLine() {
    lineElement.textContent = lines[lineIndex];
    progressElement.textContent = `${lineIndex + 1} / ${lines.length}`;
  }

  function startLineTimer() {
    window.clearTimeout(advanceTimer);
    const isFinalLine = lineIndex === lines.length - 1;
    advanceTimer = window.setTimeout(advanceCutscene, isFinalLine ? FINAL_PAUSE_MS : readingDuration(lines[lineIndex]));
  }

  function revealCurrentLine() {
    requestAnimationFrame(() => {
      lineElement.classList.remove('is-transitioning');
      window.setTimeout(() => {
        if (screen.hidden) return;
        isTransitioning = false;
        startLineTimer();
      }, FADE_MS);
    });
  }

  function startCutscene() {
    if (!nameInput.value.trim()) return;
    window.clearTimeout(advanceTimer);
    lineIndex = 0;
    isTransitioning = true;
    renderLine();
    characterScreen.hidden = true;
    journeyScreen.hidden = true;
    screen.hidden = false;
    lineElement.classList.add('is-transitioning');
    advanceButton.focus({ preventScroll: true });
    revealCurrentLine();
  }

  function advanceCutscene() {
    if (screen.hidden || isTransitioning) return;
    window.clearTimeout(advanceTimer);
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
      revealCurrentLine();
    }, FADE_MS);
  }

  // app.js saves the character synchronously in its earlier click handler.
  // Start after that handler; name validation blocks this for blank names.
  confirmButton.addEventListener('click', () => {
    if (!nameInput.value.trim()) return;
    window.setTimeout(startCutscene, 0);
  });

  // Taps/clicks and keyboard activation are optional shortcuts; untouched
  // playback continues automatically on the per-line timer.
  advanceButton.addEventListener('click', advanceCutscene);
  screen.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' || event.key === 'ArrowRight' || event.key === ' ') {
      event.preventDefault();
      advanceCutscene();
    }
  });
  renderLine();
})();
