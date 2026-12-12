// The chart: 15 floors of branching rooms ending at the Leviathan.
// Columns are floors (left = shore, right = the deep), rows are lanes.
// Paths only move forward, so every route is a real choice with a cost.

export const FLOORS = 15;
export const LANES = 4;

export const NODE_INFO = {
  battle: { icon: '⚔', label: 'Battle', color: '#8c2f2f' },
  elite: { icon: '☠', label: 'Elite', color: '#5b1a3d' },
  rest: { icon: '🔥', label: 'Rest', color: '#b3541e' },
  shop: { icon: '⚖', label: 'Shop', color: '#8c5a10' },
  treasure: { icon: '✦', label: 'Treasure', color: '#14616c' },
  event: { icon: '?', label: 'Mystery', color: '#5b3a8c' },
  boss: { icon: '♛', label: 'BOSS', color: '#8c1f2f' },
};

function nodeKind(floor, rng) {
  if (floor === FLOORS) return 'boss';
  if (floor === 1) return 'battle';
  if (floor === 8) return rng() < 0.6 ? 'treasure' : 'rest';
  if (floor === FLOORS - 1) return rng() < 0.65 ? 'rest' : 'shop';
  const r = rng();
  if (floor >= 5 && r < 0.13) return 'elite';
  if (r < 0.52) return 'battle';
  if (r < 0.64) return 'event';
  if (r < 0.76) return 'shop';
  if (r < 0.88) return 'rest';
  return 'treasure';
}

// nodes[floor] = [{floor, lane, kind, next:[lane,...], done, current}]
export function generateMap(rng) {
  const nodes = [];
  for (let floor = 1; floor <= FLOORS; floor++) {
    const col = [];
    const lanes = floor === FLOORS ? [1] : [0, 1, 2, 3].filter(() => floor === 1 || rng() < 0.86);
    if (!lanes.length) lanes.push(1);
    for (const lane of lanes) col.push({ floor, lane, kind: nodeKind(floor, rng), next: [], done: false });
    nodes.push(col);
  }
  // wire paths: each node links to 1-2 nearest nodes on the next floor
  for (let f = 0; f < FLOORS - 1; f++) {
    for (const node of nodes[f]) {
      const targets = [...nodes[f + 1]].sort((a, b) =>
        Math.abs(a.lane - node.lane) - Math.abs(b.lane - node.lane));
      node.next.push(targets[0].lane);
      if (targets[1] && rng() < 0.55 && Math.abs(targets[1].lane - node.lane) <= 1) {
        node.next.push(targets[1].lane);
      }
    }
    // make sure every next-floor node is reachable from somewhere
    for (const target of nodes[f + 1]) {
      if (!nodes[f].some((n) => n.next.includes(target.lane))) {
        const nearest = [...nodes[f]].sort((a, b) =>
          Math.abs(a.lane - target.lane) - Math.abs(b.lane - target.lane))[0];
        nearest.next.push(target.lane);
      }
    }
  }
  return nodes;
}

export function nodeAt(map, floor, lane) {
  return map[floor - 1].find((n) => n.lane === lane) || null;
}

// Which nodes may the player sail to right now?
export function availableNodes(map, pos) {
  if (!pos) return map[0].map((n) => ({ floor: 1, lane: n.lane }));
  const here = nodeAt(map, pos.floor, pos.lane);
  if (!here) return [];
  return here.next.map((lane) => ({ floor: pos.floor + 1, lane }));
}

// SVG chart drawn on the parchment panel (1228x512 viewBox)
export function mapSvg(map, pos) {
  const W = 1228, H = 512;
  const x = (floor) => 56 + ((floor - 1) / (FLOORS - 1)) * (W - 150);
  const y = (lane, floor) => floor === FLOORS ? H / 2 : 74 + lane * ((H - 140) / (LANES - 1));
  const avail = new Set(availableNodes(map, pos).map((n) => `${n.floor}:${n.lane}`));
  let paths = '', circles = '';
  for (const col of map) for (const node of col) {
    for (const lane of node.next) {
      const walked = node.done && pos && pos.floor === node.floor + 1 && pos.lane === lane;
      paths += `<path d="M${x(node.floor)} ${y(node.lane, node.floor)} C ${x(node.floor) + 34} ${y(node.lane, node.floor)},
        ${x(node.floor + 1) - 34} ${y(lane, node.floor + 1)}, ${x(node.floor + 1)} ${y(lane, node.floor + 1)}"
        fill="none" stroke="${walked ? '#c62f3b' : '#8a6a2e'}" stroke-width="${walked ? 5 : 3}"
        stroke-dasharray="${walked ? '0' : '7 6'}" opacity="${walked ? 1 : 0.65}"/>`;
    }
  }
  for (const col of map) for (const node of col) {
    const info = NODE_INFO[node.kind];
    const isHere = pos && pos.floor === node.floor && pos.lane === node.lane;
    const isAvail = avail.has(`${node.floor}:${node.lane}`);
    const cls = isAvail ? 'avail' : node.done ? 'done' : 'locked';
    const r = node.kind === 'boss' ? 40 : node.kind === 'elite' ? 29 : 25;
    circles += `<g class="map-node ${cls}" data-floor="${node.floor}" data-lane="${node.lane}"
        transform="translate(${x(node.floor)},${y(node.lane, node.floor)})">
      <circle class="ring" r="${r}"/>
      <circle r="${r - 6}" fill="${info.color}" opacity="${node.done ? 0.55 : 0.92}"/>
      <text y="${node.kind === 'boss' ? 13 : 9}" text-anchor="middle" font-size="${node.kind === 'boss' ? 38 : 26}"
        fill="#ffe9b0">${node.done && !isHere ? '✓' : info.icon}</text>
      ${isHere ? `<circle r="${r + 9}" fill="none" stroke="#c62f3b" stroke-width="3.5" stroke-dasharray="6 5"/>
        <text y="${-r - 16}" text-anchor="middle" font-size="17" font-weight="bold" fill="#8c1f2f">⚓ YOU</text>` : ''}
      ${node.kind === 'boss' ? `<text x="52" y="${-r - 14}" text-anchor="end" font-size="16" font-weight="bold" fill="#8c1f2f">THE LEVIATHAN</text>` : ''}
    </g>`;
  }
  const compass = `<g transform="translate(1146,66)" opacity=".8">
    <circle r="34" fill="none" stroke="#8a6a2e" stroke-width="2.5"/>
    <path d="M0 -32 L8 0 L0 32 L-8 0z" fill="#8c2f2f"/><path d="M-32 0 L0 -8 L32 0 L0 8z" fill="#8a6a2e"/>
    <text y="-42" text-anchor="middle" font-size="17" font-weight="bold" fill="#5c4312">N</text></g>`;
  const shore = `<text x="56" y="${H - 14}" text-anchor="middle" font-size="15" font-style="italic" fill="#5c4312">the shore</text>
    <text x="${W - 94}" y="${H - 14}" text-anchor="middle" font-size="15" font-style="italic" fill="#8c1f2f">the deep</text>`;
  return `<svg viewBox="0 0 ${W} ${H}">${paths}${circles}${compass}${shore}</svg>`;
}
