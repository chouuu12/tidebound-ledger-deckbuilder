// Card pool and relics for The Tidebound Ledger.
// Every card is data: the combat engine reads `fx`, the renderer reads `desc`.
// {dmg} style slots are filled from fx, upgraded values shown green.

export const CARDS = [
  // ---- starting deck ----
  { id: 'harpoon', name: 'Harpoon Jab', cost: 1, type: 'atk', rarity: 'starter', art: 'harpoon',
    desc: 'Deal <b>{dmg}</b> damage.', fx: { dmg: 6 }, up: { dmg: 9 } },
  { id: 'brace', name: 'Brace the Hull', cost: 1, type: 'skl', rarity: 'starter', art: 'hull',
    desc: 'Gain <b>{block}</b> Block.', fx: { block: 5 }, up: { block: 8 } },
  { id: 'tidecall', name: 'Tidecall', cost: 1, type: 'skl', rarity: 'starter', art: 'wave',
    desc: 'Gain <b>{block}</b> Block. Draw <b>{draw}</b> card.', fx: { block: 4, draw: 1 }, up: { block: 7 } },

  // ---- attacks ----
  { id: 'gaff', name: 'Gaff Hook', cost: 1, type: 'atk', rarity: 'common', art: 'hook',
    desc: 'Deal <b>{dmg}</b> damage. Apply <b>{vuln}</b> Vulnerable.', fx: { dmg: 7, vuln: 1 }, up: { dmg: 10, vuln: 2 } },
  { id: 'brine', name: 'Brine Lash', cost: 1, type: 'atk', rarity: 'common', art: 'lash',
    desc: 'Deal <b>{dmg}</b> damage <b>{hits}</b> times.', fx: { dmg: 3, hits: 2 }, up: { dmg: 4 } },
  { id: 'anchor', name: 'Drop Anchor', cost: 2, type: 'atk', rarity: 'common', art: 'anchor',
    desc: 'Deal <b>{dmg}</b> damage.', fx: { dmg: 14 }, up: { dmg: 19 } },
  { id: 'undertow', name: 'Undertow', cost: 1, type: 'atk', rarity: 'common', art: 'undertow',
    desc: 'Deal <b>{dmg}</b> damage to ALL enemies.', fx: { dmg: 5, all: 1 }, up: { dmg: 8 } },
  { id: 'inkdart', name: 'Ink Dart', cost: 0, type: 'atk', rarity: 'common', art: 'dart',
    desc: 'Deal <b>{dmg}</b> damage. Apply <b>{poison}</b> Poison.', fx: { dmg: 3, poison: 2 }, up: { dmg: 5, poison: 3 } },
  { id: 'riptide', name: 'Riptide Cut', cost: 1, type: 'atk', rarity: 'common', art: 'cut',
    desc: 'Deal <b>{dmg}</b> damage. Draw <b>{draw}</b> card.', fx: { dmg: 6, draw: 1 }, up: { dmg: 9 } },
  { id: 'barnacle', name: 'Barnacle Slam', cost: 1, type: 'atk', rarity: 'uncommon', art: 'barnacle',
    desc: 'Deal damage equal to your Block (<b>{dmg}</b> + Block).', fx: { dmg: 4, blockDmg: 1 }, up: { dmg: 8 } },
  { id: 'squidink', name: 'Squid Ink Burst', cost: 1, type: 'atk', rarity: 'uncommon', art: 'ink',
    desc: 'Apply <b>{weak}</b> Weak and <b>{poison}</b> Poison to ALL enemies.',
    fx: { weak: 2, poison: 3, all: 1 }, up: { weak: 3, poison: 4 } },
  { id: 'keelhaul', name: 'Keelhaul', cost: 2, type: 'atk', rarity: 'uncommon', art: 'keel',
    desc: 'Deal <b>{dmg}</b> damage. Gain <b>{block}</b> Block.', fx: { dmg: 11, block: 7 }, up: { dmg: 15, block: 10 } },
  { id: 'stormharpoon', name: 'Storm Harpoon', cost: 2, type: 'atk', rarity: 'uncommon', art: 'storm',
    desc: 'Deal <b>{dmg}</b> damage <b>{hits}</b> times.', fx: { dmg: 5, hits: 3 }, up: { dmg: 7 } },
  { id: 'drownbell', name: 'Drowning Bell', cost: 2, type: 'atk', rarity: 'rare', art: 'bell',
    desc: 'Deal <b>{dmg}</b> damage to ALL enemies. Apply <b>{vuln}</b> Vulnerable to ALL.',
    fx: { dmg: 13, vuln: 2, all: 1 }, up: { dmg: 17 } },
  { id: 'leviathan', name: "Leviathan's Tooth", cost: 3, type: 'atk', rarity: 'rare', art: 'tooth',
    desc: 'Deal <b>{dmg}</b> damage. Exhaust.', fx: { dmg: 32, exhaust: 1 }, up: { dmg: 42 } },
  { id: 'glassknife', name: 'Sea-Glass Knife', cost: 1, type: 'atk', rarity: 'uncommon', art: 'knife',
    desc: 'Deal <b>{dmg}</b> damage. If it kills, gain <b>{killEnergy}</b> Energy.',
    fx: { dmg: 9, killEnergy: 1 }, up: { dmg: 13 } },
  { id: 'netcast', name: 'Cast the Net', cost: 1, type: 'atk', rarity: 'common', art: 'net',
    desc: 'Deal <b>{dmg}</b> damage. Apply <b>{weak}</b> Weak.', fx: { dmg: 5, weak: 2 }, up: { dmg: 8, weak: 3 } },
  { id: 'coralspike', name: 'Coral Spike', cost: 1, type: 'atk', rarity: 'common', art: 'coral',
    desc: 'Deal <b>{dmg}</b> damage. Gain <b>{thorns}</b> Thorns.', fx: { dmg: 6, thorns: 2 }, up: { dmg: 9, thorns: 3 } },

  // ---- skills ----
  { id: 'lantern', name: 'Trim the Lantern', cost: 1, type: 'skl', rarity: 'common', art: 'lantern',
    desc: 'Draw <b>{draw}</b> cards.', fx: { draw: 2 }, up: { draw: 3 } },
  { id: 'secondwind', name: 'Second Wind', cost: 0, type: 'skl', rarity: 'uncommon', art: 'wind',
    desc: 'Gain <b>{energy}</b> Energy. Exhaust.', fx: { energy: 1, exhaust: 1 }, up: { energy: 2 } },
  { id: 'saltward', name: 'Salt Ward', cost: 1, type: 'skl', rarity: 'common', art: 'ward',
    desc: 'Gain <b>{block}</b> Block. Apply <b>{weak}</b> Weak to ALL enemies.',
    fx: { block: 6, weak: 1, all: 1 }, up: { block: 9 } },
  { id: 'deepbreath', name: 'Deep Breath', cost: 1, type: 'skl', rarity: 'uncommon', art: 'breath',
    desc: 'Heal <b>{heal}</b> HP. Exhaust.', fx: { heal: 6, exhaust: 1 }, up: { heal: 10 } },
  { id: 'chartcourse', name: 'Chart a Course', cost: 1, type: 'skl', rarity: 'uncommon', art: 'chart',
    desc: 'Draw <b>{draw}</b> cards. Gain <b>{block}</b> Block.', fx: { draw: 2, block: 4 }, up: { draw: 3, block: 6 } },
  { id: 'fogbank', name: 'Fog Bank', cost: 2, type: 'skl', rarity: 'uncommon', art: 'fog',
    desc: 'Gain <b>{block}</b> Block. Apply <b>{weak}</b> Weak to ALL enemies.',
    fx: { block: 12, weak: 2, all: 1 }, up: { block: 16, weak: 3 } },
  { id: 'bailout', name: 'Bail Out', cost: 0, type: 'skl', rarity: 'common', art: 'bucket',
    desc: 'Gain <b>{block}</b> Block. Draw <b>{draw}</b> card. Exhaust.',
    fx: { block: 4, draw: 1, exhaust: 1 }, up: { block: 7 } },
  { id: 'ironhull', name: 'Iron Hull Plates', cost: 2, type: 'skl', rarity: 'rare', art: 'plates',
    desc: 'Gain <b>{block}</b> Block. Block does not expire next turn.',
    fx: { block: 16, keepBlock: 1 }, up: { block: 22 } },
  { id: 'bloodink', name: 'Blood-Ink Pact', cost: 0, type: 'skl', rarity: 'rare', art: 'pact',
    desc: 'Lose <b>{selfDmg}</b> HP. Draw <b>{draw}</b> cards. Gain <b>{energy}</b> Energy. Exhaust.',
    fx: { selfDmg: 3, draw: 3, energy: 1, exhaust: 1 }, up: { draw: 4 } },
  { id: 'tidepool', name: 'Tidepool Mirror', cost: 1, type: 'skl', rarity: 'uncommon', art: 'mirror',
    desc: 'Gain <b>{block}</b> Block for each enemy.', fx: { blockPerEnemy: 5 }, up: { blockPerEnemy: 7 } },
  { id: 'kelpwalls', name: 'Kelp Walls', cost: 1, type: 'skl', rarity: 'common', art: 'kelp',
    desc: 'Gain <b>{block}</b> Block and <b>{thorns}</b> Thorns.', fx: { block: 6, thorns: 3 }, up: { block: 9, thorns: 4 } },
  { id: 'signalflare', name: 'Signal Flare', cost: 1, type: 'skl', rarity: 'uncommon', art: 'flare',
    desc: 'Apply <b>{vuln}</b> Vulnerable to ALL enemies. Draw <b>{draw}</b> card.',
    fx: { vuln: 2, all: 1, draw: 1 }, up: { vuln: 3 } },

  // ---- powers ----
  { id: 'inkwell', name: 'Endless Inkwell', cost: 1, type: 'pwr', rarity: 'uncommon', art: 'inkwell',
    desc: 'At the start of your turn, draw <b>{powerDraw}</b> extra card.', fx: { powerDraw: 1 }, up: { cost: 0 } },
  { id: 'tideheart', name: 'Tideheart', cost: 2, type: 'pwr', rarity: 'rare', art: 'heart',
    desc: 'Gain <b>{str}</b> Strength. At the start of your turn, gain <b>{powerBlock}</b> Block.',
    fx: { str: 2, powerBlock: 3 }, up: { str: 3, powerBlock: 5 } },
  { id: 'stormblood', name: 'Stormblood', cost: 1, type: 'pwr', rarity: 'uncommon', art: 'stormblood',
    desc: 'Gain <b>{str}</b> Strength.', fx: { str: 2 }, up: { str: 3 } },
  { id: 'venomtide', name: 'Venom Tide', cost: 1, type: 'pwr', rarity: 'uncommon', art: 'venom',
    desc: 'At the start of your turn, apply <b>{powerPoison}</b> Poison to ALL enemies.',
    fx: { powerPoison: 2 }, up: { powerPoison: 3 } },
  { id: 'lighthouse', name: 'Lighthouse Beam', cost: 2, type: 'pwr', rarity: 'rare', art: 'lighthouse',
    desc: 'At the start of your turn, deal <b>{powerDmg}</b> damage to ALL enemies.',
    fx: { powerDmg: 6 }, up: { powerDmg: 9 } },
  { id: 'barnaclearmor', name: 'Barnacle Armor', cost: 1, type: 'pwr', rarity: 'common', art: 'armor',
    desc: 'Gain <b>{thorns}</b> Thorns. Gain <b>{block}</b> Block.', fx: { thorns: 3, block: 4 }, up: { thorns: 5, block: 6 } },
  { id: 'moonledger', name: 'Moon Ledger', cost: 2, type: 'pwr', rarity: 'rare', art: 'moon',
    desc: 'Gain <b>{powerEnergy}</b> extra Energy each turn.', fx: { powerEnergy: 1 }, up: { cost: 1 } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const REWARD_POOL = CARDS.filter((c) => c.rarity !== 'starter');

export function startingDeck() {
  return ['harpoon', 'harpoon', 'harpoon', 'harpoon', 'brace', 'brace', 'brace', 'brace', 'tidecall', 'netcast']
    .map((id) => ({ id, up: false }));
}

export const RELICS = [
  { id: 'brasskey', icon: '🗝', name: 'Brass Tide-Key', desc: 'Start each combat with 6 Block.' },
  { id: 'seaglass', icon: '◆', name: 'Sea-Glass Heart', desc: 'Heal 4 HP after every combat.' },
  { id: 'inkstone', icon: '●', name: 'Inkstone', desc: 'Draw 1 extra card on turn 1.' },
  { id: 'goldcompass', icon: '✦', name: 'Gold Compass', desc: 'Gain 25% more gold.' },
  { id: 'stormlantern', icon: '☀', name: 'Storm Lantern', desc: 'Start each combat with 1 Strength.' },
  { id: 'pearl', icon: '○', name: 'Drowned Pearl', desc: 'Max HP +12. Heal 12 now.' },
  { id: 'kelpcloak', icon: '♣', name: 'Kelp Cloak', desc: 'Start each combat with 3 Thorns.' },
  { id: 'tidecoin', icon: '◉', name: 'Tide Coin', desc: 'Gain 1 Energy on turn 1.' },
  { id: 'venomvial', icon: '⚗', name: 'Venom Vial', desc: 'Enemies start combat with 3 Poison.' },
  { id: 'ironanchor', icon: '⚓', name: 'Iron Anchor', desc: 'Block carries over between turns.' },
  { id: 'moonchart', icon: '☾', name: 'Moon Chart', desc: 'Card rewards offer 4 cards.' },
  { id: 'ledgerpage', icon: '▤', name: 'Ledger Page', desc: 'Shop prices are 20% cheaper.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// Effective numbers for a card instance {id, up}
export function cardFx(inst) {
  const def = CARD_BY_ID[inst.id];
  const fx = { ...def.fx };
  if (inst.up) for (const [k, v] of Object.entries(def.up || {})) fx[k] = v;
  return fx;
}
export function cardCost(inst) {
  const def = CARD_BY_ID[inst.id];
  if (inst.up && def.up && def.up.cost !== undefined) return def.up.cost;
  return def.cost;
}
export function cardDescHtml(inst) {
  const def = CARD_BY_ID[inst.id];
  const fx = cardFx(inst);
  return def.desc.replace(/\{(\w+)\}/g, (_, k) => {
    const v = fx[k] ?? def.fx[k] ?? 0;
    const upgraded = inst.up && def.up && def.up[k] !== undefined;
    return upgraded ? `<span class="up">${v}</span>` : String(v);
  });
}
export function cardName(inst) {
  return CARD_BY_ID[inst.id].name + (inst.up ? '+' : '');
}
