// Bestiary of the drowned coast. Each enemy has a move pattern; the intent
// shown above its head is always the move it will actually make next.

export const ENEMIES = {
  crab: { name: 'Ledger Crab', hp: [24, 30], art: 'crab', tier: 1,
    moves: [ { kind: 'attack', dmg: 7 }, { kind: 'defend', block: 8 }, { kind: 'attack', dmg: 10 } ] },
  gull: { name: 'Grave Gull', hp: [18, 24], art: 'gull', tier: 1,
    moves: [ { kind: 'attack', dmg: 5, hits: 2 }, { kind: 'attack', dmg: 8 }, { kind: 'buff', str: 2 } ] },
  eel: { name: 'Ink Eel', hp: [26, 34], art: 'eel', tier: 1,
    moves: [ { kind: 'debuff', weak: 2 }, { kind: 'attack', dmg: 9 }, { kind: 'attack', dmg: 6, poison: 2 } ] },
  jelly: { name: 'Lantern Jelly', hp: [30, 38], art: 'jelly', tier: 1,
    moves: [ { kind: 'attack', dmg: 8 }, { kind: 'buff', str: 1, block: 6 }, { kind: 'attack', dmg: 12 } ] },
  drowned: { name: 'Drowned Clerk', hp: [38, 46], art: 'clerk', tier: 2,
    moves: [ { kind: 'attack', dmg: 11 }, { kind: 'debuff', vuln: 2 }, { kind: 'attack', dmg: 7, hits: 2 } ] },
  siren: { name: 'Silt Siren', hp: [34, 42], art: 'siren', tier: 2,
    moves: [ { kind: 'debuff', weak: 2, vuln: 1 }, { kind: 'attack', dmg: 13 }, { kind: 'buff', str: 2 } ] },
  angler: { name: 'Angler of Debts', hp: [48, 58], art: 'angler', tier: 2,
    moves: [ { kind: 'attack', dmg: 14 }, { kind: 'defend', block: 12 }, { kind: 'attack', dmg: 9, hits: 2 } ] },
  kelpwraith: { name: 'Kelp Wraith', hp: [42, 52], art: 'wraith', tier: 2,
    moves: [ { kind: 'attack', dmg: 10, poison: 3 }, { kind: 'buff', str: 2 }, { kind: 'attack', dmg: 16 } ] },
  bellkeeper: { name: 'Bellkeeper Husk', hp: [58, 70], art: 'husk', tier: 3,
    moves: [ { kind: 'defend', block: 16 }, { kind: 'attack', dmg: 18 }, { kind: 'attack', dmg: 8, hits: 3 } ] },
  tidewitch: { name: 'Tide Witch', hp: [52, 62], art: 'witch', tier: 3,
    moves: [ { kind: 'debuff', weak: 3 }, { kind: 'attack', dmg: 15 }, { kind: 'buff', str: 3 } ] },
  // elites
  krakenling: { name: 'Krakenling', hp: [92, 104], art: 'kraken', tier: 4, elite: true,
    moves: [ { kind: 'attack', dmg: 8, hits: 3 }, { kind: 'buff', str: 2 }, { kind: 'attack', dmg: 22 },
             { kind: 'defend', block: 14 } ] },
  admiral: { name: 'The Sunken Admiral', hp: [108, 122], art: 'admiral', tier: 4, elite: true,
    moves: [ { kind: 'attack', dmg: 16 }, { kind: 'debuff', vuln: 2, weak: 1 },
             { kind: 'attack', dmg: 10, hits: 2 }, { kind: 'buff', str: 2, block: 10 } ] },
  // boss
  leviathan: { name: 'THE TIDEBOUND LEVIATHAN', hp: [210, 210], art: 'leviathan', tier: 5, boss: true,
    moves: [ { kind: 'attack', dmg: 18 }, { kind: 'debuff', weak: 2, vuln: 2 },
             { kind: 'attack', dmg: 9, hits: 3 }, { kind: 'buff', str: 3 },
             { kind: 'attack', dmg: 26 }, { kind: 'defend', block: 20 } ] },
};

// Encounter tables by act progress (floor 1..15)
export function encounterFor(floor, rng, kind) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  if (kind === 'boss') return ['leviathan'];
  if (kind === 'elite') return [pick(['krakenling', 'admiral'])];
  if (floor <= 3) return pick([['crab'], ['gull', 'gull'], ['eel'], ['crab', 'gull'], ['jelly']]);
  if (floor <= 7) return pick([['drowned'], ['eel', 'jelly'], ['siren'], ['crab', 'crab'], ['angler'], ['gull', 'gull', 'gull']]);
  if (floor <= 11) return pick([['kelpwraith'], ['drowned', 'siren'], ['angler', 'eel'], ['bellkeeper'], ['tidewitch'], ['jelly', 'jelly', 'eel']]);
  return pick([['bellkeeper', 'gull'], ['tidewitch', 'kelpwraith'], ['angler', 'angler'], ['drowned', 'drowned', 'siren']]);
}

export function intentLabel(move, str) {
  if (move.kind === 'attack') {
    const dmg = move.dmg + (str || 0);
    return { icon: '⚔', text: move.hits ? `${dmg}×${move.hits}` : `${dmg}`, sub: 'attack', cls: '' };
  }
  if (move.kind === 'defend') return { icon: '🛡', text: `${move.block}`, sub: 'defend', cls: 'def' };
  if (move.kind === 'buff') return { icon: '✦', text: move.str ? `+${move.str} Str` : 'buff', sub: 'empower', cls: 'buff' };
  return { icon: '☠', text: move.weak ? `Weak ${move.weak}` : `Vuln ${move.vuln}`, sub: 'curse', cls: 'buff' };
}
