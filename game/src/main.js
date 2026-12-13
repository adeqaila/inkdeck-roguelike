'use strict';
const cv=document.getElementById('c'),x=cv.getContext('2d');
const W=1280,H=873;
let seed=20261213;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const CARDS=[
 {n:'INK SLASH',c:1,t:'ATK',v:9,d:'Deal 9 damage',col:'#c0392b',icon:'⚔'},
 {n:'PAPER SHIELD',c:1,t:'BLK',v:8,d:'Gain 8 Block',col:'#2471a3',icon:'🛡'},
 {n:'QUILL STORM',c:2,t:'ATK',v:16,d:'Deal 16 damage',col:'#7d3c98',icon:'✒'},
 {n:'MAP REVEAL',c:0,t:'DRW',v:2,d:'Draw 2 cards',col:'#148f77',icon:'🗺'},
 {n:'EMBER INK',c:1,t:'ATK',v:7,d:'7 dmg + 3 Burn',col:'#d35400',icon:'🔥'},
 {n:'IRON PAGE',c:2,t:'BLK',v:15,d:'Gain 15 Block',col:'#566573',icon:'▦'},
 {n:'BOSS BANE',c:3,t:'ATK',v:28,d:'Deal 28 damage',col:'#922b21',icon:'☠'},
 {n:'SECOND WIND',c:1,t:'HEAL',v:6,d:'Heal 6 HP',col:'#229954',icon:'✚'},
 {n:'INK SURGE',c:0,t:'EN',v:1,d:'Gain 1 Energy',col:'#b7950b',icon:'⚡'},
 {n:'FROST GLYPH',c:1,t:'ATK',v:6,d:'6 dmg, enemy Weak',col:'#2e86c1',icon:'❄'}];
const FOES=[['INK IMP',42,'👺'],['PAPER GOLEM',58,'🗿'],['VOID SCRIBE',66,'🧙']];
const BOSSES={4:['BOSS 1 · SEAL WARDEN',96,'👹'],8:['BOSS 2 · VOIDSHIFT',124,'🐉'],12:['BOSS 3 · SEALBREAKER',150,'👑']};
let S;
function newRun(){seed=20261213;S={hp:72,maxhp:72,energy:3,block:0,node:1,nodes:12,ink:8,gold:45,turn:1,score:0,deck:[],hand:[],discard:[],foe:null,burn:0,weak:0,msg:'Play a card — slay the foe, ink the next node!',over:false,draft:null};
 for(let i=0;i<5;i++)S.deck.push(0,1);S.deck.push(3,4,5,7,2,8,9,0,1);shuffle(S.deck);startFight();draw(5);}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=(rnd()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}}
function startFight(){const boss=BOSSES[S.node],f=boss||FOES[(S.node-1)%FOES.length];S.foe={n:f[0],hp:f[1]+S.node*2,max:f[1]+S.node*2,icon:f[2],intent:6+S.node,boss:!!boss};S.burn=0;S.weak=0;if(boss)S.msg='⚠ '+f[0]+' — boss '+((S.node/4)|0)+'/3 at node '+S.node+'/12!';}
function draw(n){for(let i=0;i<n;i++){if(!S.deck.length){S.deck=S.discard;S.discard=[];shuffle(S.deck)}if(S.deck.length&&S.hand.length<8)S.hand.push(S.deck.pop())}}
function play(i){if(S.over||S.draft)return;const id=S.hand[i],c=CARDS[id];if(S.energy<c.c){S.msg='Not enough Energy!';return}
 S.energy-=c.c;S.hand.splice(i,1);S.discard.push(id);
 if(c.t==='ATK'){S.foe.hp-=c.v;S.score+=c.v*10;if(id===4)S.burn+=3;if(id===9)S.weak=2;S.msg=c.n+' hits for '+c.v+'!'}
 if(c.t==='BLK'){S.block+=c.v;S.msg='Block +'+c.v}
 if(c.t==='DRW'){draw(2);S.msg='Drew 2 cards'}
 if(c.t==='HEAL'){S.hp=Math.min(S.maxhp,S.hp+c.v);S.msg='Healed '+c.v+' HP'}
 if(c.t==='EN'){S.energy+=1;S.msg='Energy +1'}
 if(S.foe.hp<=0)winFight();render();}
function winFight(){S.score+=300+S.node*50;S.gold+=18+S.node*2;S.ink=Math.round(S.node/12*100);
 if(S.node>=S.nodes){S.over=true;S.msg='🏆 RUN COMPLETE — 12/12 nodes inked, 100% map!';return}
 S.draft=[(rnd()*10)|0,(rnd()*10)|0,(rnd()*10)|0];S.msg='Victory! Draft 1 of 3 cards (click / keys 1-3)';}
function pickDraft(i){if(!S.draft)return;S.deck.push(S.draft[i]);S.msg='Drafted '+CARDS[S.draft[i]].n+' — deck now '+(S.deck.length+S.hand.length+S.discard.length)+' cards';S.draft=null;S.node++;S.energy=3;S.block=0;S.turn=1;startFight();draw(5);render();}
function endTurn(){if(S.over||S.draft)return;let dmg=S.foe.intent-(S.weak?3:0);if(S.burn){S.foe.hp-=S.burn;S.msg='Burn ticks '+S.burn;if(S.foe.hp<=0){winFight();render();return}}
 const blocked=Math.min(S.block,dmg);S.block-=blocked;S.hp-=dmg-blocked;S.discard.push(...S.hand);S.hand=[];S.energy=3;S.turn++;S.foe.intent=5+((rnd()*8)|0)+S.node;if(S.weak)S.weak--;
 if(S.hp<=0){S.hp=0;S.over=true;S.msg='💀 Run ended at node '+S.node+'/12 — press R to retry'}else S.msg='Enemy hits '+(dmg-blocked)+' (blocked '+blocked+')';draw(5);render();}
function rr(a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function txt(s,a,b,size,col,align,bold){x.fillStyle=col;x.font=(bold?'900 ':'700 ')+size+'px system-ui,sans-serif';x.textAlign=align||'left';x.fillText(s,a,b)}
function bar(a,b,w,h,frac,col,label){x.fillStyle='#00000055';rr(a,b,w,h,8);x.fill();x.fillStyle=col;rr(a,b,Math.max(14,w*Math.max(0,Math.min(1,frac))),h,8);x.fill();txt(label,a+w/2,b+h-5,17,'#fff','center',1)}
function render(){
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#f7e3b0');g.addColorStop(.55,'#eed49a');g.addColorStop(1,'#e2bd76');x.fillStyle=g;x.fillRect(0,0,W,H);
 x.fillStyle='#3b2413';x.fillRect(0,0,W,86);
 txt('INKDECK ROGUELIKE',26,40,38,'#ffd75e','left',1);
 txt('Draft 30 Cards · Reveal 12 Ink Nodes · Slay 3 Bosses',28,70,19,'#fff3d6');
 const hud=[['NODE',S.node+'/12'],['MAP INKED',S.ink+'%'],['HP',S.hp+'/'+S.maxhp],['ENERGY',S.energy+'/3'],['BLOCK',S.block],['GOLD',S.gold],['SCORE',S.score]];
 hud.forEach((h,i)=>{const a=640+i*91;x.fillStyle='#54331a';rr(a,12,84,62,10);x.fill();txt(h[0],a+42,34,13,'#ffcf87','center',1);txt(''+h[1],a+42,64,24,'#fff','center',1)});
 // ink node map strip
 txt('INK MAP',14,118,15,'#5b3413','left',1);
 for(let i=0;i<12;i++){const a=120+i*78,b=112;x.strokeStyle='#8a5a24';x.lineWidth=4;if(i<11){x.beginPath();x.moveTo(a+18,b);x.lineTo(a+78,b);x.stroke()}
  x.fillStyle=i<S.node-1?'#148f77':i===S.node-1?'#c0392b':'#fff8e6';x.beginPath();x.arc(a,b,BOSSES[i+1]?24:17,0,7);x.fill();x.strokeStyle='#5b3413';x.lineWidth=3;x.stroke();
  txt(BOSSES[i+1]?'👑':''+(i+1),a,b+6,16,i<S.node?'#fff':'#5b3413','center',1);if(BOSSES[i+1])txt('BOSS '+((i+1)/4),a,b-28,13,'#922b21','center',1)}
 // arena
 x.fillStyle='#fff3d655';rr(24,140,1232,430,22);x.fill();x.strokeStyle='#8a5a24';x.lineWidth=3;x.stroke();
 // hero big left
 txt('🦸',230,430,230,'#000','center');txt('YOU · INK KNIGHT',230,478,30,'#7b241c','center',1);
 bar(80,492,300,30,S.hp/S.maxhp,'#c0392b','HP '+S.hp+' / '+S.maxhp);
 txt('🛡 BLOCK '+S.block+'    ⚡ ENERGY '+S.energy+'/3',230,552,24,'#5b3413','center',1);
 txt('VS',640,380,64,'#922b21','center',1);txt('TURN '+S.turn,640,425,24,'#5b3413','center',1);
 // foe big right
 txt(S.foe.icon,1010,430,230,'#000','center');txt(S.foe.n,1010,478,30,'#4a235a','center',1);
 bar(860,492,300,30,Math.max(0,S.foe.hp)/S.foe.max,'#7d3c98','ENEMY HP '+Math.max(0,S.foe.hp)+' / '+S.foe.max);
 txt('⚔ INTENT: attacks '+S.foe.intent+(S.burn?'   🔥 BURN '+S.burn:'')+(S.weak?'   ❄ WEAK':'') ,1010,552,23,'#922b21','center',1);
 txt(S.msg,640,605,25,'#3b2413','center',1);
 // hand / draft
 const cards=S.draft||S.hand;
 cards.forEach((id,i)=>{const c=CARDS[id],w=S.draft?250:168,h=205,total=cards.length*(w+14)-14,a=(W-total)/2+i*(w+14),b=632;
  x.fillStyle=S.energy>=c.c||S.draft?'#fffaf0':'#d8cdb8';rr(a,b,w,h,16);x.fill();x.strokeStyle=c.col;x.lineWidth=6;x.stroke();
  x.fillStyle=c.col;rr(a,b,w,46,16);x.fill();txt(c.n,a+w/2,b+32,S.draft?24:19,'#fff','center',1);
  txt(c.icon,a+w/2,b+118,62,'#000','center');txt(c.d,a+w/2,b+158,20,'#3b2413','center',1);
  x.fillStyle='#f39c12';x.beginPath();x.arc(a+26,b+72,21,0,7);x.fill();txt(''+c.c,a+26,b+80,24,'#fff','center',1);
  txt('['+(i+1)+']',a+w-24,b+80,18,'#8a5a24','center',1);});
 // bottom bar
 x.fillStyle='#3b2413';x.fillRect(0,848,W,25);
 txt('DECK '+S.deck.length+' · HAND '+S.hand.length+' · DISCARD '+S.discard.length+' · TOTAL '+(S.deck.length+S.hand.length+S.discard.length)+' / 30 CARDS',24,866,16,'#ffd75e');
 txt(S.draft?'CLICK A CARD TO DRAFT':'CLICK CARD / KEYS 1-8 PLAY · SPACE END TURN · R NEW RUN',1256,866,16,'#fff3d6','right');
}
cv.addEventListener('click',e=>{const r=cv.getBoundingClientRect(),mx=(e.clientX-r.left)*W/r.width,my=(e.clientY-r.top)*H/r.height;
 const cards=S.draft||S.hand,w=S.draft?250:168,total=cards.length*(w+14)-14;
 cards.forEach((id,i)=>{const a=(W-total)/2+i*(w+14);if(mx>a&&mx<a+w&&my>632&&my<837)S.draft?pickDraft(i):play(i)});});
addEventListener('keydown',e=>{if(e.key>='1'&&e.key<='8'){const i=+e.key-1;S.draft?pickDraft(i):play(i)}
 if(e.key===' '){e.preventDefault();endTurn()}if(e.key==='r'||e.key==='R'){newRun();render()}});
newRun();
// demo state for a rich frame one: mid-fight, ink trail started
S.hp=58;S.block=8;S.energy=2;S.foe.hp-=14;S.score=1240;S.ink=8;S.msg='INK SLASH hits for 9! Draft after victory — bosses marked 👑 at nodes 4/8/12';
render();
