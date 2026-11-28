(() => {
  'use strict';

  const BASE_STATS = Object.freeze({ hp: 100, attack: 10, defense: 8 });
  const PER_PRODUCT_LEVEL = Object.freeze({ hp: 20, attack: 2, defense: 1 });

  function calculateStats(level = 1, soulLevel = 1, baseStats = BASE_STATS) {
    const progression = Math.max(1, Number(level) || 1) * Math.max(1, Number(soulLevel) || 1);
    const growth = progression - 1;
    return Object.fromEntries(Object.entries(baseStats).map(([stat, base]) => [
      stat,
      Math.round(base + (PER_PRODUCT_LEVEL[stat] || 0) * growth)
    ]));
  }

  function createCharacterEntity({
    id,
    name = 'Nameless Soul',
    role = 'Wanderer',
    unlocked = true,
    appearance = {},
    level = 1,
    xp = 0,
    soulLevel = 1,
    soulXp = 0,
    baseStats = BASE_STATS
  } = {}) {
    const safeLevel = Math.max(1, Number(level) || 1);
    const safeSoulLevel = Math.max(1, Number(soulLevel) || 1);
    const characterId = id || (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `soul-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);

    return {
      id: characterId,
      name: String(name).trim() || 'Nameless Soul',
      role,
      unlocked: Boolean(unlocked),
      appearance: {
        hairColor: appearance.hairColor || 'Black',
        skinColor: appearance.skinColor || 'Pale',
        bodyBuild: appearance.bodyBuild || 'Slender'
      },
      stats: calculateStats(safeLevel, safeSoulLevel, baseStats),
      level: safeLevel,
      xp: Math.max(0, Number(xp) || 0),
      soulLevel: safeSoulLevel,
      soulXp: Math.max(0, Number(soulXp) || 0)
    };
  }

  globalThis.SouldiersCharacter = Object.freeze({ createCharacterEntity, calculateStats });
})();
