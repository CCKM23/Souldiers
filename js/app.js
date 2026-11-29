(() => {
  'use strict';

  const SAVE_KEY = 'souldiers_save_data';
  const characterApi = window.SouldiersCharacter;
  const tokenApi = window.SouldiersCharacterToken;
  const COLORS = ['Red', 'Blue', 'Green', 'Yellow', 'White', 'Black', 'Purple'];
  const CHOICE_KEYS = ['questionOne', 'questionTwo', 'questionThree'];
  const titleScreen = document.getElementById('titleScreen');
  const menu = document.getElementById('menu');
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
  const cancelCreation = document.getElementById('cancelCreation');
  const confirmCharacter = document.getElementById('confirmCharacter');
  const resetButton = document.getElementById('resetSave');
  const canvas = document.getElementById('spectralCanvas');
  const context = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  const colors = { primaryColor: 'Red', secondaryColor: 'Blue' };
  const choices = { questionOne: 1, questionTwo: 1, questionThree: 1 };
  let particles = [];
  let animationFrame = 0;
  let viewportWidth = 0;
  let viewportHeight = 0;

  function hasSaveData() {
    try { return localStorage.getItem(SAVE_KEY) !== null; }
    catch (error) { console.warn('Souldiers save data is unavailable in this browser.', error); return false; }
  }
  function readSaveData() {
    try { const raw = localStorage.getItem(SAVE_KEY); return raw ? JSON.parse(raw) : null; }
    catch (error) { console.warn('Souldiers save data could not be read.', error); return null; }
  }
  function makeButton(label, action, primary = false) {
    const button = document.createElement('button');
    button.className = `menu-button${primary ? ' primary' : ''}`;
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', action);
    return button;
  }
  function renderMenu() {
    if (!menu) return;
    menu.replaceChildren();
    if (hasSaveData()) menu.append(makeButton('Continue', continueGame, true));
    menu.append(makeButton('New Game', openCharacterCreation));
  }
  function showScreen(screen) {
    if (titleScreen) titleScreen.hidden = screen !== titleScreen;
    if (characterScreen) characterScreen.hidden = screen !== characterScreen;
    if (journeyScreen) journeyScreen.hidden = screen !== journeyScreen;
  }
  function openCharacterCreation() {
    if (!characterScreen || !nameInput) return;
    resetCreationDefaults();
    showScreen(characterScreen);
    safeUpdatePreview();
    nameInput.focus({ preventScroll: true });
  }
  function continueGame() {
    const save = readSaveData();
    const character = save && (save.activeCharacter || save.characters?.find((entry) => entry.id === save.activeCharacterId) || save.characters?.[0]);
    const caption = character ? `${character.name} · Level ${character.level}` : '';
    if (journeyMessage && journeyCaption && journeyScreen) {
      journeyMessage.textContent = 'Loading Saved Soul...';
      journeyCaption.textContent = caption;
      journeyCaption.hidden = !caption;
      showScreen(journeyScreen);
    }
  }
  function resetCreationDefaults() {
    if (nameInput) nameInput.value = '';
    Object.assign(colors, { primaryColor: 'Red', secondaryColor: 'Blue' });
    Object.assign(choices, { questionOne: 1, questionTwo: 1, questionThree: 1 });
    document.querySelectorAll('[data-trait]').forEach((group) => {
      const trait = group.dataset.trait;
      if (trait === 'primaryColor' || trait === 'secondaryColor') {
        setColorPicker(group, colors[trait]);
        group.open = false;
      } else if (CHOICE_KEYS.includes(trait)) {
        group.querySelectorAll('.choice').forEach((button) => {
          const active = Number(button.dataset.value) === choices[trait];
          button.classList.toggle('selected', active);
          button.setAttribute('aria-pressed', String(active));
        });
      }
    });
    safeUpdatePreview();
  }
  function setColorPicker(group, color) {
    group.querySelectorAll('.choice').forEach((button) => {
      const active = button.dataset.value === color;
      button.classList.toggle('selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const swatch = group.querySelector('summary .swatch');
    if (swatch) swatch.dataset.color = color;
  }
  function safeUpdatePreview() {
    try { updatePreview(); }
    catch (error) { console.warn('Character preview could not be updated.', error); }
  }
  function updatePreview() {
    if (!nameInput || !previewName || !tokenPreview || !characterApi || !tokenApi) return;
    const name = nameInput.value.trim() || 'Nameless Soul';
    const stats = characterApi.calculateStats(1, 1, undefined, choices);
    previewName.textContent = name;
    Object.entries(statElements).forEach(([key, element]) => { if (element) element.textContent = String(stats[key]); });
    tokenPreview.setAttribute('aria-label', `${name}, Prince, ${colors.primaryColor} and ${colors.secondaryColor}`);
    tokenPreview.replaceChildren();
    const tokenMarkup = tokenApi.renderCharacterToken({ primaryColor: colors.primaryColor, secondaryColor: colors.secondaryColor });
    tokenPreview.insertAdjacentHTML('beforeend', tokenMarkup);
  }
  function showJourney(message, caption = '') {
    if (!journeyMessage || !journeyCaption || !journeyScreen) return;
    journeyMessage.textContent = message;
    journeyCaption.textContent = caption;
    journeyCaption.hidden = !caption;
    showScreen(journeyScreen);
  }

  function bindCreationControls() {
    if (nameInput) nameInput.addEventListener('input', safeUpdatePreview);
    document.querySelectorAll('[data-trait]').forEach((group) => {
      group.addEventListener('click', (event) => {
        const button = event.target.closest('.choice');
        if (!button) return;
        const trait = group.dataset.trait;
        if (trait === 'primaryColor' || trait === 'secondaryColor') {
          if (!COLORS.includes(button.dataset.value)) return;
          colors[trait] = button.dataset.value;
          setColorPicker(group, colors[trait]);
          group.open = false;
        } else if (CHOICE_KEYS.includes(trait)) {
          const value = Number(button.dataset.value);
          if (!Number.isInteger(value) || value < 1 || value > 3) return;
          choices[trait] = value;
          group.querySelectorAll('.choice').forEach((option) => {
            const active = option === button;
            option.classList.toggle('selected', active);
            option.setAttribute('aria-pressed', String(active));
          });
        } else return;
        safeUpdatePreview();
      });
    });
  }
  function saveNewCharacter() {
    if (!characterApi || !confirmCharacter) return;
    const selectedChoices = characterApi.normalizeChoices(choices);
    const prince = characterApi.createCharacterEntity({ name: nameInput.value.trim() || 'Nameless Soul', role: 'prince', unlocked: true, appearance: { ...colors }, choices: selectedChoices, level: 1, xp: 0, soulLevel: 1, soulXp: 0 });
    const firstSoldier = characterApi.createCharacterEntity({ name: `${prince.name}'s Guard`, role: 'soldier', unlocked: true, appearance: { ...colors }, choices: characterApi.randomFirstLifeChoices(), level: 1, xp: 0, soulLevel: 1, soulXp: 0 });
    const save = {
      version: 1,
      createdAt: new Date().toISOString(),
      journeyStarted: true,
      characters: [prince, firstSoldier],
      activeCharacterId: prince.id,
      activeCharacter: prince,
      army: { commandTree: characterApi.createArmyHierarchy(prince, firstSoldier), maxDirectSubordinates: 3, initialSoldierId: firstSoldier.id }
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
      showJourney('STARTING NEW JOURNEY...', `${prince.name} · Prince · Level ${prince.level}`);
    } catch (error) {
      console.warn('Could not write Souldiers save data.', error);
      showJourney('Unable to Save Character', 'Storage is unavailable. Please enable local storage and try again.');
    }
  }

  // Menu comes first: failures in optional token/stat/canvas setup cannot suppress title actions.
  renderMenu();
  if (confirmCharacter) confirmCharacter.addEventListener('click', saveNewCharacter);
  if (backButton) backButton.addEventListener('click', () => { showScreen(titleScreen); renderMenu(); });
  if (cancelCreation) cancelCreation.addEventListener('click', () => { showScreen(titleScreen); renderMenu(); });
  if (resetButton) resetButton.addEventListener('click', () => {
    try { localStorage.removeItem(SAVE_KEY); }
    catch (error) { console.warn('Could not clear Souldiers save data.', error); }
    showScreen(titleScreen);
    renderMenu();
  });
  bindCreationControls();
  safeUpdatePreview();

  function createParticle(randomY = false) {
    return { x: Math.random() * viewportWidth, y: randomY ? Math.random() * viewportHeight : viewportHeight + 8, radius: .5 + Math.random() * 1.5, speed: .12 + Math.random() * .34, drift: (Math.random() - .5) * .22, alpha: .12 + Math.random() * .4, phase: Math.random() * Math.PI * 2 };
  }
  function resizeCanvas() {
    if (!canvas || !context) return;
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    viewportWidth = Math.max(1, bounds.width || document.documentElement.clientWidth);
    viewportHeight = Math.max(1, bounds.height || document.documentElement.clientHeight);
    canvas.width = Math.floor(viewportWidth * ratio);
    canvas.height = Math.floor(viewportHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    particles = Array.from({ length: Math.min(42, Math.max(18, Math.floor(viewportWidth / 9))) }, () => createParticle(true));
  }
  function drawParticles(time = 0) {
    if (!context) return;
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
    animationFrame = window.requestAnimationFrame(drawParticles);
  }
  try { resizeCanvas(); } catch (error) { console.warn('Backdrop canvas could not initialize.', error); }
  if (context && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) animationFrame = window.requestAnimationFrame(drawParticles);
  window.addEventListener('resize', () => { try { resizeCanvas(); } catch (error) { console.warn('Backdrop resize failed.', error); } }, { passive: true });
  window.visualViewport?.addEventListener('resize', () => { try { resizeCanvas(); } catch (error) { console.warn('Visual viewport resize failed.', error); } }, { passive: true });
  window.addEventListener('pagehide', () => window.cancelAnimationFrame(animationFrame), { once: true });
})();
