// INKDECK ROGUELIKE — Draft 30 Cards · Reveal 12 Ink Nodes · Slay 3 Bosses · 100% Map
// Ink-noir deckbuilder: frame one is live combat under a gilded arch, a hand of
// fanned cards below, the 12-node ink map across the top with crowned bosses at
// nodes 4 / 8 / 12. Win a fight, draft 1 of 3, ink the next node: a 19-card
// starting deck plus 11 drafts reaches exactly 30 cards and 100% of the map.
'use strict';
const cv = document.getElementById('c'), x = cv.getContext('2d');
const W = 1280, H = 873;
const GOLD = '#f5c542', CREAM = '#fff6dd', INK = '#14102e';

// ---- card pool: [name, cost, type, glyph, hue, text, effect] ----
const POOL = [
  ['INK SLASH', 1, 'ATTACK', '⚔', '#e63b4e', 'Deal 9 damage', s => hit(s, 9)],
  ['IRON PAGE', 2, 'SKILL', '▦', '#5b7fa6', 'Gain 15 Block', s => s.block += 15],
  ['INK SURGE', 0, 'SKILL', '⚡', '#e8a812', 'Gain 1 Energy', s => s.energy += 1],
  ['PAPER SHIELD', 1, 'SKILL', '🛡', '#2e7fd9', 'Gain 8 Block', s => s.block += 8],
  ['FROST GLYPH', 1, 'ATTACK', '❄', '#35b6d9', '6 dmg + Weak', s => { hit(s, 6); s.weak = 2; }],
  ['SECOND WIND', 1, 'SKILL', '✚', '#2fbf71', 'Heal 6 HP', s => s.hp = Math.min(s.maxHp, s.hp + 6)],
  ['EMBER SEAL', 1, 'ATTACK', '🔥', '#f06423', '5 dmg + Burn 3', s => { hit(s, 5); s.burn += 3; }],
  ['QUILL DRAW', 1, 'SKILL', '🪶', '#9b59d0', 'Draw 2 cards', s => draw(s, 2)],
  ['GILDED STRIKE', 2, 'ATTACK', '♛', '#d4a017', 'Deal 14 damage', s => hit(s, 14)],
  ['VOID INK', 0, 'ATTACK', '●', '#6c3fd4', 'Deal 4 damage', s => hit(s, 4)],
];
const FOES = ['INK IMP', 'PAPER WRAITH', 'BLOT HOUND', 'BOSS 1 · SEAL WARDEN',
  'QUILL HARPY', 'VOID ACOLYTE', 'RUST GOLEM', 'BOSS 2 · VOIDSHIFT',
  'EMBER CULTIST', 'GLASS SERPENT', 'NIGHT SCRIBE', 'BOSS 3 · SEALBREAKER'];
const isBoss = n => n === 4 || n === 8 || n === 12;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];

function newRun() {
  const deck = [];
  const recipe = [0,0,0,0, 1,1, 2,2, 3,3,3, 4,4, 5, 6,6, 7, 8, 9]; // 19 cards
  recipe.forEach(i => deck.push(i));
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  const s = { node: 1, hp: 58, maxHp: 72, gold: 45, score: 1240, turn: 1,
    deck, hand: [], discard: [], energy: 3, block: 8, weak: 0, burn: 0,
    foeHp: 39, foeMax: 44, intent: 7, mode: 'combat', draft: [], log: '',
    float: '', floatT: 0 };
  draw(s, 5);
  // Frame one tells the story: INK SLASH already played (-9), energy 2/3 left.
  s.hand = [1, 2, 3, 4, 5]; s.deck = deck.slice(0, 14); s.discard = [];
  s.energy = 2; s.foeHp = 30; s.float = '-9'; s.floatT = 1;
  s.log = 'INK SLASH hits for 9!  Draft 1 of 3 after victory — bosses ♛ at nodes 4 / 8 / 12';
  return s;
}
let S = newRun();
const total = s => s.deck.length + s.hand.length + s.discard.length;
const inked = s => Math.round(s.node / 12 * 100); // node 1 revealed = 8%, node 12 = 100%
function draw(s, n) { for (let i = 0; i < n; i++) {
  if (!s.deck.length) { s.deck = s.discard; s.discard = []; }
  if (s.deck.length && s.hand.length < 8) s.hand.push(s.deck.pop()); } }
function hit(s, d) { s.foeHp -= d; s.score += d * 10; s.float = '-' + d; s.floatT = 1;
  if (s.foeHp <= 0) winFight(s); }
function winFight(s) {
  s.gold += 12 + s.node * 2; s.score += 200 + (isBoss(s.node) ? 500 : 0);
  if (s.node >= 12) { s.mode = 'won'; s.log = 'SEALBREAKER SLAIN — 12/12 nodes inked, 100% MAP!  Press R for a new run'; return; }
  s.mode = 'draft'; s.draft = [pick(POOL), pick(POOL), pick(POOL)].map(c => POOL.indexOf(c));
  s.log = FOES[s.node - 1] + ' defeated!  Draft 1 of 3 — deck ' + total(s) + ' → ' + (total(s) + 1) + ' / 30 cards';
}
function nextNode(s) {
  s.node++; s.turn = 1; s.energy = 3; s.block = 0; s.weak = 0; s.burn = 0;
  s.discard.push(...s.hand); s.hand = []; draw(s, 5);
  const boss = isBoss(s.node);
  s.foeMax = boss ? 70 + s.node * 6 : 36 + s.node * 5; s.foeHp = s.foeMax;
  s.intent = boss ? 12 + s.node : 6 + s.node;
  s.mode = 'combat'; s.float = '';
  s.log = (boss ? '♛ ' : '') + FOES[s.node - 1] + ' — node ' + s.node + '/12 · map inked ' + inked(s) + '%';
}
function play(i) {
  const s = S; if (s.mode !== 'combat' || i >= s.hand.length) return;
  const c = POOL[s.hand[i]];
  if (c[1] > s.energy) { s.log = 'Not enough energy for ' + c[0] + ' (cost ' + c[1] + ', have ' + s.energy + ')'; return; }
  s.energy -= c[1]; s.hand.splice(i, 1); s.discard.push(POOL.indexOf(c));
  s.log = c[0] + ' — ' + c[5]; c[6](s); render();
}
function endTurn() {
  const s = S; if (s.mode !== 'combat') return;
  if (s.burn) { s.foeHp -= s.burn; s.float = '🔥-' + s.burn; s.floatT = 1; s.burn = Math.max(0, s.burn - 1);
    if (s.foeHp <= 0) { winFight(s); render(); return; } }
  let dmg = Math.max(0, s.intent - (s.weak ? 3 : 0));
  const blocked = Math.min(s.block, dmg); s.block -= blocked; dmg -= blocked; s.hp -= dmg;
  s.log = FOES[s.node - 1] + ' attacks ' + s.intent + (blocked ? ' — ' + blocked + ' blocked' : '') +
    (dmg ? ', you take ' + dmg : ', fully blocked!');
  if (s.hp <= 0) { s.mode = 'dead'; s.log = 'The ink claims you at node ' + s.node + '/12.  Press R for a new run'; render(); return; }
  if (s.weak) s.weak--;
  s.turn++; s.energy = 3; s.discard.push(...s.hand); s.hand = []; draw(s, 5);
  s.intent = (isBoss(s.node) ? 11 : 5) + s.node + Math.floor(rnd() * 4);
  render();
}

// ---- drawing helpers ----
function rr(a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b);
  x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function grad(a, b, c, d, stops) { const g = x.createLinearGradient(a, b, c, d);
  stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
function txt(t, a, b, size, color, align, weight) {
  x.font = (weight || 800) + ' ' + size + 'px Georgia, "Times New Roman", serif';
  x.textAlign = align || 'center'; x.textBaseline = 'middle'; x.fillStyle = color;
  x.fillText(t, a, b); }
function pill(a, b, w, label, value, accent) {
  rr(a, b, w, 44, 10); x.fillStyle = 'rgba(20,16,46,.88)'; x.fill();
  x.strokeStyle = accent || 'rgba(245,197,66,.55)'; x.lineWidth = 1.5; x.stroke();
  txt(label, a + w / 2, b + 12, 11, '#cbb8ff'); txt(value, a + w / 2, b + 31, 20, CREAM); }
function hpBar(a, b, w, hp, max, color, label) {
  rr(a, b, w, 24, 12); x.fillStyle = 'rgba(0,0,0,.55)'; x.fill();
  const f = Math.max(0, Math.min(1, hp / max));
  if (f > 0) { rr(a + 2, b + 2, (w - 4) * f, 20, 10);
    x.fillStyle = grad(a, b, a, b + 24, [[0, color], [1, '#7a1020']]); x.fill(); }
  x.strokeStyle = GOLD; x.lineWidth = 1.5; rr(a, b, w, 24, 12); x.stroke();
  txt(label + '  ' + Math.max(0, hp) + ' / ' + max, a + w / 2, b + 13, 16, '#fff'); }

function backdrop() {
  x.fillStyle = grad(0, 0, 0, H, [[0, '#0a0e2a'], [.45, '#1d1440'], [.75, '#33163f'], [1, '#12081f']]);
  x.fillRect(0, 0, W, H);
  // stars + ink motes
  for (let i = 0; i < 130; i++) { const px = (i * 173) % W, py = 110 + (i * 97) % 420;
    x.fillStyle = 'rgba(255,240,200,' + (0.25 + (i % 5) * 0.13) + ')';
    x.beginPath(); x.arc(px, py, i % 7 === 0 ? 2.2 : 1.2, 0, 7); x.fill(); }
  // gilded moon behind the duel
  const mg = x.createRadialGradient(640, 300, 40, 640, 300, 300);
  mg.addColorStop(0, 'rgba(255,214,110,.5)'); mg.addColorStop(.55, 'rgba(245,197,66,.16)');
  mg.addColorStop(1, 'rgba(245,197,66,0)'); x.fillStyle = mg; x.fillRect(300, 0, 680, 620);
  x.beginPath(); x.arc(640, 282, 96, 0, 7);
  x.fillStyle = grad(560, 180, 720, 410, [[0, '#ffe9a8'], [1, '#e8a83e']]); x.fill();
  x.beginPath(); x.arc(682, 258, 84, 0, 7); x.fillStyle = '#1d1440'; x.fill(); // crescent bite
  // cathedral arches
  for (const ax of [70, 330, 640, 950, 1210]) {
    x.strokeStyle = 'rgba(245,197,66,.34)'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(ax - 105, 545); x.lineTo(ax - 105, 300);
    x.quadraticCurveTo(ax - 105, 150, ax, 132); x.quadraticCurveTo(ax + 105, 150, ax + 105, 300);
    x.lineTo(ax + 105, 545); x.stroke();
    x.strokeStyle = 'rgba(155,89,208,.30)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(ax - 88, 545); x.lineTo(ax - 88, 305);
    x.quadraticCurveTo(ax - 88, 168, ax, 150); x.quadraticCurveTo(ax + 88, 168, ax + 88, 305);
    x.lineTo(ax + 88, 545); x.stroke(); }
  // hanging lanterns
  for (const [lx, ly] of [[180, 190], [1100, 190], [470, 150], [815, 150]]) {
    x.strokeStyle = 'rgba(245,197,66,.6)'; x.lineWidth = 2;
    x.beginPath(); x.moveTo(lx, 108); x.lineTo(lx, ly - 22); x.stroke();
    const lg = x.createRadialGradient(lx, ly, 2, lx, ly, 46);
    lg.addColorStop(0, 'rgba(255,190,80,.85)'); lg.addColorStop(1, 'rgba(255,140,40,0)');
    x.fillStyle = lg; x.beginPath(); x.arc(lx, ly, 46, 0, 7); x.fill();
    rr(lx - 13, ly - 20, 26, 40, 9); x.fillStyle = '#ffb347'; x.fill();
    x.strokeStyle = GOLD; x.stroke(); txt('✦', lx, ly + 1, 17, '#7a3b00'); }
  // reflective ink floor
  x.fillStyle = grad(0, 520, 0, 640, [[0, '#2a1650'], [1, '#0d0620']]); x.fillRect(0, 520, W, 130);
  x.strokeStyle = 'rgba(245,197,66,.5)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(0, 522); x.lineTo(W, 522); x.stroke();
  for (let i = 0; i < 9; i++) { x.strokeStyle = 'rgba(140,110,255,.20)';
    x.beginPath(); x.ellipse(640, 545 + i * 11, 150 + i * 62, 9 + i * 2, 0, 0, 7); x.stroke(); }
}

function knight(cx, feet, s) {
  x.save(); x.translate(cx, feet); x.scale(s, s);
  x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.ellipse(0, 4, 105, 17, 0, 0, 7); x.fill();
  const glow = x.createRadialGradient(0, -170, 20, 0, -170, 215);
  glow.addColorStop(0, 'rgba(53,182,217,.34)'); glow.addColorStop(1, 'rgba(53,182,217,0)');
  x.fillStyle = glow; x.fillRect(-220, -390, 440, 400);
  // cape
  x.beginPath(); x.moveTo(-38, -268); x.quadraticCurveTo(-150, -190, -128, -18);
  x.quadraticCurveTo(-72, -52, -34, -8); x.quadraticCurveTo(-16, -150, -6, -252); x.closePath();
  x.fillStyle = grad(-140, -280, 0, 0, [[0, '#c81f3e'], [1, '#6d0f2b']]); x.fill();
  x.strokeStyle = GOLD; x.lineWidth = 3; x.stroke();
  // legs + boots
  for (const d of [-1, 1]) { x.beginPath();
    x.moveTo(d * 16, -118); x.lineTo(d * 52, -112); x.lineTo(d * 58, -18); x.lineTo(d * 24, -14);
    x.closePath(); x.fillStyle = '#274b73'; x.fill(); x.strokeStyle = '#9fd8ff'; x.lineWidth = 2; x.stroke();
    rr(d > 0 ? 18 : -66, -20, 52, 17, 7); x.fillStyle = '#3a2410'; x.fill();
    x.strokeStyle = GOLD; x.stroke(); }
  // torso breastplate
  x.beginPath(); x.moveTo(-58, -262); x.quadraticCurveTo(0, -282, 58, -262);
  x.lineTo(46, -112); x.quadraticCurveTo(0, -96, -46, -112); x.closePath();
  x.fillStyle = grad(-60, -280, 60, -100, [[0, '#37c8dc'], [.55, '#1668a8'], [1, '#0d3a6e']]); x.fill();
  x.strokeStyle = GOLD; x.lineWidth = 4; x.stroke();
  txt('◆', 0, -196, 54, GOLD); txt('✒', 0, -196, 30, '#123');
  x.strokeStyle = 'rgba(255,246,221,.75)'; x.lineWidth = 3;
  x.beginPath(); x.moveTo(-52, -238); x.quadraticCurveTo(0, -220, 52, -238); x.stroke();
  // belt
  rr(-48, -128, 96, 20, 8); x.fillStyle = '#5a3410'; x.fill(); x.strokeStyle = GOLD; x.stroke();
  txt('♛', 0, -117, 19, GOLD);
  // shield arm (left)
  x.beginPath(); x.moveTo(-52, -252); x.quadraticCurveTo(-112, -226, -104, -168);
  x.quadraticCurveTo(-96, -104, -58, -78); x.quadraticCurveTo(-30, -108, -30, -176);
  x.quadraticCurveTo(-30, -232, -52, -252); x.closePath();
  x.fillStyle = grad(-110, -260, -25, -80, [[0, '#ffe9a8'], [.5, '#d4a017'], [1, '#8a5d08']]); x.fill();
  x.strokeStyle = '#fff2c4'; x.lineWidth = 4; x.stroke();
  txt('●', -67, -178, 58, INK); txt('✦', -67, -178, 30, GOLD);
  // sword arm raised (right)
  x.strokeStyle = '#1668a8'; x.lineWidth = 30; x.lineCap = 'round';
  x.beginPath(); x.moveTo(50, -248); x.quadraticCurveTo(104, -282, 122, -330); x.stroke();
  x.strokeStyle = GOLD; x.lineWidth = 5;
  x.beginPath(); x.moveTo(104, -306); x.lineTo(140, -352); x.stroke(); // guard
  const blade = grad(122, -330, 218, -452, [[0, '#eaf6ff'], [1, '#8fd0ff']]);
  x.beginPath(); x.moveTo(128, -338); x.lineTo(198, -424); x.lineTo(212, -408); x.lineTo(146, -322);
  x.closePath(); x.fillStyle = blade; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke();
  txt('✦', 204, -420, 30, '#fff6c9');
  // pauldrons + helmet + plume
  for (const d of [-1, 1]) { x.beginPath(); x.arc(d * 58, -258, 24, 0, 7);
    x.fillStyle = grad(d * 58 - 30, -288, d * 58 + 30, -228, [[0, '#ffe9a8'], [1, '#b8860b']]);
    x.fill(); x.strokeStyle = '#fff2c4'; x.lineWidth = 3; x.stroke(); }
  x.beginPath(); x.moveTo(-6, -356); x.quadraticCurveTo(-72, -392, -96, -330);
  x.quadraticCurveTo(-48, -338, -22, -316); x.closePath(); x.fillStyle = '#e63b4e'; x.fill();
  x.beginPath(); x.arc(0, -306, 42, Math.PI, 0); x.lineTo(38, -258); x.quadraticCurveTo(0, -240, -38, -258);
  x.closePath(); x.fillStyle = grad(-42, -350, 42, -245, [[0, '#cfe9ff'], [.6, '#5b8fc4'], [1, '#274b73']]);
  x.fill(); x.strokeStyle = GOLD; x.lineWidth = 4; x.stroke();
  rr(-30, -300, 60, 13, 6); x.fillStyle = INK; x.fill();
  txt('● ●', 0, -293, 15, '#7df9ff');
  x.strokeStyle = GOLD; x.lineWidth = 4;
  x.beginPath(); x.moveTo(0, -348); x.lineTo(0, -262); x.stroke();
  x.restore();
}

function demon(cx, feet, s, boss) {
  x.save(); x.translate(cx, feet); x.scale(s, s);
  x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.ellipse(0, 5, 118, 18, 0, 0, 7); x.fill();
  const glow = x.createRadialGradient(0, -175, 20, 0, -175, 230);
  glow.addColorStop(0, 'rgba(230,59,78,.36)'); glow.addColorStop(1, 'rgba(230,59,78,0)');
  x.fillStyle = glow; x.fillRect(-235, -405, 470, 415);
  // bat wings
  for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 34, -252);
    x.quadraticCurveTo(d * 150, -356, d * 196, -330); x.quadraticCurveTo(d * 158, -292, d * 172, -238);
    x.quadraticCurveTo(d * 128, -262, d * 118, -196); x.quadraticCurveTo(d * 76, -230, d * 44, -196);
    x.closePath(); x.fillStyle = grad(0, -360, d * 200, -190, [[0, '#7b2d8b'], [1, '#2a0f45']]);
    x.fill(); x.strokeStyle = '#e08aff'; x.lineWidth = 3; x.stroke(); }
  // robe body
  x.beginPath(); x.moveTo(-54, -258); x.quadraticCurveTo(0, -278, 54, -258);
  x.quadraticCurveTo(78, -120, 92, -6); x.quadraticCurveTo(46, -30, 24, -4);
  x.quadraticCurveTo(0, -34, -26, -4); x.quadraticCurveTo(-50, -30, -92, -6);
  x.quadraticCurveTo(-78, -120, -54, -258); x.closePath();
  x.fillStyle = grad(-80, -270, 80, 0, [[0, '#a4133c'], [.55, '#6d0f4e'], [1, '#2a0f45']]); x.fill();
  x.strokeStyle = GOLD; x.lineWidth = 3.5; x.stroke();
  txt('♛', 0, -176, 62, 'rgba(245,197,66,.9)');
  x.strokeStyle = 'rgba(255,190,220,.65)'; x.lineWidth = 3;
  x.beginPath(); x.moveTo(-58, -112); x.quadraticCurveTo(0, -92, 58, -112); x.stroke();
  // claw arms
  for (const d of [-1, 1]) { x.strokeStyle = '#8e1b4f'; x.lineWidth = 27; x.lineCap = 'round';
    x.beginPath(); x.moveTo(d * 52, -238); x.quadraticCurveTo(d * 112, -196, d * 118, -128); x.stroke();
    x.strokeStyle = '#ffe9a8'; x.lineWidth = 6;
    for (let k = -1; k <= 1; k++) { x.beginPath(); x.moveTo(d * 118 + k * 13, -122);
      x.quadraticCurveTo(d * 124 + k * 18, -92, d * 112 + k * 22, -76); x.stroke(); } }
  // horns
  for (const d of [-1, 1]) { x.beginPath(); x.moveTo(d * 34, -332);
    x.quadraticCurveTo(d * 96, -392, d * 88, -300); x.quadraticCurveTo(d * 58, -322, d * 40, -296);
    x.closePath(); x.fillStyle = grad(0, -395, d * 95, -295, [[0, '#fff2c4'], [1, '#b8860b']]);
    x.fill(); x.strokeStyle = GOLD; x.lineWidth = 3; x.stroke(); }
  // mask head
  x.beginPath(); x.moveTo(-56, -336); x.quadraticCurveTo(0, -362, 56, -336);
  x.quadraticCurveTo(66, -262, 34, -232); x.quadraticCurveTo(0, -216, -34, -232);
  x.quadraticCurveTo(-66, -262, -56, -336); x.closePath();
  x.fillStyle = grad(-60, -360, 60, -220, [[0, '#ff5a4e'], [.6, '#c81f3e'], [1, '#7a1020']]); x.fill();
  x.strokeStyle = '#ffd166'; x.lineWidth = 4; x.stroke();
  // angry brows + eyes + nose + fanged grin
  x.strokeStyle = INK; x.lineWidth = 10; x.lineCap = 'round';
  x.beginPath(); x.moveTo(-44, -316); x.lineTo(-10, -300); x.stroke();
  x.beginPath(); x.moveTo(44, -316); x.lineTo(10, -300); x.stroke();
  txt('●', -26, -292, 25, '#ffe45e'); txt('●', 26, -292, 25, '#ffe45e');
  x.beginPath(); x.moveTo(0, -292); x.quadraticCurveTo(20, -268, 2, -258);
  x.quadraticCurveTo(-14, -266, -4, -280); x.closePath(); x.fillStyle = '#8e1428'; x.fill();
  x.beginPath(); x.arc(0, -252, 30, .15 * Math.PI, .85 * Math.PI); x.closePath();
  x.fillStyle = '#2b0714'; x.fill(); x.strokeStyle = INK; x.lineWidth = 4; x.stroke();
  x.fillStyle = '#fff';
  for (const fx of [-20, -7, 7, 20]) { x.beginPath(); x.moveTo(fx - 5, -244);
    x.lineTo(fx + 5, -244); x.lineTo(fx, -228); x.closePath(); x.fill(); }
  if (boss) { txt('✦', -66, -352, 28, '#fff6c9'); txt('✦', 66, -352, 28, '#fff6c9'); }
  x.restore();
}

let CARD_RECTS = [], DRAFT_RECTS = [], END_RECT = null;
function card(cx, cy, w, h, idx, tilt, keyLabel) {
  const c = POOL[idx], afford = c[1] <= S.energy || S.mode === 'draft';
  x.save(); x.translate(cx, cy); x.rotate(tilt || 0);
  x.shadowColor = 'rgba(0,0,0,.65)'; x.shadowBlur = 18; x.shadowOffsetY = 10;
  rr(-w / 2, -h / 2, w, h, 16);
  x.fillStyle = grad(0, -h / 2, 0, h / 2, [[0, '#fffaf0'], [1, '#f3dfae']]); x.fill();
  x.shadowBlur = 0; x.shadowOffsetY = 0;
  x.strokeStyle = afford ? GOLD : '#8a7a5a'; x.lineWidth = 4; x.stroke();
  rr(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 12);
  x.strokeStyle = c[4]; x.lineWidth = 2.5; x.stroke();
  // name ribbon
  rr(-w / 2 + 10, -h / 2 + 10, w - 20, 34, 9); x.fillStyle = INK; x.fill();
  let fs = 19; x.font = '800 ' + fs + 'px Georgia, serif';
  while (x.measureText(c[0]).width > w - 34 && fs > 12) { fs--; x.font = '800 ' + fs + 'px Georgia, serif'; }
  txt(c[0], 6, -h / 2 + 28, fs, CREAM);
  // art window
  const ay = -h / 2 + 52, ah = h * 0.42;
  rr(-w / 2 + 12, ay, w - 24, ah, 10);
  x.fillStyle = grad(0, ay, 0, ay + ah, [[0, c[4]], [1, INK]]); x.fill();
  x.save(); rr(-w / 2 + 12, ay, w - 24, ah, 10); x.clip();
  x.strokeStyle = 'rgba(255,246,221,.35)'; x.lineWidth = 3;
  for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(0, ay + ah / 2);
    x.lineTo(i * w * 0.22, ay + (i % 2 ? 0 : ah)); x.stroke(); }
  const ag = x.createRadialGradient(0, ay + ah / 2, 4, 0, ay + ah / 2, w * 0.42);
  ag.addColorStop(0, 'rgba(255,240,190,.75)'); ag.addColorStop(1, 'rgba(255,240,190,0)');
  x.fillStyle = ag; x.fillRect(-w / 2, ay, w, ah);
  txt(c[3], 0, ay + ah / 2 + 2, Math.round(w * 0.34), '#fff');
  x.restore();
  x.strokeStyle = GOLD; x.lineWidth = 2; rr(-w / 2 + 12, ay, w - 24, ah, 10); x.stroke();
  // type pill + rules text
  const ty = ay + ah + 17;
  rr(-46, ty - 12, 92, 24, 12); x.fillStyle = c[4]; x.fill();
  txt(c[2], 0, ty + 1, 14, '#fff');
  const words = c[5].split(' '); let line = '', lines = [];
  x.font = '800 18px Georgia, serif';
  for (const wd of words) { if (x.measureText(line + ' ' + wd).width > w - 30 && line) {
    lines.push(line); line = wd; } else line = line ? line + ' ' + wd : wd; }
  lines.push(line);
  lines.slice(0, 3).forEach((ln, i) => txt(ln, 0, ty + 32 + i * 22, 18, '#2b1d12'));
  // cost orb + key badge
  x.beginPath(); x.arc(-w / 2 + 6, -h / 2 + 6, 24, 0, 7);
  x.fillStyle = grad(-w / 2 - 18, -h / 2 - 18, -w / 2 + 30, -h / 2 + 30,
    [[0, '#ffe9a8'], [1, '#e8860b']]); x.fill();
  x.strokeStyle = '#fff2c4'; x.lineWidth = 3.5; x.stroke();
  txt(String(c[1]), -w / 2 + 6, -h / 2 + 7, 27, INK);
  if (keyLabel) { rr(w / 2 - 34, h / 2 - 30, 26, 22, 6); x.fillStyle = INK; x.fill();
    txt(keyLabel, w / 2 - 21, h / 2 - 18, 14, GOLD); }
  if (!afford) { rr(-w / 2, -h / 2, w, h, 16); x.fillStyle = 'rgba(10,8,30,.42)'; x.fill(); }
  x.restore();
}

function render() {
  const s = S; CARD_RECTS = []; DRAFT_RECTS = [];
  backdrop();
  // ---- top HUD strip ----
  x.fillStyle = 'rgba(8,6,26,.92)'; x.fillRect(0, 0, W, 66);
  x.strokeStyle = GOLD; x.lineWidth = 2;
  x.beginPath(); x.moveTo(0, 66); x.lineTo(W, 66); x.stroke();
  txt('INKDECK ROGUELIKE', 20, 24, 31, GOLD, 'left');
  txt('Draft 30 Cards · Reveal 12 Ink Nodes · Slay 3 Bosses · 100% Map', 20, 51, 16, CREAM, 'left', 700);
  const pills = [['NODE', s.node + '/12'], ['MAP INKED', inked(s) + '%'],
    ['HP', s.hp + '/' + s.maxHp], ['GOLD', '● ' + s.gold], ['SCORE', s.score],
    ['DECK', total(s) + '/30']];
  pills.forEach((p, i) => pill(612 + i * 111, 11, 103, p[0], p[1]));
  // ---- ink map strip ----
  x.fillStyle = 'rgba(20,16,46,.78)'; x.fillRect(0, 66, W, 44);
  txt('INK MAP', 20, 89, 16, GOLD, 'left');
  const mx0 = 128, mx1 = 1215;
  x.strokeStyle = 'rgba(245,197,66,.65)'; x.lineWidth = 3;
  x.beginPath(); x.moveTo(mx0, 89); x.lineTo(mx1, 89); x.stroke();
  for (let n = 1; n <= 12; n++) {
    const nx = mx0 + (n - 1) * (mx1 - mx0) / 11, boss = isBoss(n), done = n < s.node, cur = n === s.node;
    x.beginPath(); x.arc(nx, 89, boss ? 17 : 14, 0, 7);
    x.fillStyle = cur ? '#e63b4e' : done ? GOLD : '#241547'; x.fill();
    x.strokeStyle = boss ? GOLD : '#cbb8ff'; x.lineWidth = boss ? 3.5 : 2; x.stroke();
    txt(boss ? '♛' : String(n), nx, 90, boss ? 19 : 14, cur || done ? '#fff' : '#cbb8ff');
    
  }
  // ---- duel ----
  const boss = isBoss(s.node);
  knight(272, 510, 0.9);
  demon(1002, 512, boss ? 1.0 : 0.94, boss);
  // slash arc + impact burst + floating damage
  x.strokeStyle = 'rgba(255,246,201,.95)'; x.lineWidth = 9; x.lineCap = 'round';
  x.beginPath(); x.moveTo(560, 215); x.quadraticCurveTo(760, 300, 905, 268); x.stroke();
  x.strokeStyle = 'rgba(245,197,66,.75)'; x.lineWidth = 4;
  x.beginPath(); x.moveTo(548, 248); x.quadraticCurveTo(752, 338, 898, 302); x.stroke();
  txt('✦', 908, 282, 64, '#fff6c9');
  if (s.float) { x.save(); x.translate(812, 192); x.rotate(-0.1);
    x.font = '900 62px Georgia, serif'; x.textAlign = 'center';
    x.lineWidth = 9; x.strokeStyle = '#7a1020'; x.strokeText(s.float, 0, 0);
    x.fillStyle = '#ffd166'; x.fillText(s.float, 0, 0); x.restore(); }
  txt('VS', 640, 368, 42, 'rgba(255,246,221,.95)');
  txt('TURN ' + s.turn, 640, 402, 19, GOLD);
  // intent badge over foe
  if (s.mode === 'combat') {
    rr(892, 128, 220, 42, 12); x.fillStyle = '#a4133c'; x.fill();
    x.strokeStyle = '#ffd166'; x.lineWidth = 2.5; x.stroke();
    txt('⚔ INTENT: attacks ' + s.intent, 1002, 150, 19, '#fff');
    if (s.weak) txt('WEAK −3', 1002, 186, 16, '#7df9ff');
    if (s.burn) txt('🔥 BURN ' + s.burn, 1002, 186, 16, '#ffb347');
  }
  // name plates + HP
  txt('YOU · INK KNIGHT', 272, 532, 24, CREAM);
  hpBar(122, 548, 300, s.hp, s.maxHp, '#e63b4e', 'HP');
  txt('🛡 BLOCK ' + s.block + '    ⚡ ENERGY ' + s.energy + '/3', 272, 592, 19, GOLD);
  txt((boss ? '♛ ' : '') + FOES[s.node - 1], 1002, 532, 24, '#ffb3c1');
  hpBar(852, 548, 300, s.foeHp, s.foeMax, '#9b59d0', 'ENEMY HP');
  txt('NODE ' + s.node + '/12 · MAP ' + inked(s) + '% · TOTAL ' + total(s) + '/30 CARDS', 1002, 592, 17, GOLD);
  // ---- log ribbon ----
  rr(350, 446, 580, 36, 18); x.fillStyle = 'rgba(8,6,26,.88)'; x.fill();
  x.strokeStyle = 'rgba(245,197,66,.7)'; x.lineWidth = 1.5; x.stroke();
  let lfs = 19; x.font = '800 ' + lfs + 'px Georgia, serif';
  while (x.measureText(s.log).width > 552 && lfs > 12) { lfs--; x.font = '800 ' + lfs + 'px Georgia, serif'; }
  txt(s.log, 640, 465, lfs, CREAM);
  // ---- energy orb, piles, end turn ----
  x.beginPath(); x.arc(84, 752, 54, 0, 7);
  x.fillStyle = grad(40, 700, 130, 805, [[0, '#7df9ff'], [.55, '#1668a8'], [1, '#0d2a5e']]); x.fill();
  x.strokeStyle = GOLD; x.lineWidth = 4; x.stroke();
  txt(s.energy + '/3', 84, 744, 36, '#fff'); txt('ENERGY', 84, 776, 14, GOLD);
  rr(28, 812, 112, 34, 9); x.fillStyle = 'rgba(20,16,46,.9)'; x.fill();
  x.strokeStyle = 'rgba(245,197,66,.6)'; x.stroke();
  txt('DECK ' + s.deck.length, 84, 830, 15, CREAM);
  END_RECT = { a: 1092, b: 706, w: 168, h: 66 };
  rr(END_RECT.a, END_RECT.b, END_RECT.w, END_RECT.h, 14);
  x.fillStyle = grad(1092, 706, 1092, 772, [[0, '#e63b4e'], [1, '#7a1020']]); x.fill();
  x.strokeStyle = GOLD; x.lineWidth = 3; x.stroke();
  txt('END TURN', 1176, 732, 25, '#fff'); txt('SPACE ⏎', 1176, 758, 14, '#ffd166');
  rr(1092, 782, 168, 34, 9); x.fillStyle = 'rgba(20,16,46,.9)'; x.fill();
  x.strokeStyle = 'rgba(245,197,66,.6)'; x.stroke();
  txt('DISCARD ' + s.discard.length, 1176, 800, 15, CREAM);
  // ---- fanned hand ----
  const n = s.hand.length, cw = 182, ch = 218;
  s.hand.forEach((idx, i) => {
    const off = i - (n - 1) / 2;
    const cx = 640 + off * 178, cy = 718 + Math.abs(off) * 9, tilt = off * 0.05;
    CARD_RECTS.push({ a: cx - cw / 2, b: cy - ch / 2, w: cw, h: ch, i });
    card(cx, cy, cw, ch, idx, tilt, String(i + 1));
  });
  // ---- footer ----
  x.fillStyle = 'rgba(8,6,26,.94)'; x.fillRect(0, 850, W, 23);
  txt('CLICK CARD / KEYS 1–8 PLAY · SPACE END TURN · R NEW RUN · DRAFT 1 OF 3 AFTER EVERY VICTORY',
    640, 862, 14, '#cbb8ff');
  // ---- draft / end overlays ----
  if (s.mode === 'draft') {
    x.fillStyle = 'rgba(6,4,20,.78)'; x.fillRect(0, 110, W, 740);
    txt('♛  DRAFT 1 OF 3  ♛', 640, 168, 44, GOLD);
    txt('Node ' + s.node + '/12 inked (' + inked(s) + '%) · deck ' + total(s) + ' → ' +
      (total(s) + 1) + ' / 30 cards · next: ' + FOES[s.node], 640, 206, 21, CREAM);
    s.draft.forEach((idx, i) => {
      const cx = 330 + i * 310, cy = 478;
      DRAFT_RECTS.push({ a: cx - 125, b: cy - 165, w: 250, h: 330, i });
      card(cx, cy, 250, 330, idx, (i - 1) * 0.03, String(i + 1));
    });
    txt('CLICK A CARD TO DRAFT IT', 640, 692, 20, GOLD);
  }
  if (s.mode === 'won' || s.mode === 'dead') {
    x.fillStyle = 'rgba(6,4,20,.72)'; x.fillRect(0, 110, W, 740);
    txt(s.mode === 'won' ? '♛ 100% MAP — ALL 3 BOSSES SLAIN ♛' : 'THE INK CLAIMS YOU',
      640, 400, 52, s.mode === 'won' ? GOLD : '#ff8fa3');
    txt(s.log, 640, 452, 23, CREAM);
    txt('SCORE ' + s.score + ' · GOLD ' + s.gold + ' · DECK ' + total(s) + '/30 · PRESS R',
      640, 492, 21, GOLD);
  }
}

// ---- input ----
const inRect = (px, py, r) => px >= r.a && px <= r.a + r.w && py >= r.b && py <= r.b + r.h;
cv.addEventListener('click', e => {
  const b = cv.getBoundingClientRect();
  const px = (e.clientX - b.left) * W / b.width, py = (e.clientY - b.top) * H / b.height;
  if (S.mode === 'draft') { const d = DRAFT_RECTS.find(r => inRect(px, py, r));
    if (d) { S.discard.push(S.draft[d.i]); nextNode(S); render(); } return; }
  if (END_RECT && inRect(px, py, END_RECT)) { endTurn(); return; }
  const c = [...CARD_RECTS].reverse().find(r => inRect(px, py, r));
  if (c) play(c.i);
});
addEventListener('keydown', e => {
  if (e.key === 'r' || e.key === 'R') { S = newRun(); render(); return; }
  if (e.key === ' ') { e.preventDefault(); endTurn(); return; }
  const k = parseInt(e.key, 10);
  if (k >= 1 && k <= 8) {
    if (S.mode === 'draft' && k <= 3) { S.discard.push(S.draft[k - 1]); nextNode(S); render(); }
    else play(k - 1);
  }
});

// ---- screenshot states (?shot=draft | ?shot=boss), numbers kept in sync ----
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'draft') {
  S.node = 2; S.hp = 64; S.gold = 71; S.score = 1980; S.energy = 3; S.block = 0;
  S.deck = Array(11).fill(0); S.hand = [0, 3, 2, 4, 5]; S.discard = Array(5).fill(0);
  S.foeHp = 0; S.foeMax = 46; S.mode = 'draft'; S.draft = [8, 6, 7]; S.float = '';
  S.log = 'PAPER WRAITH defeated!  Draft 1 of 3 — deck 21 → 22 / 30 cards';
}
if (shot === 'boss') {
  S.node = 12; S.hp = 49; S.gold = 186; S.score = 6840; S.turn = 3;
  S.energy = 3; S.block = 15; S.intent = 24; S.foeMax = 142; S.foeHp = 88;
  S.deck = Array(20).fill(0); S.hand = [8, 0, 1, 4, 2]; S.discard = Array(5).fill(0);
  S.float = '-14';
  S.log = 'GILDED STRIKE hits for 14!  Final boss — node 12/12 · map 100% · deck 30/30';
}
render();
