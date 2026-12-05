(() => {
  'use strict';

  const BASE_PRIMARY_STATS = Object.freeze({ strength: 10, agility: 10, intelligence: 10 });
  const GROWTH_PER_LEVEL = Object.freeze({ strength: 2, agility: 2, intelligence: 2 });
  const MAX_SUBORDINATES = 3;
  const RANKS_BY_DISTANCE = Object.freeze(['Prince', 'Warden', 'Knight', 'Squire', 'Soldier']);
  const CHOICE_KEYS = Object.freeze(['questionOne', 'questionTwo', 'questionThree']);
  const STAT_BY_OPTION = Object.freeze(['strength', 'agility', 'intelligence']);
  const KINGDOM_COLORS = Object.freeze(['Red', 'Blue', 'Green', 'Yellow', 'White', 'Black', 'Purple', 'Pink']);

  function normalizeChoices(choices = {}) {
    return Object.fromEntries(CHOICE_KEYS.map((key) => {
      const value = Number(choices[key]);
      return [key, Number.isInteger(value) && value >= 1 && value <= 3 ? value : 1];
    }));
  }

  // Each answer contributes exactly one point to the selected attribute.
  function primaryStatsFromChoices(choices = {}, baseStats = BASE_PRIMARY_STATS) {
    const selected = normalizeChoices(choices);
    const values = {
      strength: Number(baseStats.strength) || 0,
      agility: Number(baseStats.agility) || 0,
      intelligence: Number(baseStats.intelligence) || 0
    };
    CHOICE_KEYS.forEach((key) => { values[STAT_BY_OPTION[selected[key] - 1]] += 1; });
    return values;
  }

  function calculateStats(level = 1, soulLevel = 1, baseStats = BASE_PRIMARY_STATS, choices = {}) {
    const progression = Math.max(1, Number(level) || 1) * Math.max(1, Number(soulLevel) || 1);
    const growth = progression - 1;
    const chosen = primaryStatsFromChoices(choices, baseStats);
    const primary = Object.fromEntries(Object.entries(chosen).map(([stat, value]) => [
      stat,
      Math.max(1, Math.round(value + (GROWTH_PER_LEVEL[stat] || 0) * growth))
    ]));
    return {
      ...primary,
      hp: primary.strength * 10,
      attack: primary.strength * 2 + Math.floor(primary.intelligence / 3),
      defense: primary.strength + primary.agility,
      attackSpeed: primary.agility,
      criticalRate: Math.min(75, primary.agility + Math.floor(primary.intelligence / 2))
    };
  }

  function createCharacterEntity({ id, name = 'Nameless Soul', role = 'soldier', unlocked = true, appearance = {}, choices = {}, level = 1, xp = 0, soulLevel = 1, soulXp = 0, baseStats = BASE_PRIMARY_STATS } = {}) {
    const safeLevel = Math.max(1, Number(level) || 1);
    const safeSoulLevel = Math.max(1, Number(soulLevel) || 1);
    const characterId = id || (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `soul-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);
    const safeChoices = normalizeChoices(choices);
    const pinkSelection = globalThis.SouldiersPinkSelection || {};
    const primaryColor = pinkSelection.primaryColor && appearance.primaryColor === 'Purple' ? 'Pink' : appearance.primaryColor;
    const secondaryColor = pinkSelection.secondaryColor && appearance.secondaryColor === 'Purple' ? 'Pink' : appearance.secondaryColor;
    return {
      id: characterId,
      name: String(name).trim() || 'Nameless Soul',
      role: String(role).toLowerCase(),
      unlocked: Boolean(unlocked),
      appearance: {
        primaryColor: KINGDOM_COLORS.includes(primaryColor) ? primaryColor : 'Red',
        secondaryColor: KINGDOM_COLORS.includes(secondaryColor) ? secondaryColor : 'Blue'
      },
      choices: safeChoices,
      stats: calculateStats(safeLevel, safeSoulLevel, baseStats, safeChoices),
      level: safeLevel,
      xp: Math.max(0, Number(xp) || 0),
      soulLevel: safeSoulLevel,
      soulXp: Math.max(0, Number(soulXp) || 0)
    };
  }

  function randomFirstLifeChoices(random = Math.random) {
    return Object.fromEntries(CHOICE_KEYS.map((key) => [key, 1 + Math.floor(random() * 3)]));
  }
  function rankForDistance(distance) {
    return RANKS_BY_DISTANCE[Math.min(Math.max(0, distance), RANKS_BY_DISTANCE.length - 1)];
  }
  function createArmyNode(characterId, subordinateIds = []) {
    if (subordinateIds.length > MAX_SUBORDINATES) {
      throw new RangeError(`An army unit can have at most ${MAX_SUBORDINATES} direct subordinates.`);
    }
    return { characterId, subordinates: subordinateIds.map((id) => createArmyNode(id)) };
  }
  function assignArmyRanks(node, distance = 0) {
    const depth = Math.max(0, Number(distance) || 0);
    return {
      ...node,
      distanceFromPrince: depth,
      rank: rankForDistance(depth),
      subordinates: (node.subordinates || []).map((child) => assignArmyRanks(child, depth + 1))
    };
  }
  function createArmyHierarchy(prince, firstSoldier) {
    if (prince.role !== 'prince') throw new TypeError('The army root must be a prince.');
    if (firstSoldier.role === 'prince') throw new TypeError('A subordinate cannot outrank the prince.');
    return assignArmyRanks(createArmyNode(prince.id, [firstSoldier.id]));
  }

  globalThis.SouldiersCharacter = Object.freeze({
    createCharacterEntity,
    calculateStats,
    primaryStatsFromChoices,
    normalizeChoices,
    randomFirstLifeChoices,
    createArmyHierarchy,
    createArmyNode,
    assignArmyRanks,
    colors: KINGDOM_COLORS
  });
})();
