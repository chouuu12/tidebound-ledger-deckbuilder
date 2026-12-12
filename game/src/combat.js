// Turn-based combat engine. Pure state transitions: the UI renders state
// and plays back the event list (damage numbers, slashes, sounds).

import { CARD_BY_ID, cardFx, cardCost } from './cards.js';
import { ENEMIES } from './enemies.js';

export function makeEnemy(id, rng, floor) {
  const def = ENEMIES[id];
  const scale = 1 + Math.max(0, floor - 4) * 0.045;
  const hp = Math.round((def.hp[0] + rng() * (def.hp[1] - def.hp[0])) * (def.boss ? 1 : scale));
  return {
    id, name: def.name, art: def.art, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, poison: 0,
    moves: def.moves, moveIdx: Math.floor(rng() * def.moves.length),
  };
}
export const enemyIntent = (e) => e.moves[e.moveIdx % e.moves.length];

export function startCombat(run, enemyIds, rng) {
  const deck = shuffle(run.deck.map((c) => ({ ...c })), rng);
  const combat = {
    enemies: enemyIds.map((id) => makeEnemy(id, rng, run.floor)),
    drawPile: deck, hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, turn: 0,
    block: 0, str: 0, weak: 0, vuln: 0, thorns: 0,
    powers: { draw: 0, block: 0, poison: 0, dmg: 0, energy: 0 },
    keepBlockOnce: false, over: false, won: false, log: '',
  };
  const has = (id) => run.relics.includes(id);
  if (has('brasskey')) combat.block += 6;
  if (has('stormlantern')) combat.str += 1;
  if (has('kelpcloak')) combat.thorns += 3;
  if (has('venomvial')) combat.enemies.forEach((e) => { e.poison += 3; });
  combat.firstTurnBonusDraw = has('inkstone') ? 1 : 0;
  combat.firstTurnBonusEnergy = has('tidecoin') ? 1 : 0;
  combat.keepBlockRelic = has('ironanchor');
  return combat;
}

export function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function drawCards(combat, n, rng, events) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) break;
    if (!combat.drawPile.length) {
      if (!combat.discard.length) break;
      combat.drawPile = shuffle(combat.discard, rng);
      combat.discard = [];
      events.push({ t: 'shuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
    events.push({ t: 'draw' });
  }
}

function damageEnemy(run, combat, enemy, raw, events, source) {
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  events.push({ t: 'enemyHit', enemy, dmg: dealt, blocked, source });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true; enemy.hp = 0;
    events.push({ t: 'enemyDeath', enemy });
    run.kills++;
  }
  return dealt;
}

function damagePlayer(run, combat, raw, events, attacker) {
  let dmg = raw;
  if (combat.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  events.push({ t: 'playerHit', dmg: dealt, blocked });
  if (attacker && combat.thorns > 0 && !attacker.dead) {
    damageEnemy(run, combat, attacker, combat.thorns, events, 'thorns');
  }
  if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; }
  return dealt;
}

export function needsTarget(inst) {
  const fx = cardFx(inst);
  return CARD_BY_ID[inst.id].type === 'atk' && !fx.all && (fx.dmg || fx.weak || fx.vuln || fx.poison);
}

// Play hand[index] at target enemy (or null). Returns event list.
export function playCard(run, combat, index, target, rng) {
  const events = [];
  const inst = combat.hand[index];
  if (!inst) return events;
  const cost = cardCost(inst);
  if (cost > combat.energy) return events;
  const def = CARD_BY_ID[inst.id];
  const fx = cardFx(inst);
  combat.energy -= cost;
  combat.hand.splice(index, 1);
  events.push({ t: 'play', card: inst, type: def.type });

  const targets = fx.all ? combat.enemies.filter((e) => !e.dead)
    : target && !target.dead ? [target]
    : combat.enemies.filter((e) => !e.dead).slice(0, 1);

  if (fx.selfDmg) { run.hp = Math.max(1, run.hp - fx.selfDmg); events.push({ t: 'playerHit', dmg: fx.selfDmg, blocked: 0 }); }
  if (fx.str) { combat.str += fx.str; events.push({ t: 'buff', what: `+${fx.str} Strength` }); }
  if (fx.thorns) { combat.thorns += fx.thorns; events.push({ t: 'buff', what: `+${fx.thorns} Thorns` }); }
  if (fx.powerDraw) combat.powers.draw += fx.powerDraw;
  if (fx.powerBlock) combat.powers.block += fx.powerBlock;
  if (fx.powerPoison) combat.powers.poison += fx.powerPoison;
  if (fx.powerDmg) combat.powers.dmg += fx.powerDmg;
  if (fx.powerEnergy) combat.powers.energy += fx.powerEnergy;
  if (def.type === 'pwr') events.push({ t: 'power', card: inst });

  const blockGain = (fx.block || 0) + (fx.blockPerEnemy ? fx.blockPerEnemy * combat.enemies.filter((e) => !e.dead).length : 0);
  if (blockGain) { combat.block += blockGain; events.push({ t: 'block', amount: blockGain }); }
  if (fx.keepBlock) combat.keepBlockOnce = true;
  if (fx.heal) {
    const healed = Math.min(run.maxHp - run.hp, fx.heal);
    run.hp += healed; events.push({ t: 'heal', amount: healed });
  }
  if (fx.energy) { combat.energy += fx.energy; events.push({ t: 'energy', amount: fx.energy }); }

  let killed = false;
  for (const enemy of targets) {
    if (fx.weak) { enemy.weak += fx.weak; events.push({ t: 'status', enemy, what: `Weak ${fx.weak}` }); }
    if (fx.vuln) { enemy.vuln += fx.vuln; events.push({ t: 'status', enemy, what: `Vulnerable ${fx.vuln}` }); }
    if (fx.poison) { enemy.poison += fx.poison; events.push({ t: 'status', enemy, what: `Poison ${fx.poison}` }); }
    if (fx.dmg) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && !enemy.dead; h++) {
        let raw = fx.dmg + combat.str;
        if (fx.blockDmg) raw += combat.block;
        if (combat.weak > 0) raw = Math.floor(raw * 0.75);
        damageEnemy(run, combat, enemy, Math.max(0, raw), events, 'card');
      }
      if (enemy.dead) killed = true;
    }
  }
  if (killed && fx.killEnergy) { combat.energy += fx.killEnergy; events.push({ t: 'energy', amount: fx.killEnergy }); }
  if (fx.draw) drawCards(combat, fx.draw, rng, events);

  if (def.type === 'pwr' || fx.exhaust) combat.exhaust.push(inst);
  else combat.discard.push(inst);

  if (combat.enemies.every((e) => e.dead)) { combat.over = true; combat.won = true; }
  return events;
}

// Start of player turn: poison ticks, powers fire, draw a fresh hand.
export function beginPlayerTurn(run, combat, rng) {
  const events = [];
  combat.turn++;
  if (!combat.keepBlockRelic && !combat.keepBlockOnce) combat.block = 0;
  combat.keepBlockOnce = false;
  combat.maxEnergy = 3 + combat.powers.energy;
  combat.energy = combat.maxEnergy + (combat.turn === 1 ? combat.firstTurnBonusEnergy : 0);
  if (combat.powers.block) { combat.block += combat.powers.block; events.push({ t: 'block', amount: combat.powers.block }); }
  for (const enemy of combat.enemies) {
    if (enemy.dead) continue;
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      events.push({ t: 'enemyHit', enemy, dmg: enemy.poison, blocked: 0, source: 'poison' });
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) { enemy.dead = true; enemy.hp = 0; run.kills++; events.push({ t: 'enemyDeath', enemy }); }
    }
    if (!enemy.dead && combat.powers.poison) enemy.poison += combat.powers.poison;
    if (!enemy.dead && combat.powers.dmg) damageEnemy(run, combat, enemy, combat.powers.dmg, events, 'power');
  }
  if (combat.enemies.every((e) => e.dead)) { combat.over = true; combat.won = true; return events; }
  drawCards(combat, 5 + combat.powers.draw + (combat.turn === 1 ? combat.firstTurnBonusDraw : 0), rng, events);
  events.push({ t: 'turn', turn: combat.turn });
  return events;
}

// End turn: discard hand, enemies act on their shown intents, statuses decay.
export function endPlayerTurn(run, combat, rng) {
  const events = [];
  combat.discard.push(...combat.hand);
  combat.hand = [];
  for (const enemy of combat.enemies) {
    if (enemy.dead || combat.over) continue;
    const move = enemyIntent(enemy);
    enemy.moveIdx++;
    events.push({ t: 'enemyAct', enemy, move });
    if (move.kind === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits && !combat.over && !enemy.dead; h++) {
        let raw = move.dmg + enemy.str;
        if (enemy.weak > 0) raw = Math.floor(raw * 0.75);
        damagePlayer(run, combat, Math.max(0, raw), events, enemy);
      }
      if (move.poison && !combat.over) {
        // venomous bite: the keeper takes poison as direct HP loss over time via weak+vuln proxy
        run.hp = Math.max(combat.over ? 0 : 1, run.hp - move.poison);
        events.push({ t: 'playerHit', dmg: move.poison, blocked: 0, source: 'poison' });
      }
    } else if (move.kind === 'defend') {
      enemy.block += move.block;
      events.push({ t: 'enemyBlock', enemy, amount: move.block });
    } else if (move.kind === 'buff') {
      if (move.str) enemy.str += move.str;
      if (move.block) enemy.block += move.block;
      events.push({ t: 'enemyBuff', enemy, move });
    } else if (move.kind === 'debuff') {
      if (move.weak) combat.weak += move.weak;
      if (move.vuln) combat.vuln += move.vuln;
      events.push({ t: 'playerDebuff', move });
    }
  }
  for (const enemy of combat.enemies) {
    enemy.weak = Math.max(0, enemy.weak - 1);
    enemy.vuln = Math.max(0, enemy.vuln - 1);
    if (!enemy.dead) enemy.block = enemy.block; // enemy block persists until broken
  }
  combat.weak = Math.max(0, combat.weak - 1);
  combat.vuln = Math.max(0, combat.vuln - 1);
  if (!combat.over) events.push(...beginPlayerTurn(run, combat, rng));
  return events;
}
