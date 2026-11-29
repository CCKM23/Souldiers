(() => {
  'use strict';

  const SAVE_KEY = 'souldiers_save_data';
  const COLORS = ['Red', 'Blue', 'Green', 'Yellow', 'White', 'Black', 'Purple'];
  const QUESTION_KEYS = ['questionOne', 'questionTwo', 'questionThree'];
  const titleScreen = document.getElementById('titleScreen');
  const menu = document.getElementById('menu');
  const continueButton = document.getElementById('continueGame');
  const newGameButton = document.getElementById('newGame');
  const characterScreen = document.getElementById('characterScreen');
  const journeyScreen = document.getElementById('journeyScreen');
  const journeyMessage = document.getElementById('journeyMessage');
  const journeyCaption = document.getElementById('journeyCaption');
  const nameInput = document.getElementById('characterName');
  const tokenPreview = document.getElementById('character-token-preview');
  const previewName = document.getElementById('previewName');
  const statElements = {
    strength: document.getElementById('statStrength'),
    agility: document.getElementById('statAgility'),
    intelligence: document.getElementById('statIntelligence')
  };
  const backButton = document.getElementById('backToTitle');
  const cancelButton = document.getElementById('cancelCreation');
  const confirmButton = document.getElementById('confirmCharacter');
  const resetButton = document.getElementById('resetSave');
  const canvas = document.getElementById('spectralCanvas');
  const context = getCanvasContext();
  const state = {
    colors: { primaryColor: 'Red', secondaryColor: 'Blue' },
    choices: { questionOne: 1, questionTwo: 1, questionThree: 1 }
  };
  let particles = [];
  let animationFrame = 0;
  let viewportWidth = 0;
  let viewportHeight = 0;

  function logSecondaryFailure(label, error) {
    console.warn(`Souldiers ${label} failed; title actions remain available.`, error);
  }
  function getCanvasContext() {
    try { return canvas && typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null; }
    catch (error) { logSecondaryFailure('canvas setup', error); return null; }
  }
  function hasSaveData() {
    try { return localStorage.getItem(SAVE_KEY) !== null; }
    catch (error) { logSecondaryFailure('save check', error); return false; }
  }
  function readSaveData() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) { logSecondaryFailure('save read', error); return null; }
  }
  function setTitleActive() {
    if (titleScreen) titleScreen.hidden = false;
    if (characterScreen) characterScreen.hidden = true;
    if (journeyScreen) journeyScreen.hidden = true;
  }
  function refreshContinueButton() {
    if (continueButton) continueButton.hidden = !hasSaveData();
  }
  function renderTitleMenu() {
    // Keep pre-rendered HTML controls intact: optional UI must never replace or remove them.
    refreshContinueButton();
    if (menu) menu.hidden = false;
    setTitleActive();
  }
  function showScreen(screen) {
    if (screen === titleScreen) return renderTitleMenu();
    if (titleScreen) titleScreen.hidden = true;
    if (characterScreen) characterScreen.hidden = screen !== characterScreen;
    if (journeyScreen) journeyScreen.hidden = screen !== journeyScreen;
  }
  function makeSafeName() {
    try { return (nameInput?.value || '').trim() || 'Nameless Soul'; }
    catch (error) { logSecondaryFailure('name field read', error); return 'Nameless Soul'; }
  }
  function setPickerSelection(group, color) {
    try {
      if (!group) return;
      group.querySelectorAll('.choice').forEach((button) => {
        const active = button.dataset.value === color;
        button.classList.toggle('selected', active);
        button.setAttribute('aria-pressed', String(active));
      });
      const swatch = group.querySelector('summary .swatch');
      if (swatch) swatch.dataset.color = color;
    } catch (error) { logSecondaryFailure('color swatch update', error); }
  }
  function updateStats() {
    try {
      const api = window.SouldiersCharacter;
      if (!api || typeof api.calculateStats !== 'function') return;
      const stats = api.calculateStats(1, 1, undefined, state.choices);
      for (const [key, element] of Object.entries(statElements)) {
        if (element && stats && Number.isFinite(Number(stats[key]))) element.textContent = String(stats[key]);
      }
    } catch (error) { logSecondaryFailure('stat preview', error); }
  }
  function updateToken() {
    try {
      if (!tokenPreview) return;
      const tokenApi = window.SouldiersCharacterToken;
      if (!tokenApi || typeof tokenApi.renderCharacterToken !== 'function') return;
      const name = makeSafeName();
      tokenPreview.setAttribute('aria-label', `${name}, Prince, ${state.colors.primaryColor} and ${state.colors.secondaryColor}`);
      const markup = tokenApi.renderCharacterToken({ primaryColor: state.colors.primaryColor, secondaryColor: state.colors.secondaryColor });
      tokenPreview.innerHTML = markup;
    } catch (error) { logSecondaryFailure('token rendering', error); }
  }
  function updateName() {
    try { if (previewName) previewName.textContent = makeSafeName(); }
    catch (error) { logSecondaryFailure('name preview', error); }
  }
  function updatePreview() {
    updateName();
    updateStats();
    updateToken();
  }
  function resetCreationDefaults() {
    try { if (nameInput) nameInput.value = ''; }
    catch (error) { logSecondaryFailure('name reset', error); }
    Object.assign(state.colors, { primaryColor: 'Red', secondaryColor: 'Blue' });
    Object.assign(state.choices, { questionOne: 1, questionTwo: 1, questionThree: 1 });
    document.querySelectorAll('[data-trait]').forEach((group) => {
      try {
        const trait = group.dataset.trait;
        if (trait === 'primaryColor' || trait === 'secondaryColor') {
          setPickerSelection(group, state.colors[trait]);
          group.open = false;
        } else if (QUESTION_KEYS.includes(trait)) {
          group.querySelectorAll('.choice').forEach((button) => {
            const active = Number(button.dataset.value) === state.choices[trait];
            button.classList.toggle('selected', active);
            button.setAttribute('aria-pressed', String(active));
          });
        }
      } catch (error) { logSecondaryFailure('choice reset', error); }
    });
    updatePreview();
  }
  function openCharacterCreation() {
    if (!characterScreen) return;
    resetCreationDefaults();
    showScreen(characterScreen);
    try { nameInput?.focus({ preventScroll: true }); }
    catch (error) { logSecondaryFailure('name input focus', error); }
  }
  function showJourney(message, caption = '') {
    if (!journeyScreen || !journeyMessage || !journeyCaption) return;
    try {
      journeyMessage.textContent = message;
      journeyCaption.textContent = caption;
      journeyCaption.hidden = !caption;
      showScreen(journeyScreen);
    } catch (error) {
      logSecondaryFailure('journey screen', error);
      renderTitleMenu();
    }
  }
  function continueGame() {
    try {
      const save = readSaveData();
      const character = save && (save.activeCharacter || save.characters?.find((entry) => entry.id === save.activeCharacterId) || save.characters?.[0]);
      showJourney('Loading Saved Soul...', character ? `${character.name} · Level ${character.level}` : '');
    } catch (error) { logSecondaryFailure('continue action', error); renderTitleMenu(); }
  }
  function saveNewCharacter() {
    try {
      const api = window.SouldiersCharacter;
      if (!api || typeof api.createCharacterEntity !== 'function') throw new Error('Character model is unavailable.');
      const selectedChoices = typeof api.normalizeChoices === 'function' ? api.normalizeChoices(state.choices) : { ...state.choices };
      const prince = api.createCharacterEntity({ name: makeSafeName(), role: 'prince', unlocked: true, appearance: { ...state.colors }, choices: selectedChoices, level: 1, xp: 0, soulLevel: 1, soulXp: 0 });
      const firstSoldier = api.createCharacterEntity({ name: `${prince.name}'s Guard`, role: 'soldier', unlocked: true, appearance: { ...state.colors }, choices: typeof api.randomFirstLifeChoices === 'function' ? api.randomFirstLifeChoices() : { questionOne: 1, questionTwo: 1, questionThree: 1 }, level: 1, xp: 0, soulLevel: 1, soulXp: 0 });
      const commandTree = typeof api.createArmyHierarchy === 'function' ? api.createArmyHierarchy(prince, firstSoldier) : { characterId: prince.id, distanceFromPrince: 0, rank: 'Prince', subordinates: [{ characterId: firstSoldier.id, distanceFromPrince: 1, rank: 'Warden', subordinates: [] }] };
      const save = { version: 1, createdAt: new Date().toISOString(), journeyStarted: true, characters: [prince, firstSoldier], activeCharacterId: prince.id, activeCharacter: prince, army: { commandTree, maxDirectSubordinates: 3, initialSoldierId: firstSoldier.id } };
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
      showJourney('STARTING NEW JOURNEY...', `${prince.name} · Prince · Level ${prince.level}`);
    } catch (error) {
      logSecondaryFailure('new character save', error);
      showJourney('Unable to Save Character', 'The character could not be saved. Please try again.');
    }
  }
  function bindCreationControls() {
    try {
      if (nameInput) nameInput.addEventListener('input', updateName);
      document.querySelectorAll('[data-trait]').forEach((group) => {
        try {
          group.addEventListener('click', (event) => {
            try {
              const target = event.target;
              const button = target && typeof target.closest === 'function' ? target.closest('.choice') : null;
              if (!button) return;
              const trait = group.dataset.trait;
              if (trait === 'primaryColor' || trait === 'secondaryColor') {
                if (!COLORS.includes(button.dataset.value)) return;
                state.colors[trait] = button.dataset.value;
                setPickerSelection(group, state.colors[trait]);
                group.open = false;
              } else if (QUESTION_KEYS.includes(trait)) {
                const value = Number(button.dataset.value);
                if (!Number.isInteger(value) || value < 1 || value > 3) return;
                state.choices[trait] = value;
                group.querySelectorAll('.choice').forEach((option) => {
                  const active = option === button;
                  option.classList.toggle('selected', active);
                  option.setAttribute('aria-pressed', String(active));
                });
              } else return;
              updatePreview();
            } catch (error) { logSecondaryFailure('choice selection', error); }
          });
        } catch (error) { logSecondaryFailure('choice listener setup', error); }
      });
    } catch (error) { logSecondaryFailure('creation control setup', error); }
  }

  // Static title buttons exist in HTML; initialization only refreshes Continue visibility.
  renderTitleMenu();
  try { if (newGameButton) newGameButton.addEventListener('click', openCharacterCreation); }
  catch (error) { logSecondaryFailure('New Game listener setup', error); }
  try { if (continueButton) continueButton.addEventListener('click', continueGame); }
  catch (error) { logSecondaryFailure('Continue listener setup', error); }
  try { if (confirmButton) confirmButton.addEventListener('click', saveNewCharacter); }
  catch (error) { logSecondaryFailure('character save listener setup', error); }
  try { if (backButton) backButton.addEventListener('click', renderTitleMenu); }
  catch (error) { logSecondaryFailure('Back listener setup', error); }
  try { if (cancelButton) cancelButton.addEventListener('click', renderTitleMenu); }
  catch (error) { logSecondaryFailure('Cancel listener setup', error); }
  try {
    if (resetButton) resetButton.addEventListener('click', () => {
      try { localStorage.removeItem(SAVE_KEY); }
      catch (error) { logSecondaryFailure('save reset', error); }
      renderTitleMenu();
    });
  } catch (error) { logSecondaryFailure('Reset listener setup', error); }
  bindCreationControls();
  updatePreview();

  function createParticle(randomY = false) {
    return { x: Math.random() * viewportWidth, y: randomY ? Math.random() * viewportHeight : viewportHeight + 8, radius: .5 + Math.random() * 1.5, speed: .12 + Math.random() * .34, drift: (Math.random() - .5) * .22, alpha: .12 + Math.random() * .4, phase: Math.random() * Math.PI * 2 };
  }
  function resizeCanvas() {
    if (!canvas || !context) return;
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    viewportWidth = Math.max(1, bounds.width || document.documentElement.clientWidth || window.innerWidth || 1);
    viewportHeight = Math.max(1, bounds.height || document.documentElement.clientHeight || window.innerHeight || 1);
    canvas.width = Math.floor(viewportWidth * ratio);
    canvas.height = Math.floor(viewportHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles = Array.from({ length: Math.min(42, Math.max(18, Math.floor(viewportWidth / 9))) }, () => createParticle(true));
  }
  function drawParticles(time = 0) {
    if (!context) return;
    try {
      context.clearRect(0, 0, viewportWidth, viewportHeight);
      for (const particle of particles) {
        particle.y -= particle.speed;
        particle.x += particle.drift + Math.sin(time / 1800 + particle.phase) * .12;
        if (particle.y < -8) Object.assign(particle, createParticle(false));
        if (particle.x < -8) particle.x = viewportWidth + 8;
        if (particle.x > viewportWidth + 8) particle.x = -8;
        context.beginPath();
        context.fillStyle = `rgba(174,225,228,${particle.alpha * (.72 + Math.sin(time / 700 + particle.phase) * .28)})`;
        context.shadowBlur = 9;
        context.shadowColor = 'rgba(125,214,222,.7)';
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      }
      context.shadowBlur = 0;
    } catch (error) { logSecondaryFailure('particle animation frame', error); }
    animationFrame = window.requestAnimationFrame(drawParticles);
  }
  try { resizeCanvas(); } catch (error) { logSecondaryFailure('canvas resize', error); }
  try {
    if (context && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) animationFrame = window.requestAnimationFrame(drawParticles);
  } catch (error) { logSecondaryFailure('animation setup', error); }
  try { window.addEventListener('resize', () => { try { resizeCanvas(); } catch (error) { logSecondaryFailure('canvas resize', error); } }, { passive: true }); }
  catch (error) { logSecondaryFailure('resize listener setup', error); }
  try { window.visualViewport?.addEventListener('resize', () => { try { resizeCanvas(); } catch (error) { logSecondaryFailure('viewport resize', error); } }, { passive: true }); }
  catch (error) { logSecondaryFailure('visual viewport listener setup', error); }
  try { window.addEventListener('pagehide', () => window.cancelAnimationFrame(animationFrame), { once: true }); }
  catch (error) { logSecondaryFailure('pagehide listener setup', error); }
})();
