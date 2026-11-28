(() => {
  'use strict';

  const SAVE_KEY = 'souldiers_save_data';
  const titleScreen = document.getElementById('titleScreen');
  const journeyScreen = document.getElementById('journeyScreen');
  const journeyMessage = document.getElementById('journeyMessage');
  const journeyCaption = document.getElementById('journeyCaption');
  const menu = document.getElementById('menu');
  const backButton = document.getElementById('backToTitle');
  const resetButton = document.getElementById('resetSave');
  const canvas = document.getElementById('spectralCanvas');
  const context = canvas.getContext('2d');
  let particles = [];
  let animationFrame = 0;

  function hasSaveData() {
    try {
      return localStorage.getItem(SAVE_KEY) !== null;
    } catch (error) {
      console.warn('Souldiers save data is unavailable in this browser.', error);
      return false;
    }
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
    menu.replaceChildren();
    if (hasSaveData()) {
      menu.append(makeButton('Continue', () => showJourney('Loading Saved Soul...'), true));
    }
    menu.append(makeButton('New Game', startNewGame));
  }

  function startNewGame() {
    const saveData = {
      version: 1,
      createdAt: new Date().toISOString(),
      journeyStarted: true
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (error) {
      console.warn('Could not write Souldiers save data.', error);
    }
    showJourney('STARTING NEW JOURNEY...', 'From stillness, a first light stirs.');
  }

  function showJourney(message, caption = '') {
    journeyMessage.textContent = message;
    journeyCaption.textContent = caption;
    journeyCaption.hidden = !caption;
    titleScreen.hidden = true;
    journeyScreen.hidden = false;
  }

  function showTitle() {
    journeyScreen.hidden = true;
    titleScreen.hidden = false;
    renderMenu();
  }

  backButton.addEventListener('click', showTitle);
  resetButton.addEventListener('click', () => {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (error) {
      console.warn('Could not clear Souldiers save data.', error);
    }
    showTitle();
  });

  function createParticle(randomY = false) {
    return {
      x: Math.random() * window.innerWidth,
      y: randomY ? Math.random() * window.innerHeight : window.innerHeight + 8,
      radius: .5 + Math.random() * 1.5,
      speed: .12 + Math.random() * .34,
      drift: (Math.random() - .5) * .22,
      alpha: .12 + Math.random() * .4,
      phase: Math.random() * Math.PI * 2
    };
  }

  function resizeCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * ratio);
    canvas.height = Math.floor(window.innerHeight * ratio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(42, Math.max(18, Math.floor(window.innerWidth / 9)));
    particles = Array.from({ length: count }, () => createParticle(true));
  }

  function drawParticles(time = 0) {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const particle of particles) {
      particle.y -= particle.speed;
      particle.x += particle.drift + Math.sin(time / 1800 + particle.phase) * .12;
      if (particle.y < -8) Object.assign(particle, createParticle(false));
      if (particle.x < -8) particle.x = window.innerWidth + 8;
      if (particle.x > window.innerWidth + 8) particle.x = -8;
      context.beginPath();
      context.fillStyle = `rgba(174, 225, 228, ${particle.alpha * (.72 + Math.sin(time / 700 + particle.phase) * .28)})`;
      context.shadowBlur = 9;
      context.shadowColor = 'rgba(125, 214, 222, .7)';
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
    }
    context.shadowBlur = 0;
    animationFrame = window.requestAnimationFrame(drawParticles);
  }

  renderMenu();
  resizeCanvas();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    animationFrame = window.requestAnimationFrame(drawParticles);
  }
  window.addEventListener('resize', resizeCanvas, { passive: true });
  window.addEventListener('pagehide', () => window.cancelAnimationFrame(animationFrame), { once: true });
})();
