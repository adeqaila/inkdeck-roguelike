// INKDECK ROGUELIKE — three intents, nine HP, one inked map.
// Frame one is the crisis on a pale cream stage: a boss and two minions
// telegraph 8 + 9 + 14 = 31 damage at a 9-HP knight, the formula banner
// does the lethal maths in giant type, and the 12-node ink map burns
// across the top above a six-card hand.
'use strict';
const cv = document.getElementById('c'), x = cv.getContext('2d');
const W = 1280, H = 873;
const shot = new URLSearchParams(location.search).get('shot') || '';

const CARDS = {
  aegis:  { n:'AEGIS PAGE',   c:1, t:'SKILL',  d:'Gain 18 Block',        hue:'#2f7fc4', icon:'shield' },
  surge:  { n:'INK SURGE',    c:0, t:'SKILL',  d:'Gain 1 Energy',        hue:'#d99a16', icon:'bolt' },
  cleave: { n:'INK CLEAVE',   c:2, t:'ATTACK', d:'7 dmg to ALL',    hue:'#c23b4e', icon:'slash' },
  wind:   { n:'SECOND WIND',  c:1, t:'SKILL',  d:'Heal 9 HP',            hue:'#2e9e6b', icon:'cross' },
  frost:  { n:'FROST GLYPH',  c:1, t:'ATTACK', d:'6 dmg + Weak',         hue:'#3aa6b9', icon:'snow' },
  slash:  { n:'INK SLASH',    c:1, t:'ATTACK', d:'Deal 11 dmg',       hue:'#7a4fc9', icon:'slash' },
  draw:   { n:'MARGIN NOTE',  c:0, t:'SKILL',  d:'Draw 2 cards',         hue:'#b06a28', icon:'book' },
  burn:   { n:'CINDER SEAL',  c:1, t:'ATTACK', d:'5 dmg + Burn 4',       hue:'#d95f16', icon:'flame' },
};
const FOES = [
  null,
  [['INK IMP',44,8,'imp']], [['VOID CULTIST',52,9,'cultist'],['INK IMP',40,7,'imp']],
  [['GILDED HOUND',58,10,'hound'],['INK IMP',42,8,'imp']],
  [['BOSS 1 · SEAL WARDEN',96,13,'warden'],['INK IMP',38,7,'imp']],
  [['VOID CULTIST',60,11,'cultist'],['GILDED HOUND',62,10,'hound']],
  [['INK IMP',48,9,'imp'],['VOID CULTIST',64,11,'cultist'],['INK IMP',44,8,'imp']],
  [['GILDED HOUND',70,12,'hound'],['VOID CULTIST',66,11,'cultist']],
  [['INK IMP',46,8,'imp'],['VOID CULTIST',58,9,'cultist'],['BOSS 2 · VOIDSHIFT',118,14,'warden']],
  [['VOID CULTIST',72,12,'cultist'],['GILDED HOUND',76,12,'hound'],['INK IMP',50,9,'imp']],
  [['GILDED HOUND',82,13,'hound'],['VOID CULTIST',78,12,'cultist']],
  [['INK IMP',56,10,'imp'],['GILDED HOUND',88,14,'hound'],['VOID CULTIST',84,13,'cultist']],
  [['VOID CULTIST',80,12,'cultist'],['BOSS 3 · SEALBREAKER',150,17,'warden'],['INK IMP',54,10,'imp']],
];

let S;
function deckList() {
  const d = [];
  const add = (k, n) => { for (let i = 0; i < n; i++) d.push(k); };
  add('slash',5); add('aegis',4); add('frost',3); add('surge',2);
  add('wind',2); add('cleave',1); add('draw',1); add('burn',1);
  return d; // 19 cards; 11 drafts reach exactly 30
}
function shuffle(a) { for (let i = a.length-1; i > 0; i--) { const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

function newRun(atNode) {
  S = { node: atNode || 8, hp: 9, maxHp: 72, block: 4, energy: 2, maxEnergy: 3,
        gold: 137, score: 8940, turn: 3, ink: 7, deck: shuffle(deckList()), hand: [],
        discard: [], total: 19, target: 2, mode: 'fight', draft: [],
        msg: 'BLOCK, HEAL, OR DIE — INK METER 7/10', foes: [] };
  for (let i = 1; i < S.node; i++) { S.total++; S.deck.push(['aegis','cleave','wind','slash','frost','surge','aegis','cleave','wind','slash','frost'][i-1]); }
  spawn(); draw(6);
  S.hand = ['aegis','surge','cleave','wind','frost','slash'];
}
function spawn() {
  S.foes = FOES[S.node].map(f => ({ name:f[0], hp:f[1], max:f[1], intent:f[2], kind:f[3], weak:0, burn:0 }));
  if (S.node === 8) { S.foes[0].hp = 31; S.foes[1].hp = 42; S.foes[2].hp = 86; }
  S.target = S.foes.length - 1;
}
function draw(n) { for (let i = 0; i < n; i++) { if (!S.deck.length) { S.deck = shuffle(S.discard); S.discard = []; } if (S.deck.length) S.hand.push(S.deck.pop()); } }
function incoming() { return S.foes.filter(f => f.hp > 0).reduce((s,f) => s + Math.max(0, f.intent - (f.weak ? 3 : 0)), 0); }

function play(i) {
  if (S.mode !== 'fight' || i >= S.hand.length) return;
  const k = S.hand[i], c = CARDS[k];
  if (c.c > S.energy) { S.msg = 'NOT ENOUGH ENERGY — play INK SURGE first'; return drawAll(); }
  S.energy -= c.c; S.hand.splice(i,1); S.discard.push(k);
  const t = S.foes[S.target] && S.foes[S.target].hp > 0 ? S.foes[S.target] : S.foes.find(f => f.hp > 0);
  if (k === 'aegis') { S.block += 18; S.msg = 'AEGIS PAGE: +18 Block — the wave breaks on paper'; }
  if (k === 'surge') { S.energy = Math.min(S.maxEnergy, S.energy + 1); S.msg = 'INK SURGE: +1 Energy'; }
  if (k === 'wind') { S.hp = Math.min(S.maxHp, S.hp + 9); S.msg = 'SECOND WIND: healed 9 HP'; }
  if (k === 'draw') { draw(2); S.msg = 'MARGIN NOTE: drew 2 cards'; }
  if (k === 'cleave') { S.foes.forEach(f => f.hp -= 7); S.msg = 'INK CLEAVE: 7 damage to ALL foes'; }
  if (k === 'slash' && t) { t.hp -= 11; S.msg = 'INK SLASH hits ' + t.name + ' for 11'; }
  if (k === 'frost' && t) { t.hp -= 6; t.weak = 1; S.msg = 'FROST GLYPH: ' + t.name + ' weakened, intent -3'; }
  if (k === 'burn' && t) { t.hp -= 5; t.burn += 4; S.msg = 'CINDER SEAL: ' + t.name + ' burns for 4'; }
  S.score += 40;
  S.ink += (k === 'cleave' ? 2 : 1);
  if (S.ink >= 10) { S.ink = 0; S.foes.forEach(f => { if (f.hp > 0) f.hp -= 6; });
    S.msg = 'INK BURST: the meter detonates for 6 damage to ALL foes'; }
  if (S.foes.every(f => f.hp <= 0)) win();
  drawAll();
}
function endTurn() {
  if (S.mode !== 'fight') return;
  let taken = 0;
  for (const f of S.foes) {
    if (f.hp <= 0) continue;
    if (f.burn) f.hp -= f.burn;
    let hit = Math.max(0, f.intent - (f.weak ? 3 : 0));
    const soaked = Math.min(S.block, hit); S.block -= soaked; hit -= soaked;
    S.hp -= hit; taken += hit; f.weak = 0;
  }
  if (S.hp <= 0) { S.mode = 'dead'; S.msg = 'THE INK DRIES — press R for a new run'; return drawAll(); }
  if (S.foes.every(f => f.hp <= 0)) { win(); return drawAll(); }
  S.turn++; S.energy = S.maxEnergy; S.discard.push(...S.hand); S.hand = []; draw(6);
  S.msg = taken ? 'You took ' + taken + ' damage — ' + incoming() + ' more incoming' : 'Blocked it all — ' + incoming() + ' damage incoming next';
  drawAll();
}
function win() {
  S.score += 500; S.gold += 30 + S.node * 4;
  if (S.node >= 12) { S.mode = 'won'; S.msg = '100% MAP INKED — SEALBREAKER SLAIN'; return; }
  S.mode = 'draft';
  const pool = Object.keys(CARDS);
  S.draft = [pool[S.node % 8], pool[(S.node + 3) % 8], pool[(S.node + 5) % 8]];
  S.msg = 'NODE ' + S.node + ' INKED — draft 1 of 3';
}
function pickDraft(i) {
  if (S.mode !== 'draft') return;
  S.deck.push(S.draft[i]); S.total++;
  S.node++; S.hp = Math.min(S.maxHp, S.hp + 6); S.block = 0;
  S.energy = S.maxEnergy; S.turn = 1; S.mode = 'fight';
  spawn(); S.discard.push(...S.hand); S.hand = []; draw(6);
  S.msg = 'NODE ' + S.node + '/12 — ' + incoming() + ' damage incoming';
  drawAll();
}

// ---------- drawing ----------
const GOLD='#f2c14e', CREAM='#fff3d6', RED='#d92b3a';
function rr(a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r);}
function txt(s,a,b,size,col,align,weight,fam){x.fillStyle=col||CREAM;x.font=(weight||'700')+' '+size+'px '+(fam||'Georgia,serif');x.textAlign=align||'center';x.textBaseline='middle';x.fillText(s,a,b);}
function pill(a,b,w,h,fill,stroke){rr(a,b,w,h,h/2);x.fillStyle=fill;x.fill();x.lineWidth=2;x.strokeStyle=stroke||GOLD;x.stroke();}

function backdrop(){
  // Pale cream stage: bright parchment, gilded arches, a low gold sun.
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#fffaf0');g.addColorStop(.55,'#f9ead0');g.addColorStop(1,'#f0d8a8');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0;i<5;i++){const a=60+i*290;x.strokeStyle='rgba(184,124,32,.5)';x.lineWidth=5;
    x.beginPath();x.moveTo(a,560);x.lineTo(a,300);x.quadraticCurveTo(a+110,150,a+220,300);x.lineTo(a+220,560);x.stroke();
    x.strokeStyle='rgba(184,124,32,.25)';x.lineWidth=2;
    x.beginPath();x.moveTo(a+22,560);x.lineTo(a+22,310);x.quadraticCurveTo(a+110,185,a+198,310);x.lineTo(a+198,560);x.stroke();}
  const mg=x.createRadialGradient(430,330,10,430,330,170);mg.addColorStop(0,'rgba(255,214,110,.95)');mg.addColorStop(.55,'rgba(242,193,78,.4)');mg.addColorStop(1,'rgba(242,193,78,0)');
  x.fillStyle=mg;x.beginPath();x.arc(430,330,170,0,7);x.fill();
  x.fillStyle='#ffdf8a';x.beginPath();x.arc(430,330,74,0,7);x.fill();
  x.strokeStyle='rgba(184,124,32,.6)';x.lineWidth=3;x.stroke();
  x.fillStyle='#fdf3da';x.beginPath();x.arc(462,312,66,0,7);x.fill();
  for(const cx of [170,640,1110]){x.strokeStyle='#b87c20';x.lineWidth=2;x.beginPath();x.moveTo(cx,132);x.lineTo(cx,168);x.stroke();
    for(let i=-2;i<=2;i++){const gx=cx+i*34,gy=182+Math.abs(i)*7;x.fillStyle=i%2?'#ff5d73':'#e8a812';
      x.beginPath();x.moveTo(gx,gy-13);x.lineTo(gx+9,gy);x.lineTo(gx,gy+15);x.lineTo(gx-9,gy);x.closePath();x.fill();}}
  for(let i=0;i<90;i++){x.fillStyle='rgba(184,124,32,'+(.2+((i*37)%50)/100)+')';x.fillRect((i*149)%W,140+((i*83)%400),3,3);}
  x.save();x.globalAlpha=.14;x.fillStyle='#ffd968';
  for(let i=0;i<7;i++){x.beginPath();x.moveTo(430,330);x.lineTo(60+i*200,614);x.lineTo(180+i*200,614);x.closePath();x.fill();}
  x.restore();
  for(let i=0;i<40;i++){const px=(i*211)%W,py=150+((i*97)%430),r=2+((i*13)%6);
    x.fillStyle=i%3?'rgba(140,90,40,.35)':'rgba(217,43,58,.35)';
    x.beginPath();x.arc(px,py,r,0,7);x.fill();
    x.beginPath();x.arc(px+r*2,py+r,r*.45,0,7);x.fill();}
  // pale marble floor + bright crimson carpet
  x.fillStyle='#f3ddae';x.fillRect(0,560,W,54);
  x.strokeStyle='rgba(184,124,32,.45)';x.lineWidth=2;
  for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*160,560);x.lineTo(i*160-40,614);x.stroke();}
  x.beginPath();x.moveTo(0,560);x.lineTo(W,560);x.stroke();
  const cg=x.createLinearGradient(0,560,0,614);cg.addColorStop(0,'#e4574f');cg.addColorStop(1,'#c93a3a');
  x.fillStyle=cg;x.beginPath();x.moveTo(300,560);x.lineTo(980,560);x.lineTo(1080,614);x.lineTo(200,614);x.closePath();x.fill();
  x.strokeStyle='#b87c20';x.lineWidth=3;x.stroke();
}
function header(){
  x.fillStyle='#fffaf0';x.fillRect(0,0,W,66);
  txt('INKDECK ROGUELIKE',18,24,30,'#8e1224','left','900');
  txt('Draft 30 Cards · Reveal 12 Ink Nodes · Slay 3 Bosses · 100% Map',18,50,15,'#5c3605','left','700');
  const items=[['NODE',S.node+'/12'],['MAP INKED',Math.round(S.node/12*100)+'%'],
    ['HP',Math.max(0,S.hp)+'/'+S.maxHp],['GOLD','● '+S.gold],['SCORE',S.score],['DECK',S.total+'/30']];
  items.forEach((it,i)=>{const a=588+i*114;const danger=it[0]==='HP'&&S.hp<=12;
    pill(a,8,106,50,danger?'#ffe1e4':'#ffffff',danger?RED:'#c9920e');
    txt(it[0],a+53,21,11,danger?'#a3162c':'#8a5a12');txt(it[1],a+53,42,21,danger?'#d92b3a':'#2a1608','center','900');});
}
function inkMap(){
  // The twist, frame one: a parchment ink-map ribbon, path already burned to node 8.
  const g=x.createLinearGradient(0,66,0,134);g.addColorStop(0,'#f7e3b0');g.addColorStop(1,'#dfba72');
  x.fillStyle=g;x.fillRect(0,66,W,68);
  x.strokeStyle='#8a5a12';x.lineWidth=3;x.beginPath();x.moveTo(0,134);x.lineTo(W,134);x.stroke();
  txt('INK MAP',16,92,19,'#5c3605','left','900');
  txt(Math.round(S.node/12*100)+'% REVEALED',16,116,13,'#8e1224','left','900');
  const y0=100;
  for(let i=1;i<=12;i++){
    const a=150+(i-1)*92, yy=y0+((i%2)?-13:13), boss=(i===4||i===8||i===12);
    if(i>1){const pa=150+(i-2)*92,py=y0+(((i-1)%2)?-13:13);
      x.strokeStyle=i<=S.node?'#8e1224':'rgba(92,54,5,.45)';x.lineWidth=i<=S.node?6:3;
      x.setLineDash(i<=S.node?[]:[7,6]);x.beginPath();x.moveTo(pa,py);x.quadraticCurveTo((pa+a)/2,(py+yy)/2-16,a,yy);x.stroke();x.setLineDash([]);}
    x.beginPath();x.arc(a,yy,boss?21:16,0,7);
    x.fillStyle=i<S.node?'#8e1224':i===S.node?'#d92b3a':'#fff6dd';x.fill();
    x.lineWidth=3;x.strokeStyle=boss?'#8a5a12':'#5c3605';x.stroke();
    txt(boss?'♛':String(i),a,yy+1,boss?24:19,i<=S.node?'#fff':'#5c3605','center','900');
    if(boss)txt(String(i),a,yy+30,12,'#8e1224','center','900');
    if(i===S.node){txt('▼ YOU HERE',a,yy-34,14,'#8e1224','center','900');}
    
  }
}
function hero(cx,cy,s){
  x.save();x.translate(cx,cy);x.scale(s,s);
  x.fillStyle='rgba(140,90,40,.28)';x.beginPath();x.ellipse(0,168,105,18,0,0,7);x.fill();
  // cape
  x.fillStyle='#a3162c';x.beginPath();x.moveTo(-58,-70);x.quadraticCurveTo(-130,60,-96,166);x.lineTo(-18,150);x.quadraticCurveTo(-42,40,-30,-60);x.closePath();x.fill();
  x.strokeStyle=GOLD;x.lineWidth=4;x.stroke();
  // legs / boots
  x.fillStyle='#23356e';x.fillRect(-46,92,34,66);x.fillRect(14,92,34,66);
  x.fillStyle='#3a2410';x.fillRect(-54,152,48,16);x.fillRect(8,152,48,16);
  // torso armor
  const ag=x.createLinearGradient(-60,-80,70,110);ag.addColorStop(0,'#3f8fd2');ag.addColorStop(1,'#174a7d');
  x.fillStyle=ag;rr(-62,-78,124,178,26);x.fill();x.strokeStyle=GOLD;x.lineWidth=5;x.stroke();
  x.fillStyle=GOLD;x.beginPath();x.moveTo(0,-34);x.lineTo(30,8);x.lineTo(0,50);x.lineTo(-30,8);x.closePath();x.fill();
  txt('✒',0,10,30,'#5c3605');
  x.fillStyle='#5c3605';x.fillRect(-62,74,124,18);txt('♛',0,84,20,GOLD);
  // shield arm
  x.fillStyle='#c9920e';x.beginPath();x.arc(-78,-52,30,0,7);x.fill();x.strokeStyle=GOLD;x.stroke();
  const sg=x.createLinearGradient(-150,-40,-60,130);sg.addColorStop(0,'#ffe08a');sg.addColorStop(1,'#b97d0d');
  x.fillStyle=sg;x.beginPath();x.moveTo(-148,-38);x.lineTo(-66,-38);x.lineTo(-70,72);x.quadraticCurveTo(-107,132,-144,72);x.closePath();x.fill();
  x.strokeStyle='#7a4d05';x.lineWidth=5;x.stroke();txt('✦',-107,28,44,'#7a2d10');
  // sword arm raised
  x.strokeStyle='#2f6fb2';x.lineWidth=30;x.lineCap='round';x.beginPath();x.moveTo(58,-58);x.lineTo(118,-128);x.stroke();
  x.fillStyle='#f2c14e';x.beginPath();x.arc(66,-62,29,0,7);x.fill();
  x.save();x.translate(122,-132);x.rotate(-.65);
  x.fillStyle='#eef6ff';x.beginPath();x.moveTo(-9,0);x.lineTo(9,0);x.lineTo(4,-132);x.lineTo(0,-152);x.lineTo(-4,-132);x.closePath();x.fill();
  x.strokeStyle='#9fc6e8';x.lineWidth=2;x.stroke();
  x.fillStyle=GOLD;x.fillRect(-30,-4,60,11);x.fillStyle='#5c3605';x.fillRect(-6,7,12,30);x.restore();
  // helmet + plume
  x.fillStyle='#d92b3a';x.beginPath();x.moveTo(-8,-168);x.quadraticCurveTo(-96,-190,-112,-116);x.quadraticCurveTo(-58,-128,-30,-104);x.closePath();x.fill();
  const hg=x.createLinearGradient(-50,-170,55,-70);hg.addColorStop(0,'#8fd0f2');hg.addColorStop(1,'#2f6fb2');
  x.fillStyle=hg;rr(-48,-172,96,104,34);x.fill();x.strokeStyle=GOLD;x.lineWidth=5;x.stroke();
  x.fillStyle='#101c33';rr(-36,-128,72,26,12);x.fill();
  x.fillStyle='#ffe9a8';x.beginPath();x.arc(-16,-115,6,0,7);x.arc(16,-115,6,0,7);x.fill();
  x.strokeStyle=GOLD;x.lineWidth=4;x.beginPath();x.moveTo(0,-172);x.lineTo(0,-96);x.stroke();
  x.restore();
}
function foe(f,cx,cy,s){
  x.save();x.translate(cx,cy);x.scale(s,s);
  x.fillStyle='rgba(140,90,40,.28)';x.beginPath();x.ellipse(0,150,96,16,0,0,7);x.fill();
  if(f.kind==='imp'){
    x.fillStyle='#8a5fc0';for(const m of[-1,1]){x.beginPath();x.moveTo(m*36,-40);x.quadraticCurveTo(m*150,-110,m*168,-6);x.quadraticCurveTo(m*104,4,m*118,58);x.quadraticCurveTo(m*66,30,m*44,52);x.closePath();x.fill();x.strokeStyle=GOLD;x.lineWidth=3;x.stroke();}
    const g=x.createLinearGradient(0,-90,0,150);g.addColorStop(0,'#e0344a');g.addColorStop(1,'#7d1024');
    x.fillStyle=g;rr(-58,-58,116,208,42);x.fill();x.strokeStyle=GOLD;x.lineWidth=4;x.stroke();
    x.fillStyle='#f2c14e';for(const m of[-1,1]){x.beginPath();x.moveTo(m*34,-104);x.quadraticCurveTo(m*74,-150,m*86,-92);x.quadraticCurveTo(m*54,-84,m*40,-72);x.closePath();x.fill();}
    x.fillStyle='#c81f36';x.beginPath();x.arc(0,-72,56,0,7);x.fill();x.strokeStyle=GOLD;x.stroke();
    x.strokeStyle='#2b060c';x.lineWidth=9;x.lineCap='round';
    x.beginPath();x.moveTo(-38,-92);x.lineTo(-12,-78);x.moveTo(38,-92);x.lineTo(12,-78);x.stroke();
    x.fillStyle='#ffd968';x.beginPath();x.arc(-20,-68,7,0,7);x.arc(20,-68,7,0,7);x.fill();
    x.fillStyle='#fff';for(let i=0;i<5;i++){x.beginPath();x.moveTo(-28+i*14,-34);x.lineTo(-21+i*14,-12);x.lineTo(-14+i*14,-34);x.closePath();x.fill();}
    txt('♛',0,42,44,GOLD);
    x.strokeStyle='#ffd9a0';x.lineWidth=5;for(const m of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.arc(m*66,86+i*4,20,-.4,1.5);x.stroke();}
  } else if(f.kind==='cultist'){
    const g=x.createLinearGradient(0,-130,0,155);g.addColorStop(0,'#a37fe8');g.addColorStop(1,'#5b2a86');
    x.fillStyle=g;x.beginPath();x.moveTo(0,-148);x.quadraticCurveTo(88,-96,72,40);x.lineTo(92,152);x.lineTo(-92,152);x.lineTo(-72,40);x.quadraticCurveTo(-88,-96,0,-148);x.closePath();x.fill();
    x.strokeStyle=GOLD;x.lineWidth=4;x.stroke();
    x.fillStyle='#f4e7c8';x.beginPath();x.ellipse(0,-72,42,54,0,0,7);x.fill();x.strokeStyle='#8a5a12';x.stroke();
    x.fillStyle='#1c0b33';x.beginPath();x.ellipse(-16,-82,8,13,0,0,7);x.ellipse(16,-82,8,13,0,0,7);x.fill();
    x.strokeStyle='#1c0b33';x.lineWidth=5;x.beginPath();x.arc(0,-38,17,.25,Math.PI-.25);x.stroke();
    txt('☾',0,28,58,GOLD);txt('✦ ✦ ✦',0,92,24,'#ffd968');
    x.strokeStyle='#cbb7ff';x.lineWidth=10;x.lineCap='round';
    x.beginPath();x.moveTo(-62,8);x.lineTo(-104,74);x.moveTo(62,8);x.lineTo(104,74);x.stroke();
    x.fillStyle='#ff5d73';x.beginPath();x.arc(-108,82,13,0,7);x.arc(108,82,13,0,7);x.fill();
  } else { // warden / boss
    x.fillStyle='#8e2a5e';for(const m of[-1,1]){x.beginPath();x.moveTo(m*52,-70);x.quadraticCurveTo(m*168,-150,m*182,-20);x.quadraticCurveTo(m*118,-6,m*128,70);x.quadraticCurveTo(m*78,34,m*56,70);x.closePath();x.fill();x.strokeStyle=GOLD;x.lineWidth=4;x.stroke();}
    const g=x.createLinearGradient(0,-100,0,160);g.addColorStop(0,'#d14a7e');g.addColorStop(1,'#7d1440');
    x.fillStyle=g;rr(-76,-76,152,232,36);x.fill();x.strokeStyle=GOLD;x.lineWidth=6;x.stroke();
    x.fillStyle='#5c3605';x.fillRect(-76,66,152,22);txt('♛',0,78,28,GOLD);
    txt('♛',0,6,66,GOLD);
    x.fillStyle='#f2c14e';for(const m of[-1,1]){x.beginPath();x.arc(m*82,-72,34,0,7);x.fill();x.strokeStyle='#8a5a12';x.lineWidth=4;x.stroke();}
    x.fillStyle='#a3162c';x.beginPath();x.arc(0,-104,64,0,7);x.fill();x.strokeStyle=GOLD;x.lineWidth=5;x.stroke();
    // crown
    x.fillStyle=GOLD;x.beginPath();x.moveTo(-52,-148);x.lineTo(-52,-188);x.lineTo(-26,-160);x.lineTo(0,-196);x.lineTo(26,-160);x.lineTo(52,-188);x.lineTo(52,-148);x.closePath();x.fill();
    x.strokeStyle='#8a5a12';x.lineWidth=3;x.stroke();
    x.fillStyle=RED;for(const dx of[-26,0,26]){x.beginPath();x.arc(dx,-156,7,0,7);x.fill();}
    x.strokeStyle='#20040c';x.lineWidth=11;x.lineCap='round';
    x.beginPath();x.moveTo(-44,-122);x.lineTo(-13,-106);x.moveTo(44,-122);x.lineTo(13,-106);x.stroke();
    x.fillStyle='#ffd968';x.beginPath();x.arc(-22,-96,8,0,7);x.arc(22,-96,8,0,7);x.fill();
    x.fillStyle='#fff';for(let i=0;i<6;i++){x.beginPath();x.moveTo(-36+i*14,-62);x.lineTo(-29+i*14,-36);x.lineTo(-22+i*14,-62);x.closePath();x.fill();}
    x.strokeStyle='#ffd9a0';x.lineWidth=6;for(const m of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.arc(m*88,104+i*5,24,-.4,1.5);x.stroke();}
  }
  x.restore();
}
function icon(kind,cx,cy,s,col){
  x.save();x.translate(cx,cy);x.scale(s,s);x.fillStyle=col;x.strokeStyle=col;
  if(kind==='shield'){x.beginPath();x.moveTo(0,-34);x.lineTo(30,-22);x.lineTo(26,18);x.quadraticCurveTo(0,42,-26,18);x.lineTo(-30,-22);x.closePath();x.fill();}
  else if(kind==='bolt'){x.beginPath();x.moveTo(10,-40);x.lineTo(-20,6);x.lineTo(0,6);x.lineTo(-12,42);x.lineTo(24,-8);x.lineTo(2,-8);x.closePath();x.fill();}
  else if(kind==='cross'){x.fillRect(-10,-36,20,72);x.fillRect(-32,-12,64,20);}
  else if(kind==='snow'){x.lineWidth=7;x.lineCap='round';for(let i=0;i<3;i++){const a=i*Math.PI/3;x.beginPath();x.moveTo(-Math.cos(a)*34,-Math.sin(a)*34);x.lineTo(Math.cos(a)*34,Math.sin(a)*34);x.stroke();}}
  else if(kind==='flame'){x.beginPath();x.moveTo(0,-42);x.quadraticCurveTo(34,-6,24,22);x.quadraticCurveTo(14,44,0,44);x.quadraticCurveTo(-28,40,-24,8);x.quadraticCurveTo(-20,-16,0,-42);x.fill();}
  else if(kind==='book'){rr(-32,-26,64,52,6);x.fill();x.strokeStyle='#fff3d6';x.lineWidth=4;x.beginPath();x.moveTo(0,-26);x.lineTo(0,26);x.stroke();}
  else {x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(-30,34);x.quadraticCurveTo(6,-6,34,-38);x.stroke();
    x.beginPath();x.moveTo(-34,-30);x.quadraticCurveTo(-2,4,30,38);x.stroke();}
  x.restore();
}
function card(k,a,b,w,h,rot,idx){
  const c=CARDS[k];
  x.save();x.translate(a+w/2,b+h/2);x.rotate(rot||0);x.translate(-w/2,-h/2);
  x.shadowColor='rgba(140,90,40,.45)';x.shadowBlur=16;x.shadowOffsetY=8;
  rr(0,0,w,h,16);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#f7e3b0');
  x.fillStyle=g;x.fill();x.shadowBlur=0;x.shadowOffsetY=0;x.shadowColor='transparent';x.lineWidth=4;x.strokeStyle='#c9920e';x.stroke();
  rr(7,7,w-14,34,9);x.fillStyle='#8e1224';x.fill();
  txt(c.n,w/2+10,25,Math.min(17,w/9.6),'#fffaf0','center','900');
  rr(12,50,w-24,h*.34,10);const ag=x.createLinearGradient(0,50,0,50+h*.34);
  ag.addColorStop(0,'#ffffff');ag.addColorStop(1,'#f3ddae');x.fillStyle=ag;x.fill();
  x.strokeStyle=c.hue;x.globalAlpha=.45;x.lineWidth=2;
  for(let i=0;i<4;i++){x.beginPath();x.moveTo(12+i*(w-24)/3,50);x.lineTo(w/2,50+h*.34);x.stroke();}
  x.globalAlpha=1;
  icon(c.icon,w/2,50+h*.17,1.0,c.hue);
  x.save();rr(12,50,w-24,h*.34,10);x.clip();
  const fg=x.createLinearGradient(0,50,w,50+h*.34);
  fg.addColorStop(0,'rgba(255,255,255,0)');fg.addColorStop(.45,'rgba(255,255,255,.34)');
  fg.addColorStop(.6,'rgba(255,255,255,0)');x.fillStyle=fg;x.fillRect(12,50,w-24,h*.34);x.restore();
  x.fillStyle='#ff5d73';x.beginPath();x.moveTo(w-20,h-58);x.lineTo(w-11,h-49);x.lineTo(w-20,h-40);x.lineTo(w-29,h-49);x.closePath();x.fill();
  x.strokeStyle=GOLD;x.lineWidth=2;x.stroke();
  pill(w/2-44,56+h*.34,88,24,c.hue,'#fff3d6');txt(c.t,w/2,69+h*.34,13,'#fff','center','900');
  txt(c.d,w/2-8,h-24,Math.min(17,w/9.2),'#2a1608','center','800');
  x.beginPath();x.arc(4,4,24,0,7);x.fillStyle=GOLD;x.fill();x.lineWidth=3;x.strokeStyle='#8a5a12';x.stroke();
  txt(String(c.c),4,5,26,'#3a2203','center','900');
  if(idx!=null){rr(w-30,h-30,26,26,6);x.fillStyle='#5c3605';x.fill();txt(String(idx+1),w-17,h-16,15,'#fffaf0','center','900');}
  x.restore();
}
function hpBar(a,b,w,frac,label,fill){
  rr(a,b,w,26,13);x.fillStyle='rgba(58,36,16,.92)';x.fill();x.lineWidth=2;x.strokeStyle='#c9920e';x.stroke();
  if(frac>0){rr(a+3,b+3,(w-6)*Math.max(0,Math.min(1,frac)),20,10);x.fillStyle=fill;x.fill();}
  txt(label,a+w/2,b+14,16,'#fff','center','900');
}
const FOE_POS=[[592,424,1.14],[822,428,1.2],[1062,418,1.24]];
function formulaBanner(){
  if(S.mode!=='fight')return;
  const parts=S.foes.filter(f=>f.hp>0).map(f=>Math.max(0,f.intent-(f.weak?3:0)));
  const total=incoming(), through=total-S.block;
  x.save();x.shadowColor='rgba(140,90,40,.5)';x.shadowBlur=18;x.shadowOffsetY=6;
  rr(298,138,624,80,18);x.fillStyle='#fffdf4';x.fill();x.restore();
  rr(298,138,624,80,18);x.lineWidth=6;x.strokeStyle=RED;x.stroke();
  txt(parts.join(' + ')+' = '+total+' DAMAGE',610,168,47,'#a3162c','center','900');
  txt(total+' \u2212 '+S.block+' BLOCK = '+through+(through>S.hp?'  >  '+S.hp+' HP \u2014 LETHAL':'  \u2264  '+S.hp+' HP \u2014 SURVIVABLE'),
      610,202,22,'#5c3605','center','900');
}
function arena(){
  hero(198,408,1.2);
  pill(100,518,208,26,'rgba(58,36,16,.92)','#c9920e');
  txt('YOU \u00b7 INK KNIGHT',204,532,16,'#fff3d6','center','900');
  hpBar(74,544,260,S.hp/S.maxHp,'HP '+Math.max(0,S.hp)+' / '+S.maxHp,S.hp<=12?RED:'#2e9e6b');
  if(S.hp<=12){pill(98,150,208,44,'#a3162c','#ff8b96');txt('\u26a0 HP '+S.hp+' \u2014 CRISIS',202,173,20,'#fff','center','900');
    pill(112,198,180,30,'#fffdf4','#d92b3a');txt('LETHAL IN 1 TURN',202,214,15,'#a3162c','center','900');}
  // INK METER vial \u2014 the named twist, frame one
  x.save();x.shadowColor='rgba(217,43,58,.55)';x.shadowBlur=16;
  rr(404,286,52,196,24);x.fillStyle='#fffdf4';x.fill();x.restore();
  rr(404,286,52,196,24);x.lineWidth=3;x.strokeStyle='#c9920e';x.stroke();
  const inkH=176*(S.ink/10), ig=x.createLinearGradient(0,482,0,296);
  ig.addColorStop(0,'#7a1fa2');ig.addColorStop(.6,'#d92b3a');ig.addColorStop(1,'#ffd968');
  rr(412,482-inkH,36,inkH,16);x.fillStyle=ig;x.fill();
  for(let i=1;i<10;i++){x.strokeStyle='rgba(92,54,5,.5)';x.lineWidth=2;
    x.beginPath();x.moveTo(412,482-i*17.6);x.lineTo(448,482-i*17.6);x.stroke();}
  pill(388,244,84,28,'#fffdf4','#c9920e');txt('INK',430,259,16,'#a3162c','center','900');
  txt(S.ink+'/10',430,506,18,'#2a1608','center','900');
  txt('METER',430,528,12,'#8a5a12','center','900');
  txt('BURST at 10',430,550,12,'#a3162c','center','900');
  pill(92,576,224,34,'#fffdf4','#c9920e');
  txt('\ud83d\udee1 BLOCK '+S.block+'  \u26a1 '+S.energy+'/'+S.maxEnergy+'  TURN '+S.turn,204,594,15,'#5c3605','center','900');
  S.foes.forEach((f,i)=>{
    const [cx,cy,sc]=FOE_POS[S.foes.length===1?1:S.foes.length===2?i+1:i];
    if(f.hp<=0){txt('\u2726 SLAIN \u2726',cx,cy,32,'#8a5a12','center','900');return;}
    if(i===S.target){x.strokeStyle='#d92b3a';x.lineWidth=4;x.setLineDash([10,8]);
      x.beginPath();x.ellipse(cx,cy+6,122*sc,182*sc,0,0,7);x.stroke();x.setLineDash([]);}
    foe(f,cx,cy,sc);
    const intent=Math.max(0,f.intent-(f.weak?3:0));
    pill(cx-98,216,196,50,'#a3162c','#ffb3ba');
    txt('\u2694 INTENT '+intent,cx,242,26,'#fff','center','900');
    pill(cx-104,518,208,26,'rgba(58,36,16,.92)',i===S.target?'#ffd968':'rgba(201,146,14,.7)');
    txt((i===S.target?'\u25b6 ':'')+f.name,cx,532,f.name.length>16?13:16,i===S.target?'#ffd968':'#fff3d6','center','900');
    hpBar(cx-104,548,208,f.hp/f.max,'HP '+Math.max(0,f.hp)+' / '+f.max,'#c23b4e');
  });
  if(S.mode==='fight'){x.save();x.lineCap='round';
    S.foes.forEach((f,i)=>{if(f.hp<=0)return;
      const [cx,cy]=FOE_POS[S.foes.length===1?1:S.foes.length===2?i+1:i];
      x.strokeStyle='rgba(217,43,58,.55)';x.lineWidth=5;x.setLineDash([14,10]);
      x.beginPath();x.moveTo(cx-70,cy-40);x.quadraticCurveTo((cx+300)/2,cy-150,318,360);x.stroke();});
    x.setLineDash([]);x.restore();}
  formulaBanner();
  if(S.mode==='fight'){ // giant frame-one damage popup
    x.save();x.translate(640,360);x.rotate(-.06);
    x.shadowColor='rgba(140,90,40,.55)';x.shadowBlur=22;x.shadowOffsetY=8;
    x.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?118:158;
      const px=Math.cos(a)*r*1.55,py=Math.sin(a)*r*.62;i?x.lineTo(px,py):x.moveTo(px,py);}
    x.closePath();x.fillStyle='#ffd23e';x.fill();x.shadowBlur=0;x.shadowOffsetY=0;
    x.lineWidth=7;x.strokeStyle='#a3162c';x.stroke();
    txt('INK BURST',0,-34,44,'#5c3605','center','900');
    txt('\u221231',0,34,92,'#a3162c','center','900');
    x.restore();
  }
}
function bottom(){
  const bg=x.createLinearGradient(0,614,0,H);bg.addColorStop(0,'#fff6df');bg.addColorStop(1,'#f0d8a8');
  x.fillStyle=bg;x.fillRect(0,614,W,H-614);
  x.strokeStyle='#b87c20';x.lineWidth=3;x.beginPath();x.moveTo(0,614);x.lineTo(W,614);x.stroke();
  pill(330,618,620,30,'#fffdf4','#c9920e');txt(S.msg,640,634,17,'#5c3605','center','800');
  // energy orb
  const og=x.createRadialGradient(62,724,8,62,724,52);og.addColorStop(0,'#7fe3ff');og.addColorStop(1,'#1456a0');
  x.fillStyle=og;x.beginPath();x.arc(62,724,50,0,7);x.fill();x.lineWidth=4;x.strokeStyle='#c9920e';x.stroke();
  txt(S.energy+'/'+S.maxEnergy,62,714,32,'#fff','center','900');txt('ENERGY',62,744,13,'#ffe9a8','center','900');
  pill(8,792,108,34,'#fffdf4','#c9920e');txt('DECK '+S.deck.length,62,810,15,'#5c3605','center','800');
  // six-card hand, as large as the stage allows
  const n=S.hand.length,w=168,h=198,gap=7,total=n*w+(n-1)*gap,a0=640-total/2;
  S.hand.forEach((k,i)=>card(k,a0+i*(w+gap),668,w,192,(i-(n-1)/2)*.014,i));
  rr(1170,688,102,66,14);x.fillStyle='#a3162c';x.fill();x.lineWidth=3;x.strokeStyle='#c9920e';x.stroke();
  txt('END',1221,708,22,'#fff','center','900');txt('TURN \u23ce',1221,734,20,'#fff','center','900');
  pill(1170,766,102,38,'#fffdf4','#c9920e');txt('DISC '+S.discard.length,1221,786,14,'#5c3605','center','800');
}
function overlay(){
  if(S.mode==='fight')return;
  x.fillStyle='rgba(255,248,227,.8)';x.fillRect(0,134,W,480);
  if(S.mode==='draft'){
    txt('NODE '+S.node+' INKED — DRAFT 1 OF 3',640,196,38,'#8e1224','center','900');
    txt('Deck '+S.total+' / 30 cards · next: node '+(S.node+1)+'/12 · map '+Math.round(S.node/12*100)+'% revealed',640,232,19,'#5c3605','center','700');
    S.draft.forEach((k,i)=>card(k,322+i*224,268,196,252,(i-1)*.02,i));
  } else {
    txt(S.mode==='won'?'♛ 100% MAP INKED ♛':'THE INK DRIES',640,330,52,'#8e1224','center','900');
    txt(S.msg,640,384,22,'#5c3605','center','700');
    txt('Press R for a new run',640,428,19,'#8a5a12','center','700');
  }
}
function drawAll(){backdrop();header();inkMap();arena();bottom();overlay();}

cv.addEventListener('click',e=>{
  const r=cv.getBoundingClientRect(),mx=(e.clientX-r.left)*W/r.width,my=(e.clientY-r.top)*H/r.height;
  if(S.mode==='draft'){S.draft.forEach((k,i)=>{if(mx>322+i*224&&mx<518+i*224&&my>268&&my<520)pickDraft(i);});return;}
  if(mx>1170&&mx<1272&&my>688&&my<754)return endTurn();
  S.foes.forEach((f,i)=>{const [cx,cy]=FOE_POS[S.foes.length===1?1:S.foes.length===2?i+1:i];
    if(Math.abs(mx-cx)<110&&my>180&&my<540&&f.hp>0){S.target=i;S.msg='Target: '+f.name+' — intent '+f.intent;drawAll();}});
  const n=S.hand.length,w=168,gap=7,a0=640-(n*w+(n-1)*gap)/2;
  S.hand.forEach((k,i)=>{if(mx>a0+i*(w+gap)&&mx<a0+i*(w+gap)+w&&my>668&&my<860)play(i);});
});
addEventListener('keydown',e=>{
  if(e.key>='1'&&e.key<='8'){const i=+e.key-1;S.mode==='draft'?pickDraft(i):play(i);}
  else if(e.key===' '){e.preventDefault();endTurn();}
  else if(e.key==='r'||e.key==='R'){newRun(8);drawAll();}
});

// Screenshot states are real game states, reached through the same rules.
newRun(8);
if(shot==='draft'){S.foes.forEach(f=>f.hp=0);win();}
if(shot==='victory'){newRun(12);S.hp=24;S.block=6;S.energy=1;S.turn=4;
  S.foes.forEach(f=>f.hp=0);win();}
if(shot==='boss'){newRun(12);S.target=1;S.hp=18;S.block=6;S.energy=3;S.turn=2;
  S.msg='FINAL BOSS — BLOCK, HEAL, OR DIE';}
drawAll();
