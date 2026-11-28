(() => {
  'use strict';

  /** Return reusable top-down token artwork. Appearance classes live on the host. */
  function renderCharacterToken() {
    return `
      <svg class="tactical-token" viewBox="0 0 120 120" role="presentation" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="tokenAura">
            <stop offset="0" stop-color="#9ed9dc" stop-opacity=".22" />
            <stop offset=".68" stop-color="#8dcbd0" stop-opacity=".08" />
            <stop offset="1" stop-color="#8dcbd0" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="tokenSkin" cx="35%" cy="28%" r="78%">
            <stop offset="0" stop-color="var(--skin-light)" />
            <stop offset=".62" stop-color="var(--skin-mid)" />
            <stop offset="1" stop-color="var(--skin-shadow)" />
          </radialGradient>
          <linearGradient id="tokenCrown" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="var(--hair-light)" />
            <stop offset="1" stop-color="var(--hair-tone)" />
          </linearGradient>
          <filter id="tokenGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <circle class="token-aura" cx="60" cy="60" r="58" fill="url(#tokenAura)" />
        <circle class="token-halo" cx="60" cy="60" r="45" />
        <circle class="token-crown" cx="60" cy="60" r="40" />
        <circle class="token-core-shadow" cx="60" cy="62" r="34" />
        <circle class="token-core" cx="60" cy="60" r="33" fill="url(#tokenSkin)" />
        <path class="token-shade" d="M60 27a33 33 0 0 1 0 66z" />
        <path class="token-inner-rim" d="M38 40a31 31 0 0 1 44 0" />
        <path class="token-crest" d="M43 25q5-10 12-13l5 8 5-8q8 4 12 13" />
        <path class="token-facing" d="m60 5 5 10-5-2-5 2z" />
        <path class="token-notch" d="M53 16h14" />
        <circle class="token-rivet" cx="31.7" cy="31.7" r="1.25" />
        <circle class="token-rivet" cx="88.3" cy="31.7" r="1.25" />
        <circle class="token-rivet" cx="31.7" cy="88.3" r="1.25" />
        <circle class="token-rivet" cx="88.3" cy="88.3" r="1.25" />
        <g class="token-embers" fill="#c6e8e5">
          <circle class="ember ember-a" cx="18" cy="54" r="1.1" />
          <circle class="ember ember-b" cx="100" cy="48" r=".9" />
          <circle class="ember ember-c" cx="22" cy="79" r=".75" />
          <circle class="ember ember-d" cx="96" cy="77" r="1" />
          <circle class="ember ember-e" cx="45" cy="14" r=".7" />
          <circle class="ember ember-f" cx="78" cy="105" r=".8" />
        </g>
      </svg>`;
  }

  globalThis.SouldiersCharacterToken = Object.freeze({ renderCharacterToken });
})();
