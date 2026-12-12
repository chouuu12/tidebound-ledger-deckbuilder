// The Tidebound Ledger — main game state, screens and input.
// You are the keeper of a drowned lighthouse. Every debt the sea is owed is
// written in your ledger; sail the chart, fight with cards, settle the account.

import { CARDS, CARD_BY_ID, REWARD_POOL, RELICS, RELIC_BY_ID, startingDeck,
         cardCost, cardDescHtml, cardName } from './cards.js';
import { encounterFor, intentLabel } from './enemies.js';
import { cardArt, creatureArt, titleArt } from './art.js';
import { sfx, startMusic, stopMusic } from './audio.js';
import { generateMap, mapSvg, nodeAt, availableNodes, NODE_INFO, FLOORS } from './map.js';
import { startCombat, beginPlayerTurn, playCard, endPlayerTurn, needsTarget,
         enemyIntent, shuffle } from './combat.js';

const app = document.getElementById('app');
const fxLayer = document.getElementById('fx');
const overlay = document.getElementById('overlay');
const params = new URLSearchParams(location.search);

// ---------- seeded rng ----------
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = mulberry32(20261212);
const ri = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = (arr) => arr[Math.floor(rng() * arr.length)];

// ---------- run state ----------
let run = null;       // persistent run: hp, gold, deck, relics, map, pos
let screen = 'title'; // title | map | combat | reward | shop | rest | event | treasure | end
let combat = null;
let selectedCard = -1;
let reward = null;    // {gold, cards:[inst], relic}
let shop = null;      // {cards:[{inst,price,sold}], relics:[...], removePrice, removed}
let eventState = null;
let busy = false;

function newRun(seed) {
  rng = mulberry32(seed);
  run = {
    seed, hp: 72, maxHp: 72, gold: 99, floor: 0, pos: null,
    deck: startingDeck(), relics: [], map: generateMap(rng),
    kills: 0, cardsPlayed: 0, startedAt: Date.now(),
  };
  combat = null; selectedCard = -1;
}

function hasRelic(id) { return run.relics.includes(id); }
function gainGold(n) {
  const total = Math.round(n * (hasRelic('goldcompass') ? 1.25 : 1));
  run.gold += total; return total;
}
function gainRelic(id) {
  if (hasRelic(id)) { gainGold(40); return; }
  run.relics.push(id);
  if (id === 'pearl') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}
function randomRelic() {
  const left = RELICS.filter((r) => !hasRelic(r.id));
  return left.length ? pick(left).id : null;
}
function randomCardInst(rareBoost = 0) {
  const roll = rng() + rareBoost;
  const rarity = roll > 0.93 ? 'rare' : roll > 0.62 ? 'uncommon' : 'common';
  const pool = REWARD_POOL.filter((c) => c.rarity === rarity);
  return { id: pick(pool.length ? pool : REWARD_POOL).id, up: false };
}

// ---------- shared rendering ----------
function hudHtml() {
  if (!run) return '';
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<div class="relic" title="${r.name}: ${r.desc}">${r.icon}</div>`;
  }).join('');
  return `<div id="hud">
    <span class="brand">⚓ The Tidebound Ledger</span>
    <div class="hpbar"><i style="width:${hpPct}%"></i><span>♥ ${run.hp} / ${run.maxHp}</span></div>
    <span class="stat">🪙 <b>${run.gold}</b></span>
    <span class="stat">Floor <b>${Math.max(1, run.floor)} / ${FLOORS}</b></span>
    <span class="stat">🂠 Deck <b>${run.deck.length}</b></span>
    <div id="relics">${relics}</div>
    <div class="spacer"></div>
    <button data-act="deck">Deck (D)</button>
    <button data-act="mapview">Chart (M)</button>
    <button data-act="help">Help (H)</button>
  </div>`;
}

function cardHtml(inst, opts = {}) {
  const def = CARD_BY_ID[inst.id];
  const cost = cardCost(inst);
  const typeLabel = { atk: 'Attack', skl: 'Skill', pwr: 'Power' }[def.type];
  const cls = ['card', def.type, opts.big ? 'big' : '', opts.small ? 'small' : '',
    opts.unplayable ? 'unplayable' : '', opts.selected ? 'selected' : '', opts.sold ? 'sold' : ''].join(' ');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const data = opts.data ? ` ${opts.data}` : '';
  const price = opts.price !== undefined ? `<div class="price">🪙 ${opts.price}</div>` : '';
  return `<div class="${cls}"${style}${data} title="${def.name} (${def.rarity})">
    <div class="cost">${cost}</div>
    <div class="cname">${cardName(inst)}</div>
    <div class="cart">${cardArt(def.art)}</div>
    <div class="ctype">${typeLabel}</div>
    <div class="ctext">${cardDescHtml(inst)}</div>${price}</div>`;
}

function statusChips(e) {
  const chips = [];
  if (e.str) chips.push(`<span class="chip str">💪 Str ${e.str}</span>`);
  if (e.weak) chips.push(`<span class="chip weak">Weak ${e.weak}</span>`);
  if (e.vuln) chips.push(`<span class="chip vuln">Vuln ${e.vuln}</span>`);
  if (e.poison) chips.push(`<span class="chip poison">☠ Poison ${e.poison}</span>`);
  if (e.thorns) chips.push(`<span class="chip thorns">Thorns ${e.thorns}</span>`);
  return `<div class="statusrow">${chips.join('')}</div>`;
}

function render() {
  overlay.className = ''; overlay.innerHTML = '';
  if (screen === 'title') return renderTitle();
  if (screen === 'map') return renderMap();
  if (screen === 'combat') return renderCombat();
  if (screen === 'reward') return renderReward();
  if (screen === 'shop') return renderShop();
  if (screen === 'rest') return renderRest();
  if (screen === 'event') return renderEvent();
  if (screen === 'treasure') return renderTreasure();
  if (screen === 'end') return renderEnd();
}

// ---------- title ----------
function renderTitle() {
  const showcase = [{ id: 'drownbell', up: true }, { id: 'tideheart', up: false }, { id: 'leviathan', up: false }];
  app.innerHTML = `<div class="title-wrap">
    <h1>The Tidebound Ledger</h1>
    <h2>Every debt the sea is owed, written in ink. Sail the chart. Settle the account.</h2>
    <div class="title-art">${titleArt()}</div>
    <div class="title-cards">${showcase.map((c, i) =>
      cardHtml(c, { small: true, style: `--r:${(i - 1) * 5}deg` })).join('')}</div>
    <div class="title-row">
      <button class="btn" data-act="start">⚓ Set Sail — New Run</button>
      <button class="btn ghost" data-act="help">How to Play</button>
    </div>
    <div class="seed-note">A 15-floor roguelike deckbuilder · 36 cards · 12 relics · one very patient Leviathan · seed ${params.get('seed') || 'daily tide'}</div>
  </div>`;
}

// ---------- map ----------
function renderMap() {
  app.innerHTML = `${hudHtml()}
    <div class="panel-title"><h2>Chart of the Drowned Coast</h2>
    <p>${run.pos ? 'Choose your next room — the red dashed circle is you.' : 'Choose where to make landfall.'}
       Every path ends at the Leviathan.</p></div>
    <div id="map-wrap">${mapSvg(run.map, run.pos)}</div>
    <div class="map-legend"><b>⚔</b> Battle &nbsp; <b>☠</b> Elite (relic) &nbsp; <b>🔥</b> Rest &nbsp;
      <b>⚖</b> Shop &nbsp; <b>✦</b> Treasure &nbsp; <b>?</b> Mystery &nbsp; <b>♛</b> Boss</div>`;
  app.querySelectorAll('.map-node.avail').forEach((el) => {
    el.addEventListener('click', () => {
      sfx.click();
      enterNode(Number(el.dataset.floor), Number(el.dataset.lane));
    });
  });
}

function enterNode(floor, lane) {
  const node = nodeAt(run.map, floor, lane);
  if (!node) return;
  node.done = true;
  run.pos = { floor, lane };
  run.floor = floor;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startFight(node.kind);
  } else if (node.kind === 'shop') { openShop(); screen = 'shop'; render(); }
  else if (node.kind === 'rest') { screen = 'rest'; render(); }
  else if (node.kind === 'treasure') { openTreasure(); screen = 'treasure'; render(); }
  else { openEvent(); screen = 'event'; render(); }
}

function backToMap() {
  if (run.floor >= FLOORS) return endRun(true);
  screen = 'map'; render();
}

// ---------- combat ----------
function startFight(kind) {
  const ids = encounterFor(run.floor, rng, kind);
  combat = startCombat(run, ids, rng);
  combat.kind = kind;
  selectedCard = -1;
  screen = 'combat';
  startMusic();
  const events = beginPlayerTurn(run, combat, rng);
  combat.log = kind === 'boss' ? 'The water stands up. The Leviathan has come to collect.'
    : kind === 'elite' ? 'Something old and owed blocks the channel!'
    : 'The tide brings trouble.';
  render();
  playEvents(events);
  banner(kind === 'boss' ? '♛ The Leviathan' : 'Your Turn');
}

function enemyX(i, n) {
  if (n === 1) return 900;
  if (n === 2) return [770, 1040][i];
  return [660, 900, 1130][i];
}

function renderCombat() {
  const c = combat;
  const n = c.enemies.length;
  const enemies = c.enemies.map((e, i) => {
    const size = e.boss ? 348 : e.elite ? 262 : 206;
    const intent = intentLabel(enemyIntent(e), e.str);
    const targetable = selectedCard >= 0 && !e.dead;
    return `<div class="fighter ${e.dead ? 'dead' : ''} ${targetable ? 'targetable' : ''}"
        data-enemy="${i}" style="left:${enemyX(i, n) - size / 2}px;width:${size}px">
      ${e.dead ? '' : `<div class="intent ${intent.cls}">${intent.icon} ${intent.text} <small>${intent.sub}</small></div>`}
      <div class="body">${creatureArt(e.art, size)}</div>
      ${e.block > 0 && !e.dead ? `<div class="blockbadge">🛡${e.block}</div>` : ''}
      <div class="fname">${e.elite ? '☠ ' : ''}${e.name}</div>
      <div class="fhp"><i style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></i>
        <span>♥ ${e.hp} / ${e.maxHp}</span></div>
      ${statusChips(e)}
    </div>`;
  }).join('');

  const mid = (c.hand.length - 1) / 2;
  const hand = c.hand.map((inst, i) => {
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 9;
    return cardHtml(inst, {
      data: `data-hand="${i}"`,
      unplayable: cardCost(inst) > c.energy || busy,
      selected: i === selectedCard,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);z-index:${10 + i}`,
    });
  }).join('');

  app.innerHTML = `${hudHtml()}
    <div id="combat-log">${c.log || ''}</div>
    <div id="turn-banner"></div>
    <div id="arena"><div class="floor-line"></div>
      <div class="fighter" id="hero" style="left:56px;width:252px">
        <div class="body">${creatureArt('hero', 206)}</div>
        ${c.block > 0 ? `<div class="blockbadge">🛡${c.block}</div>` : ''}
        <div class="fname">The Keeper</div>
        <div class="fhp"><i style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></i>
          <span>♥ ${run.hp} / ${run.maxHp}</span></div>
        ${statusChips(c)}
      </div>
      ${enemies}
    </div>
    <div id="hand-zone">
      <div id="energy"><div class="orb">${c.energy}/${c.maxEnergy}</div><div class="elabel">Energy</div></div>
      <div class="pile" id="draw-pile" data-act="drawpile"><div><div class="n">${c.drawPile.length}</div><div class="t">Draw</div></div></div>
      <div id="hand">${hand}</div>
      <div class="pile" id="discard-pile" data-act="discardpile"><div><div class="n">${c.discard.length}</div><div class="t">Discard</div></div></div>
      <div class="pile" id="exhaust-pile" data-act="exhaustpile"><div><div class="n">${c.exhaust.length}</div><div class="t">Exhaust</div></div></div>
      <button class="btn" id="end-turn" data-act="endturn" ${busy ? 'disabled' : ''}>End Turn<small>press E · enemies act on their intents</small></button>
    </div>`;

  app.querySelectorAll('[data-hand]').forEach((el) => {
    el.addEventListener('click', () => clickCard(Number(el.dataset.hand)));
  });
  app.querySelectorAll('[data-enemy]').forEach((el) => {
    el.addEventListener('click', () => {
      if (selectedCard >= 0) commitCard(selectedCard, combat.enemies[Number(el.dataset.enemy)]);
    });
  });
}

function banner(text) {
  const el = document.getElementById('turn-banner');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 950);
}

function floatNum(x, y, text, cls = '') {
  const el = document.createElement('div');
  el.className = `dmgnum ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  fxLayer.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
function slashAt(x, y) {
  const el = document.createElement('div');
  el.className = 'slash';
  el.style.left = `${x - 60}px`; el.style.top = `${y - 60}px`;
  fxLayer.appendChild(el);
  setTimeout(() => el.remove(), 380);
}
function fighterCenter(el) {
  const stage = document.getElementById('stage').getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return { x: r.left - stage.left + r.width / 2, y: r.top - stage.top + r.height * 0.32 };
}

function playEvents(events) {
  let delay = 0;
  for (const ev of events) {
    const at = delay;
    setTimeout(() => {
      const heroEl = document.getElementById('hero');
      if (ev.t === 'enemyHit') {
        const idx = combat ? combat.enemies.indexOf(ev.enemy) : -1;
        const el = app.querySelector(`[data-enemy="${idx}"]`);
        if (el) {
          const p = fighterCenter(el);
          if (ev.dmg > 0) floatNum(p.x - 20, p.y - 30, `-${ev.dmg}`, ev.source === 'poison' ? 'poison' : '');
          if (ev.blocked > 0) floatNum(p.x - 14, p.y + 16, `🛡${ev.blocked}`, 'block');
          if (ev.source === 'card') { slashAt(p.x, p.y); ev.dmg >= 14 ? sfx.bigHit() : sfx.hit(); }
          if (ev.source === 'poison') sfx.poison();
          el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
        }
      } else if (ev.t === 'playerHit' && heroEl) {
        const p = fighterCenter(heroEl);
        if (ev.dmg > 0) { floatNum(p.x - 20, p.y - 30, `-${ev.dmg}`); sfx.hurt(); }
        if (ev.blocked > 0) { floatNum(p.x - 14, p.y + 16, `🛡${ev.blocked}`, 'block'); sfx.block(); }
        heroEl.classList.remove('hit'); void heroEl.offsetWidth; heroEl.classList.add('hit');
      } else if (ev.t === 'heal' && heroEl) {
        const p = fighterCenter(heroEl);
        floatNum(p.x - 20, p.y - 30, `+${ev.amount}`, 'heal'); sfx.heal();
      } else if (ev.t === 'block' && heroEl) {
        const p = fighterCenter(heroEl);
        floatNum(p.x - 24, p.y - 44, `🛡+${ev.amount}`, 'block'); sfx.block();
      } else if (ev.t === 'draw') sfx.draw();
      else if (ev.t === 'play') sfx.play();
      else if (ev.t === 'power') sfx.power();
      else if (ev.t === 'enemyDeath') sfx.death();
      else if (ev.t === 'turn') { banner('Your Turn'); sfx.turn(); }
    }, at);
    if (['enemyHit', 'playerHit', 'enemyAct'].includes(ev.t)) delay += 300;
  }
  return delay;
}

function clickCard(index) {
  if (busy || !combat || combat.over) return;
  const inst = combat.hand[index];
  if (!inst || cardCost(inst) > combat.energy) { sfx.click(); return; }
  if (needsTarget(inst) && combat.enemies.filter((e) => !e.dead).length > 1) {
    selectedCard = selectedCard === index ? -1 : index;
    combat.log = selectedCard >= 0 ? `Choose a target for ${cardName(inst)}.` : '';
    sfx.click(); render();
    return;
  }
  commitCard(index, combat.enemies.find((e) => !e.dead));
}

function commitCard(index, target) {
  if (busy) return;
  busy = true; selectedCard = -1;
  run.cardsPlayed++;
  const events = playCard(run, combat, index, target, rng);
  combat.log = '';
  render();
  const wait = playEvents(events);
  setTimeout(() => {
    busy = false;
    if (combat.over) return finishCombat();
    render();
  }, Math.min(wait + 260, 900));
}

function endTurn() {
  if (busy || !combat || combat.over) return;
  busy = true; selectedCard = -1;
  combat.log = 'The tide answers…';
  render(); banner('Enemy Turn');
  const events = endPlayerTurn(run, combat, rng);
  setTimeout(() => {
    render();
    const wait = playEvents(events);
    setTimeout(() => {
      busy = false;
      if (combat.over) return finishCombat();
      combat.log = '';
      render();
    }, Math.min(wait + 320, 2200));
  }, 420);
}

function finishCombat() {
  stopMusic();
  if (!combat.won) return endRun(false);
  sfx.victory();
  if (hasRelic('seaglass')) run.hp = Math.min(run.maxHp, run.hp + 4);
  const kind = combat.kind;
  if (kind === 'boss') return endRun(true);
  const gold = gainGold(kind === 'elite' ? ri(38, 55) : ri(14, 26) + run.floor);
  const count = hasRelic('moonchart') ? 4 : 3;
  reward = {
    gold,
    cards: Array.from({ length: count }, () => randomCardInst(kind === 'elite' ? 0.12 : 0)),
    relic: kind === 'elite' ? randomRelic() : null,
    kind,
  };
  screen = 'reward';
  render();
}

function renderReward() {
  const relicHtml = reward.relic ? `<p>☠ Elite slain! Relic claimed: <b>${RELIC_BY_ID[reward.relic].icon}
    ${RELIC_BY_ID[reward.relic].name}</b> — ${RELIC_BY_ID[reward.relic].desc}</p>` : '';
  app.innerHTML = `${hudHtml()}
    <div class="center-panel">
      <h2>${reward.kind === 'elite' ? '☠ Elite Settled' : '⚔ Debt Collected'}</h2>
      <p>The sea pays 🪙 <b>${reward.gold} gold</b>. Add one card to your ledger-deck, or sail on lean.</p>
      ${relicHtml}
      <div class="choice-row">${reward.cards.map((c, i) =>
        cardHtml(c, { big: true, data: `data-reward="${i}"` })).join('')}</div>
      <div style="margin-top:34px"><button class="btn ghost" data-act="skipreward">Skip — keep the deck lean</button></div>
    </div>`;
  if (reward.relic && !reward.relicTaken) { gainRelic(reward.relic); reward.relicTaken = true; }
  app.querySelectorAll('[data-reward]').forEach((el) => {
    el.addEventListener('click', () => {
      run.deck.push(reward.cards[Number(el.dataset.reward)]);
      sfx.coin(); backToMap();
    });
  });
}

// ---------- shop / rest / treasure / event ----------
function priceFor(inst) {
  const base = { common: 46, uncommon: 72, rare: 128 }[CARD_BY_ID[inst.id].rarity] || 50;
  return Math.round((base + ri(-6, 10)) * (hasRelic('ledgerpage') ? 0.8 : 1));
}
function openShop() {
  shop = {
    cards: Array.from({ length: 5 }, () => { const inst = randomCardInst(0.06); return { inst, price: priceFor(inst), sold: false }; }),
    relics: [randomRelic(), randomRelic()].filter(Boolean)
      .filter((v, i, a) => a.indexOf(v) === i)
      .map((id) => ({ id, price: Math.round(ri(135, 175) * (hasRelic('ledgerpage') ? 0.8 : 1)), sold: false })),
    removePrice: Math.round(75 * (hasRelic('ledgerpage') ? 0.8 : 1)),
    removed: false,
  };
}
function renderShop() {
  app.innerHTML = `${hudHtml()}
    <div class="center-panel" style="top:78px">
      <h2>⚖ The Drowned Market</h2>
      <p>“Everything washes up here eventually, keeper. Even you.” &nbsp;·&nbsp; You hold 🪙 <b>${run.gold}</b></p>
      <div class="shop-grid">${shop.cards.map((s, i) =>
        cardHtml(s.inst, { small: true, price: s.sold ? 'SOLD' : s.price, sold: s.sold, data: `data-shopcard="${i}"` })).join('')}</div>
      <div class="shop-row2">
        ${shop.relics.map((s, i) => { const r = RELIC_BY_ID[s.id]; return `
          <div class="shop-item ${s.sold ? 'sold' : ''}" data-shoprelic="${i}">
            <h3>${r.icon} ${r.name}</h3><p>${r.desc}</p>
            <span class="price-tag">${s.sold ? 'SOLD' : `🪙 ${s.price}`}</span></div>`; }).join('')}
        <div class="shop-item ${shop.removed ? 'sold' : ''}" data-act="shopremove">
          <h3>✂ Burn a Page</h3><p>Remove one card from your deck forever. A lean deck is a sharp deck.</p>
          <span class="price-tag">${shop.removed ? 'DONE' : `🪙 ${shop.removePrice}`}</span></div>
      </div>
      <div style="margin-top:26px"><button class="btn" data-act="leaveshop">Leave the Market →</button></div>
    </div>`;
  app.querySelectorAll('[data-shopcard]').forEach((el) => el.addEventListener('click', () => {
    const s = shop.cards[Number(el.dataset.shopcard)];
    if (s.sold || run.gold < s.price) return;
    run.gold -= s.price; s.sold = true; run.deck.push(s.inst); sfx.coin(); render();
  }));
  app.querySelectorAll('[data-shoprelic]').forEach((el) => el.addEventListener('click', () => {
    const s = shop.relics[Number(el.dataset.shoprelic)];
    if (s.sold || run.gold < s.price) return;
    run.gold -= s.price; s.sold = true; gainRelic(s.id); sfx.power(); render();
  }));
}

function renderRest() {
  const heal = Math.round(run.maxHp * 0.3);
  app.innerHTML = `${hudHtml()}
    <div class="center-panel">
      <h2>🔥 A Dry Rock, A Small Fire</h2>
      <p>The ledger dries. The lantern steadies. Choose one.</p>
      <div class="choice-row">
        <div class="big-choice" data-act="restheal"><div class="icon">🛌</div><h3>Rest</h3>
          <p>Heal <b>${heal} HP</b> (30% of max).<br>Currently ${run.hp} / ${run.maxHp}.</p></div>
        <div class="big-choice" data-act="restupgrade"><div class="icon">🔨</div><h3>Forge Ink</h3>
          <p>Upgrade one card in your deck.<br>Upgraded numbers glow green.</p></div>
      </div>
    </div>`;
}

function openTreasure() {
  reward = { gold: gainGold(ri(30, 60)), relic: randomRelic(), cards: [] };
  if (reward.relic) gainRelic(reward.relic);
}
function renderTreasure() {
  const r = reward.relic ? RELIC_BY_ID[reward.relic] : null;
  app.innerHTML = `${hudHtml()}
    <div class="center-panel">
      <h2>✦ Washed-Up Treasure</h2>
      <p>A brass-bound chest, still arguing with the tide.</p>
      <div class="choice-row"><div class="big-choice" style="cursor:default">
        <div class="icon">🧰</div><h3>🪙 +${reward.gold} gold</h3>
        <p>${r ? `And a relic: <b>${r.icon} ${r.name}</b><br>${r.desc}` : 'The sea had nothing else to spare.'}</p>
      </div></div>
      <div style="margin-top:30px"><button class="btn" data-act="backmap">Sail On →</button></div>
    </div>`;
}

const EVENTS = [
  { title: 'The Whispering Conch', text: 'A conch the size of a kettle repeats your name in your own voice, slightly ahead of you.',
    choices: [
      { label: 'Listen closely', sub: 'Gain a rare card. Lose 6 HP.', apply: () => { run.hp = Math.max(1, run.hp - 6); run.deck.push(randomCardInst(0.4)); return 'It knew a page you had not written yet. You write it now, in a shaking hand.'; } },
      { label: 'Throw it back', sub: 'Heal 8 HP.', apply: () => { run.hp = Math.min(run.maxHp, run.hp + 8); return 'Silence, then gulls. Your shoulders drop an inch.'; } },
    ] },
  { title: 'A Ledger, Floating', text: 'Another keeper’s ledger bobs past, its last page unfinished, its ink still wet.',
    choices: [
      { label: 'Finish their page', sub: 'Upgrade a random card.', apply: () => { const c = pick(run.deck.filter((x) => !x.up)) || run.deck[0]; if (c) c.up = true; return 'The handwriting steadies yours. One of your cards burns brighter.'; } },
      { label: 'Salvage the brass', sub: 'Gain 55 gold.', apply: () => { gainGold(55); return 'Brass is brass. The sea does not judge. Much.'; } },
    ] },
  { title: 'The Patient Eel', text: 'An eel coils around a drowned shrine, watching you the way creditors watch doors.',
    choices: [
      { label: 'Pay the toll', sub: 'Lose 40 gold. Gain a relic.', apply: () => { if (run.gold < 40) return 'You cannot pay. The eel sighs bubbles and lets you pass anyway.'; run.gold -= 40; const r = randomRelic(); if (r) gainRelic(r); return 'It uncoils from something old and valuable.'; } },
      { label: 'Squeeze past', sub: 'Lose 8 HP.', apply: () => { run.hp = Math.max(1, run.hp - 8); return 'Teeth, briefly. Then open water.'; } },
    ] },
  { title: 'Bottled Storm', text: 'A bottle rolls on the deck of a wreck. Inside, a storm no bigger than a plum, still furious.',
    choices: [
      { label: 'Cork it into your deck', sub: 'Gain Stormblood+ (Power).', apply: () => { run.deck.push({ id: 'stormblood', up: true }); return 'It hums against your ribs like a second heartbeat.'; } },
      { label: 'Set it free', sub: 'Heal 12 HP.', apply: () => { run.hp = Math.min(run.maxHp, run.hp + 12); return 'The plum-storm spends itself on the horizon. Beautiful. Restful.'; } },
    ] },
];
function openEvent() { eventState = { def: pick(EVENTS), result: null }; }
function renderEvent() {
  const ev = eventState;
  app.innerHTML = `${hudHtml()}
    <div class="center-panel">
      <h2>? ${ev.def.title}</h2>
      <p style="max-width:720px;margin-left:auto;margin-right:auto">${ev.result || ev.def.text}</p>
      ${ev.result
        ? `<button class="btn" data-act="backmap">Sail On →</button>`
        : `<div class="choice-row">${ev.def.choices.map((c, i) => `
            <div class="big-choice" data-event="${i}"><h3>${c.label}</h3><p>${c.sub}</p></div>`).join('')}</div>`}
    </div>`;
  app.querySelectorAll('[data-event]').forEach((el) => el.addEventListener('click', () => {
    eventState.result = ev.def.choices[Number(el.dataset.event)].apply();
    sfx.power(); render();
  }));
}

// ---------- end ----------
function endRun(won) {
  stopMusic();
  screen = 'end';
  run.won = won;
  if (won) sfx.victory(); else sfx.death();
  render();
}
function renderEnd() {
  const mins = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  app.innerHTML = `<div class="end-wrap">
    <h1>${run.won ? '♛ The Account Is Settled' : '🌊 The Sea Collects'}</h1>
    <p>${run.won
      ? 'The Leviathan reads the final page, nods once — a mountain nodding — and sinks beneath a suddenly gentle tide. The lighthouse burns gold tonight.'
      : `On floor ${run.floor}, the ink runs out. Somewhere below, a patient shape turns a page and waits for the next keeper.`}</p>
    <div class="end-stats">
      <div><b>${run.floor}/${FLOORS}</b><span>Floor</span></div>
      <div><b>${run.kills}</b><span>Creatures settled</span></div>
      <div><b>${run.deck.length}</b><span>Cards in deck</span></div>
      <div><b>${run.relics.length}</b><span>Relics</span></div>
      <div><b>${run.gold}</b><span>Gold</span></div>
      <div><b>${mins}m</b><span>At sea</span></div>
    </div>
    <button class="btn" data-act="start" style="font-size:20px;padding:13px 36px">⚓ New Run — Another Tide</button>
    <div class="seed-note">Seed ${run.seed} · every run charts a different coast</div>
  </div>`;
}

// ---------- overlays: deck / chart / help / pick-a-card ----------
function showOverlay(html) {
  overlay.className = 'on';
  overlay.innerHTML = html;
}
function closeOverlay() { overlay.className = ''; overlay.innerHTML = ''; }

function showCardList(title, sub, cards) {
  const sorted = [...cards].sort((a, b) => CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
  showOverlay(`<div class="sheet"><h2>${title}</h2><div class="sub">${sub}</div>
    <div class="grid">${sorted.map((c) => cardHtml(c, { small: true })).join('') || '<p>Empty.</p>'}</div>
    <div class="foot"><button class="btn" data-act="closeoverlay">Close (Esc)</button></div></div>`);
}
function showPickCard(title, sub, filter, onPick) {
  const choices = run.deck.map((inst, i) => ({ inst, i })).filter(({ inst }) => filter(inst));
  showOverlay(`<div class="sheet"><h2>${title}</h2><div class="sub">${sub}</div>
    <div class="grid">${choices.map(({ inst, i }) => cardHtml(inst, { small: true, data: `data-pick="${i}"` })).join('')}</div>
    <div class="foot"><button class="btn ghost" data-act="closeoverlay">Cancel</button></div></div>`);
  overlay.querySelectorAll('[data-pick]').forEach((el) => el.addEventListener('click', () => {
    onPick(Number(el.dataset.pick));
    closeOverlay();
  }));
}
function showHelp() {
  showOverlay(`<div class="sheet"><h2>How to Keep the Ledger</h2>
    <div class="sub">Sail 15 floors of branching rooms. Draft cards, claim relics, settle the Leviathan.</div>
    <div class="help-cols">
      <div><b>Combat</b><br>
        · You draw 5 cards, gain <b>3 Energy</b> each turn.<br>
        · Click a card to play it; targeted cards then<br>&nbsp;&nbsp;ask you to click an enemy.<br>
        · The badge over an enemy is its <b>intent</b> —<br>&nbsp;&nbsp;exactly what it will do. Plan around it.<br>
        · <b>Block</b> absorbs damage, then fades.<br>
        · <b>Weak</b> −25% damage dealt · <b>Vulnerable</b><br>&nbsp;&nbsp;+50% damage taken · <b>Poison</b> ticks down.</div>
      <div><b>The Run</b><br>
        · ⚔ battles draft 1 of 3 cards · ☠ elites drop relics<br>
        · 🔥 rest: heal or upgrade · ⚖ shop: buy &amp; burn<br>
        · ✦ treasure · ? mystery · ♛ the Leviathan waits<br>
        · Death is permanent. The chart is new each run.<br><br>
        <b>Keys</b> — 1–9 play card · E end turn · D deck<br>
        M chart · H help · Esc close</div>
    </div>
    <div class="foot"><button class="btn" data-act="closeoverlay">Back to the Sea</button></div></div>`);
}
function showChart() {
  if (!run) return;
  showOverlay(`<div class="sheet" style="width:1180px"><h2>Chart of the Drowned Coast</h2>
    <div class="sub">Floor ${Math.max(1, run.floor)} of ${FLOORS} — every path ends at the Leviathan.</div>
    <div style="background:linear-gradient(165deg,#fdf3d8,#e6cf9c);border:3px solid #7a5a1e;border-radius:14px">
      ${mapSvg(run.map, run.pos)}</div>
    <div class="foot"><button class="btn" data-act="closeoverlay">Close (Esc)</button></div></div>`);
}

// ---------- global actions & keys ----------
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  if (act === 'start') {
    const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
    newRun(seed); screen = 'map'; sfx.power(); render();
  } else if (act === 'help') { sfx.click(); showHelp(); }
  else if (act === 'closeoverlay') { sfx.click(); closeOverlay(); }
  else if (act === 'deck' && run) { sfx.click(); showCardList('Your Ledger-Deck', `${run.deck.length} cards · ${run.deck.filter((c) => c.up).length} upgraded`, run.deck); }
  else if (act === 'mapview') { sfx.click(); showChart(); }
  else if (act === 'drawpile' && combat) showCardList('Draw Pile', `${combat.drawPile.length} cards, in no particular order`, shuffle([...combat.drawPile], mulberry32(7)));
  else if (act === 'discardpile' && combat) showCardList('Discard Pile', `${combat.discard.length} cards`, combat.discard);
  else if (act === 'exhaustpile' && combat) showCardList('Exhausted', 'Gone for this combat', combat.exhaust);
  else if (act === 'endturn') endTurn();
  else if (act === 'skipreward' || act === 'backmap' || act === 'leaveshop') { sfx.click(); backToMap(); }
  else if (act === 'restheal') {
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
    sfx.heal(); backToMap();
  } else if (act === 'restupgrade') {
    showPickCard('Forge Ink', 'Choose a card to upgrade', (c) => !c.up, (i) => {
      run.deck[i].up = true; sfx.power(); backToMap();
    });
  } else if (act === 'shopremove') {
    if (shop.removed || run.gold < shop.removePrice) return;
    showPickCard('Burn a Page', 'Choose a card to remove forever', () => true, (i) => {
      run.deck.splice(i, 1); run.gold -= shop.removePrice; shop.removed = true;
      sfx.death(); render();
    });
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeOverlay(); selectedCard = -1; if (screen === 'combat') render(); return; }
  if (overlay.className === 'on') return;
  const k = e.key.toLowerCase();
  if (k === 'h') showHelp();
  else if (k === 'd' && run) showCardList('Your Ledger-Deck', `${run.deck.length} cards`, run.deck);
  else if (k === 'm' && run) showChart();
  else if (screen === 'combat') {
    if (k === 'e') endTurn();
    else if (/^[1-9]$/.test(k)) clickCard(Number(k) - 1);
  }
});

// ---------- deterministic demo states for screenshots (?shot=...) ----------
function demoRun() {
  newRun(20261212);
  run.hp = 54; run.maxHp = 72; run.gold = 143; run.floor = 6;
  run.pos = { floor: 5, lane: 1 };
  run.relics = ['brasskey', 'stormlantern', 'seaglass', 'inkstone'];
  run.deck = [...startingDeck(),
    { id: 'gaff', up: true }, { id: 'undertow', up: false }, { id: 'squidink', up: false },
    { id: 'chartcourse', up: false }, { id: 'stormblood', up: false }, { id: 'keelhaul', up: true },
    { id: 'lantern', up: false }, { id: 'coralspike', up: false }];
  // mark a believable sailed path on the chart
  let lane = 1;
  for (let f = 1; f <= 5; f++) {
    const node = nodeAt(run.map, f, lane) || run.map[f - 1][0];
    node.done = true; lane = node.next[0] ?? lane;
    if (f === 5) run.pos = { floor: 5, lane: node.lane };
  }
}
function demoShot(kind) {
  demoRun();
  if (kind === 'map') { screen = 'map'; render(); return; }
  if (kind === 'reward') {
    reward = { gold: 24, kind: 'battle', relic: null,
      cards: [{ id: 'drownbell', up: false }, { id: 'tideheart', up: false }, { id: 'glassknife', up: true }] };
    screen = 'reward'; render(); return;
  }
  if (kind === 'shop') { openShop(); run.gold = 186; screen = 'shop'; render(); return; }
  if (kind === 'boss') {
    run.floor = 15; run.hp = 61; run.maxHp = 84;
    run.relics = ['brasskey', 'stormlantern', 'seaglass', 'inkstone', 'venomvial', 'moonchart'];
    combat = startCombat(run, ['leviathan'], rng);
    combat.kind = 'boss'; screen = 'combat';
    beginPlayerTurn(run, combat, rng);
    combat.hand = [{ id: 'leviathan', up: true }, { id: 'signalflare', up: false },
      { id: 'ironhull', up: false }, { id: 'stormharpoon', up: true }, { id: 'secondwind', up: false }];
    combat.enemies[0].hp = 168; combat.enemies[0].poison = 5; combat.enemies[0].vuln = 2;
    combat.block = 11; combat.str = 3; combat.energy = 3;
    combat.log = 'The water stands up. The Leviathan has come to collect.';
    render(); return;
  }
  // default: mid-combat cover shot
  combat = startCombat(run, ['angler', 'drowned'], rng);
  combat.kind = 'battle'; screen = 'combat';
  beginPlayerTurn(run, combat, rng);
  combat.hand = [{ id: 'gaff', up: true }, { id: 'undertow', up: false }, { id: 'tideheart', up: false },
    { id: 'brace', up: true }, { id: 'inkdart', up: false }];
  combat.enemies[0].hp = 41; combat.enemies[0].vuln = 2; combat.enemies[0].poison = 4;
  combat.enemies[0].moveIdx = 0; // attack 14
  combat.enemies[1].hp = 33; combat.enemies[1].weak = 1;
  combat.enemies[1].moveIdx = 1; // debuff vuln
  combat.block = 8; combat.str = 2; combat.thorns = 3; combat.energy = 2; combat.turn = 3;
  combat.log = 'Turn 3 — the Angler winds up. Your move, keeper.';
  render();
}

const shot = params.get('shot');
if (shot) demoShot(shot);
else if (params.get('seed')) { newRun(Number(params.get('seed'))); screen = 'map'; render(); }
else render();
