(() => {
  'use strict';

  const BASE_STATS = Object.freeze({ hp: 100, attack: 10, defense: 8 });
  const STAT_GROWTH = Object.freeze({ hp: 20, attack: 2, defense: 1 });
  const MAX_SUBORDINATES = 3;
  const RANKS_BY_DISTANCE = Object.freeze(['Prince', 'Warden', 'Knight', 'Squire', 'Soldier']);

  function calculateStats(level = 1, soulLevel = 1, baseStats = BASE_STATS) {
    const progression = Math.max(1, Number(level) || 1) * Math.max(1, Number(soulLevel) || 1);
    const growth = progression - 1;
    return Object.fromEntries(Object.entries(baseStats).map(([stat, base]) => [
      stat,
      Math.round(base + (STAT_GROWTH[stat] || 0) * growth)
    ]));
  }

  function createCharacterEntity({
    id,
    name = 'Nameless Soul',
    role = 'soldier',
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
    const colors = ['Red', 'Blue', 'Green', 'Yellow', 'White', 'Black', 'Purple'];

    return {
      id: characterId,
      name: String(name).trim() || 'Nameless Soul',
      role: String(role).toLowerCase(),
      unlocked: Boolean(unlocked),
      appearance: {
        primaryColor: colors.includes(appearance.primaryColor) ? appearance.primaryColor : 'Red',
        secondaryColor: colors.includes(appearance.secondaryColor) ? appearance.secondaryColor : 'Blue'
      },
      stats: calculateStats(safeLevel, safeSoulLevel, baseStats),
      level: safeLevel,
      xp: Math.max(0, Number(xp) || 0),
      soulLevel: safeSoulLevel,
      soulXp: Math.max(0, Number(soulXp) || 0)
    };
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
    createArmyHierarchy,
    createArmyNode,
    assignArmyRanks,
    rankForDistance,
    MAX_SUBORDINATES
  });
})();
