
const $=s=>document.querySelector(s),board=$('#board'),info=$('#info');
// Each tile is a 4-bit mask: up 1, right 2, down 4, left 8
const D=[[1,0,-1,4],[2,1,0,8],[4,0,1,1],[8,-1,0,2]];
const END={1:'50 0',2:'100 50',4:'50 100',8:'0 50'};
// The parts on top never rotate, so the light always falls from the same side
const BULB='<circle cx="53" cy="56" r="31" fill="#0007"/><circle cx="50" cy="50" r="30" fill="url(#brass)"/><circle cx="50" cy="50" r="26" stroke="#5d4214" stroke-width="2" stroke-dasharray="3 3"/><circle cx="50" cy="50" r="23" fill="url(#glass)"/><circle class="on" cx="50" cy="50" r="23" fill="url(#hot)"/><path d="M40 62V50M60 62V50" stroke="#666" stroke-width="2"/><path class="fil" d="M40 50q2.5-9 5 0t5 0t5 0t5 0" stroke-width="2.5"/><path d="M33 45a18 18 0 0 1 16-14" stroke="#fff" stroke-width="4" opacity=".75"/><circle cx="62" cy="63" r="3" fill="#fff" opacity=".5"/>';
const BATTERY='<rect x="15" y="36" width="76" height="38" rx="7" fill="#0008"/><rect x="10" y="31" width="73" height="38" rx="7" fill="url(#cell)"/><rect x="57" y="31" width="26" height="38" rx="5" fill="url(#cu)"/><rect x="83" y="42" width="8" height="16" rx="2" fill="url(#metal)"/><text x="34" y="55" fill="#fff" font-size="15" font-weight="700" text-anchor="middle">1.5V</text><text x="70" y="57" fill="#2a1204" font-size="22" font-weight="700" text-anchor="middle">+</text>';
const JOINT='<circle cx="53" cy="55" r="13" fill="#0006"/><circle cx="50" cy="50" r="13" fill="url(#metal)"/><circle cx="50" cy="50" r="5" fill="url(#brass)"/>';
// Three levels per board size, written as columns then rows
const SIZES=['33','34','44','45','55','56','66','67','68'],TOTAL=100;
// One rule set per ten levels: l linked, f fuses, b blackout, w wraparound
// One look per world: background, wires (edge, off, off shine, lit, lit shine), braid, width, lamp shape, glow, socket, tiles
const LOOKS=[
['var(--wood),linear-gradient(#8f5c31,#5c371c)','#2b160a','#874b28','#c58152','#e28a08','#ffd75e','none',17,'','#ffb020','#777','#1d7350','#0d4630'],
['repeating-linear-gradient(90deg,#0000 0 23px,#fff2 23px 24px),repeating-linear-gradient(#0000 0 23px,#fff2 23px 24px),linear-gradient(#123a7a,#0a1f45)','#04122e','#1f4fb5','#5d8bf0','#00a6f0','#b5f4ff','none',17,'M30 30h40v40H30Z','#35d6ff','#39507f','#27457a','#142647'],
['radial-gradient(circle at 50% 100%,#ff6a00aa,#0000 60%),linear-gradient(#2a0c08,#4a1407)','#120806','#3a2b28','#7a5a50','#ff5a00','#ffc14d','7 5',17,'M50 21L79 50 50 79 21 50Z','#ff6a1a','#3b2520','#5a3a34','#2a1714'],
['radial-gradient(#fff9 1px,#0000 2px) 0 0/47px 53px,linear-gradient(#030510,#0b1030)','#15171c','#6c737f','#b4bcc8','#1fbf68','#c4ffda','none',15,'M50 22a28 28 0 1 1-.1 0ZM50 38a12 12 0 1 0 .1 0Z','#3dff8f','#4a505c','#2b303a','#14171d'],
['radial-gradient(circle at 82% 14%,#ffd9a0 0 30px,#ff8a5c55 31px,#0000 70px),radial-gradient(#fff9 1px,#0000 2px) 0 0/41px 43px,linear-gradient(#1b0b3d,#3b1165)','#1a0633','#5a2a9a','#a06ae8','#c21ff0','#ffc8ff','2 7',17,'M50 18l9 21 23 2-17 16 5 23-20-12-20 12 5-23-17-16 23-2Z','#ff5cf0','#3d2460','#46307a','#21153f'],
['radial-gradient(#d8ff6a66 2px,#0000 5px) 0 0/83px 97px,repeating-linear-gradient(90deg,#0000 0 40px,#0005 40px 56px),linear-gradient(#0f2f20,#06150e)','#071a0c','#2e5b2a','#6ea352','#7fb80e','#eaff8a','11 5',16,'M50 20L76 35v30L50 80 24 65V35Z','#c6f432','#2c4a2a','#5a4326','#2e210f'],
['radial-gradient(circle at 50% 20%,#ffdf80 0 44px,#0000 46px),linear-gradient(#f0724a,#b0492f 50%,#7a3b22 51%,#4a2414)','#2e1c05','#8a6a24','#d8b458','#e86a00','#ffe08a','4 3',17,'M50 18L80 72H20Z','#ff9a1f','#7a5a1e','#a8753a','#6b431d'],
['radial-gradient(circle,#0000 5px,#bff6ff66 6px,#0000 8px) 0 0/71px 89px,linear-gradient(#0a93a8,#04304a)','#022b2b','#0e7a78','#46cfc5','#00b89c','#d8fff6','1 8',19,'M50 17C64 35 74 46 74 58a24 24 0 0 1-48 0C26 46 36 35 50 17Z','#2fffd8','#14656b','#146c80','#083946'],
['repeating-linear-gradient(90deg,#0000 0 29px,#ff2bd655 29px 30px),repeating-linear-gradient(#0000 0 29px,#00e5ff55 29px 30px),linear-gradient(#12071f,#12071f)','#05020a','#4a2a55','#8a5a99','#ff2bd6','#ffe0f8','none',11,'M50 78C18 57 22 25 39 25c7 0 11 5 11 10 0-5 4-10 11-10 17 0 21 32-11 53Z','#ff3ccb','#2b1a38','#241635','#100a1a'],
['linear-gradient(115deg,#0000 47%,#bfe6ff88 49%,#0000 51%),linear-gradient(70deg,#0000 68%,#bfe6ff55 69%,#0000 71%),linear-gradient(#1c2340,#454d7d)','#0e1530','#7c6a2e','#d5bd66','#2a8cff','#ffffff','13 4',18,'M58 14L27 55h17l-7 31 36-45H54Z','#6fc2ff','#5a5230','#3b4468','#1c2138']
];
const SKINS=[['World'],['Blueprint','#2266c4','#0d2d63'],['Ruby','#a82a49','#55101f'],['Carbon','#525862','#1b1e23']];
const RULES=['t','l','fv','bt','wv','lbv','fwt','lwv','bwt','lfbvt'];
const WORLDS=['First sparks','Linked wires','Fuses','Blackout','Wraparound','Dark links','Fused loops','Linked loops','Night loops','Overload'];
const TIPS=['Bolted pipes never turn.','Tiles with matching dots turn together.','Arrows are one-way valves. Numbered tiles have only 5 turns.','Blackout: you only see tiles near the power.','Wires wrap around to the opposite side.'];
let W=3,H=3,level=1,done=0,seed=1,src=0,cells=[],turns=[],moves=0,won=false,solution=[],aiming=false,left=[],par=0,wrap=false,dark=false,link=[],init=[],fuse=[],target=-1,valve=[],bolt=[],hist=[],helps=0;
const exact=i=>valve[i]>0||link[i]>=0;
const right=i=>exact(i)?((init[i]+turns[i])%4+4)%4===0:cells[i]===solution[i];
try{done=Math.min(+localStorage.getItem('current-done')||0,TOTAL)}catch(e){}
// Seeded, so each level is the same puzzle every time
const rand=()=>(seed=seed*48271%2147483647)/2147483647;
const rot=m=>(m<<1|m>>3)&15;
const spin=(m,n)=>{for(n=(n%4+4)%4;n--;)m=rot(m);return m};
function next(i,dx,dy){let x=i%W+dx,y=(i/W|0)+dy;if(wrap){x=(x+W)%W;y=(y+H)%H}return x<0||y<0||x>=W||y>=H?-1:y*W+x}
// A random spanning tree guarantees every puzzle can be solved
function tree(){
  for(;;){
    const m=Array(W*H).fill(0),deg=m.slice(),seen=new Set([src]);
    while(seen.size<W*H){
      const edges=[];
      for(const i of seen)if(deg[i]<3)for(const [b,dx,dy,o] of D){const j=next(i,dx,dy);if(j>=0&&!seen.has(j))edges.push([i,j,b,o])}
      if(!edges.length)break;
      const [i,j,b,o]=edges[rand()*edges.length|0];
      m[i]|=b;m[j]|=o;deg[i]++;deg[j]++;seen.add(j);
    }
    if(seen.size===W*H)return m;
  }
}
// For each powered tile: distance from the battery and the side the power enters
function power(){
  const lit=new Map([[src,{d:0,from:0}]]),queue=[src];
  for(const i of queue)for(const [b,dx,dy,o] of D){
    const j=next(i,dx,dy);
    if(j>=0&&!lit.has(j)&&cells[i]&b&&cells[j]&o&&(!valve[j]||spin(valve[j],init[j]+turns[j])===o)){lit.set(j,{d:lit.get(i).d+1,from:o});queue.push(j)}
  }
  return lit;
}
function lamp(){
  const d=level>0?LOOKS[(level-1)/10|0][8]:'';
  if(!d)return BULB;
  return `<circle cx="53" cy="56" r="32" fill="#0007"/><circle class="sock" cx="50" cy="50" r="32"/><circle cx="50" cy="50" r="29" stroke="#fff5" stroke-width="2"/><path class="lens" fill-rule="evenodd" d="${d}"/><path class="lens hot on" fill-rule="evenodd" d="${d}"/><circle class="on" cx="50" cy="52" r="6" fill="#fff"/><circle cx="40" cy="39" r="4" fill="#fff" opacity=".6"/>`;
}
function art(m,i){
  const sides=Object.keys(END).filter(b=>m&b),d=sides.map(b=>'M50 50L'+END[b]).join('');
  const wires=['glow','case','core','mid','shine'].map(c=>`<path class="${c}" d="${d}"/>`).join('')
    +sides.map(b=>`<path class="flow" data-b="${b}" d="M50 50L${END[b]}"/>`).join('');
  const arrow=valve[i]?`<path transform="rotate(${Math.log2(spin(valve[i],init[i]))*90} 50 50)" d="M36 8h28L50 32Z" fill="#fff" stroke="#111" stroke-width="4"/>`:'';
  const top=i===src?BATTERY:sides.length===1?lamp():JOINT;
  return `<svg class="spin sh" viewBox="0 0 100 100" aria-hidden="true"><path d="${d}"/></svg><svg class="spin" viewBox="0 0 100 100" aria-hidden="true">${wires}${arrow}</svg><svg viewBox="0 0 100 100" aria-hidden="true">${top}</svg>`;
}
function update(){
  const lit=power(),tiles=[...board.children];
  const fresh=tiles.map((t,i)=>lit.has(i)&&!t.classList.contains('lit')?lit.get(i).d:Infinity);
  const first=Math.min(...fresh);
  if(moves&&first<Infinity)setTimeout(()=>beep(95,.2,'sawtooth'),150);
  tiles.forEach((t,i)=>{
    const p=lit.get(i);
    // Newly powered tiles light one after another, outward from the battery
    t.style.setProperty('--d',fresh[i]<Infinity?`${150+(fresh[i]-first)*70}ms`:'0ms');
    t.classList.toggle('lit',!!p);
    if(p)for(const f of t.querySelectorAll('.flow'))f.classList.toggle('in',spin(+f.dataset.b,turns[i])===p.from);
    t.setAttribute('aria-label',`Turn row ${(i/W|0)+1}, column ${i%W+1}${p?', powered':''}`);
  });
  won=lit.size===W*H;
  $('#frame').classList.toggle('won',won);
  const count=`${moves} turn${moves===1?'':'s'}`;
  info.textContent=won?`${level>0?`Level ${level} complete`:'Solved'} in ${count}.${level===TOTAL?' You finished every level.':''}`:`${lit.size} of ${W*H} tiles powered after ${count}.`;
  $('#new').hidden=level<0;$('#new').textContent=level>0?(won?(level<TOTAL?'Next level':'All levels'):'Restart level'):(won?'Next puzzle':'New puzzle');
  if(won)celebrate();
  if(won&&level>done){done=level;try{localStorage.setItem('current-done',done)}catch(e){}drawLevels()}
  board.classList.toggle('wrap',wrap);
  tiles.forEach((t,i)=>t.classList.toggle('dark',dark&&!won&&!lit.has(i)&&!D.some(([,dx,dy])=>{const j=next(i,dx,dy);return j>=0&&lit.has(j)})));
  $('#boss').hidden=!(level>0&&level%5===0);$('#hp').style.width=`${100-lit.size*100/(W*H)}%`;
  drawPowers();
  if(aiming)info.textContent='Tap a tile: Surge fixes it and its neighbors.';
}
function start(){
  const world=level>0?(level-1)/10|0:-1,rules=RULES[world]||'',size=level>0?SIZES[Math.max(0,Math.min(8,((level-1)/11|0)-((level-1)%10<2?1:0)))]:level?['44','45','55'][race.round]:'56';
  W=+size[0];H=+size[1];wrap=rules.includes('w');dark=rules.includes('b');theme();seed=level>0?level*99991:level?race.seed+race.round*7919:1+(Math.random()*2e9|0);
  src=(H>>1)*W+(W>>1);
  $('#level').textContent=level>0?`Level ${level}`:level?`Round ${race.round+1}/3`:'Endless';
  valve=[];link=[];turns=Array(W*H).fill(0);solution=tree();cells=solution;
  const flow=power(),shuffle=()=>solution.map((_,i)=>[rand(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const order=shuffle().filter(i=>i!==src);
  link=Array(W*H).fill(-1);fuse=Array(W*H).fill(-1);bolt=[];
  if(rules.includes('l'))for(let k=0;k<=(W*H/10|0);k++){const a=order.pop(),b=order.pop();link[a]=b;link[b]=a}
  if(rules.includes('v'))order.filter(i=>[3,5,6,9,10,12].includes(solution[i])).slice(0,1+(W*H/12|0)).forEach(i=>{valve[i]=flow.get(i).from;order.splice(order.indexOf(i),1)});
  if(rules.includes('t'))order.splice(0,W*H/8|0).forEach(i=>bolt[i]=1);
  if(rules.includes('f'))order.slice(0,W*H/4|0).forEach(i=>fuse[i]=5);
  // Each level asks for a few more turns than the one before
  const goal=level>0?3+Math.round(level*.6):1e9;
  do{
    init=Array(W*H).fill(0);par=0;
    for(const i of shuffle()){
      if(par>=goal)break;
      if(bolt[i]||init[i])continue;
      const k=1+(rand()*3|0),j=link[i],n=exact(i)?4-k:[0,1,2,3].find(t=>spin(solution[i],k+t)===solution[i]);
      if(!n)continue;
      init[i]=k;if(j>=0)init[j]=k;par+=n;
    }
    cells=solution.map((m,i)=>spin(m,init[i]));
  }while(power().size===W*H);
  moves=0;aiming=false;left=save.inv;hist=[];helps=0;
  target=-1;
  if(level%10===1&&TIPS[world])setTimeout(()=>location.hash==='#play'&&toast(TIPS[world]),400);
  $('#win').hidden=true;t0=performance.now();
  if(level>0&&level%5===0)setTimeout(()=>location.hash==='#play'&&toast('⚠ Glitch is here! Tap the flashing tile to block him.'),400);
  board.style.gridTemplateColumns=`repeat(${W},1fr)`;$('#frame').style.setProperty('--ratio',W/H);
  board.replaceChildren(...cells.map((m,i)=>{
    const t=document.createElement('button');
    t.type='button';
    t.innerHTML=art(m,i);
    if(link[i]>=0)t.insertAdjacentHTML('beforeend',`<em class="pair" style="background:hsl(${Math.min(i,link[i])*67} 95% 55%)"></em>`);
    if(fuse[i]>0)t.insertAdjacentHTML('beforeend',`<em>${fuse[i]}</em>`);
    if(bolt[i])t.insertAdjacentHTML('beforeend','<em>🔩</em>');
    if(i!==src&&[1,2,4,8].includes(m))t.className='bulb';
    t.onclick=()=>{
      if(won)return;
      if(i===target)return block();
      if(aiming)return surge(i);
      if(bolt[i])return toast('That pipe is bolted in place.');
      if(fuse[i]===0)return toast('Fuse blown. Use a Hint or restart.');
      if(fuse[i]>0)t.querySelector('em').textContent=--fuse[i];
      hist.push(i);moves++;rotate(i);tick();navigator.vibrate?.(save.vib);spark(t);if(sound)tone(420+Math.random()*200,.12,'triangle',.07,900);
      update();
    };
    return t;
  }));
  update();
}
// Back closes a popup first, then goes back one screen
let depth=0,swap=false;
history.replaceState({d:0},'');
const pops=()=>document.querySelectorAll('.modal:not([hidden])');
const closePops=()=>pops().forEach(m=>m.hidden=true);
function openPop(id){if(!pops().length)history.pushState({d:++depth},'');closePops();$(id).hidden=false}
function closeTop(){if(pops().length){closePops();history.back()}}
function go(h){
  const over=pops().length;closePops();
  if(location.hash==='#'+h){if(over)history.back()}
  else if(over){swap=true;location.replace(location.href.split('#')[0]+'#'+h)}
  else location.hash=h;
}
function home(){closePops();$('#win').hidden=true;if(depth)history.go(-depth);else view()}
const back=()=>{if(depth)history.back();else location.hash=''};
function view(){
  const h=location.hash.slice(1),at=h==='play'?'game':h==='map'?'pick':h==='shop'?'shop':'menu';
  for(const id of ['menu','pick','game','shop'])$('#'+id).hidden=id!==at;
  if(at!=='game')$('#win').hidden=true;
  if(at==='shop')drawShop();
  if(at==='menu')$('#play').textContent=`▶ Play level ${Math.min(done+1,TOTAL)}`;
  document.body.classList.toggle('playing',at==='game');
}
addEventListener('popstate',e=>{if(e.state){depth=e.state.d;closePops()}});
addEventListener('hashchange',()=>{
  if(swap){swap=false;history.replaceState({d:depth},'')}
  else if(history.state)depth=history.state.d;
  else history.replaceState({d:++depth},'');
  view();
});
function drawLevels(){
  $('#levels').replaceChildren(...Array.from({length:TOTAL},(_,k)=>{
    const b=document.createElement('button');
    b.type='button';b.innerHTML=`${k+1}<small>${'★'.repeat(save.stars[k+1]||0)}</small>`;
    b.disabled=k>done;b.className=k<done?'done':'';
    b.setAttribute('aria-label',`Level ${k+1}${k<done?', completed':k>done?', locked':''}`);
    b.onclick=()=>{level=k+1;start();go('play')};
    return b;
  }));
  WORLDS.forEach((n,w)=>$('#levels').children[w*11].before(Object.assign(document.createElement('h3'),{textContent:`World ${w+1}: ${n}`})));
}
document.querySelectorAll('.back').forEach(b=>b.onclick=back);
$('#toMap').onclick=()=>go('map');
$('#endless').onclick=()=>{level=0;start();go('play')};
$('#new').onclick=()=>{
  if(won&&level>0){if(level<TOTAL)level++;else return back()}
  start();
};
$('.logo').innerHTML=[...'CURRENT'].map((c,i)=>`<b style="--h:${[145,48,22,330,270,190,95][i]};--r:${i%2?4:-4}deg">${c}</b>`).join('');
for(let i=0;i<14;i++){const c=document.createElement('i');c.className='bit';c.style.cssText=`left:${Math.random()*97}%;top:${Math.random()*95}%;background:hsl(${i*47} 90% 62%);animation-delay:-${i*.7}s`;$('#menu').append(c)}
let ac,sound=true,wins=0;
const today=new Date().toDateString();
try{sound=localStorage.getItem('current-sound')!=='off';const w=JSON.parse(localStorage.getItem('current-today'));if(w&&w.day===today)wins=w.n}catch(e){}
function beep(f,t=.07,type='sine'){
  if(!sound)return;
  try{
    ac=ac||new AudioContext();
    const o=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime;
    o.type=type;o.frequency.value=f;g.gain.setValueAtTime(type==='sine'?.15:.05,now);g.gain.exponentialRampToValueAtTime(.001,now+t);
    o.connect(g);g.connect(ac.destination);o.start();o.stop(now+t);
  }catch(e){}
}
// A short burst of filtered noise sounds like a mechanical switch
function tick(){
  if(!sound)return;
  try{
    ac=ac||new AudioContext();
    const n=ac.sampleRate*.04|0,buf=ac.createBuffer(1,n,ac.sampleRate),data=buf.getChannelData(0);
    for(let i=0;i<n;i++)data[i]=(Math.random()*2-1)*Math.exp(-i*8/n);
    const s=ac.createBufferSource(),f=ac.createBiquadFilter();
    s.buffer=buf;f.type='bandpass';f.frequency.value=2200;
    s.connect(f);f.connect(ac.destination);s.start();
  }catch(e){}
}
// Abilities: add another one by adding an entry to this list
const ABILITIES=[
  {name:'💡 Hint',uses:3,run(){fix(firstWrong());return true}},
  {name:'🔍 Scan',uses:2,run(){
    const bad=[...board.children].filter((t,i)=>!right(i));
    bad.forEach(t=>t.classList.add('wrong'));
    setTimeout(()=>bad.forEach(t=>t.classList.remove('wrong')),2500);
    return true;
  }},
  {name:'⚡ Surge',uses:1,run(){aiming=!aiming;return false}}
];
function turn(i,n){
  cells[i]=spin(cells[i],n);turns[i]+=n;
  for(const s of board.children[i].querySelectorAll('.spin'))s.style.transform=`rotate(${turns[i]*90}deg)`;
}
function rotate(i){turn(i,1);if(link[i]>=0)turn(link[i],1)}
function fix(i){
  const n=exact(i)?(4-(init[i]+turns[i])%4)%4:[0,1,2,3].find(k=>spin(cells[i],k)===solution[i]);
  for(let k=0;k<n;k++)rotate(i);
}
// Walks outward from the battery, so a hint always extends the live wire
function firstWrong(){
  const queue=[src],seen=new Set(queue);
  for(const i of queue){
    if(!right(i))return i;
    for(const [b,dx,dy] of D){const j=next(i,dx,dy);if(solution[i]&b&&!seen.has(j)){seen.add(j);queue.push(j)}}
  }
}
function surge(i){
  aiming=false;left[2]--;helps++;hist=[];keep();
  for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const j=next(i,dx,dy);if(j>=0)fix(j)}
  beep(90,.3,'sawtooth');navigator.vibrate?.(60);
  update();
}
function drawPowers(){
  $('#powers').replaceChildren(...ABILITIES.map((a,k)=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=`${a.name} ×${left[k]}`;
    b.disabled=won||!left[k]||level<0;
    b.setAttribute('aria-pressed',aiming&&k===2);
    b.onclick=()=>{if(a.run()){left[k]--;helps++;hist=[];aiming=false;keep()}beep(880,.12);update()};
    return b;
  }));
}
// Coins, stars, shop and saved progress
const save={coins:0,inv:[3,2,1],owned:[0],bg:0,stars:{},gift:'',vib:15,music:false,skin:0,wins:0,ach:[],best:[],endless:0,raced:false};
try{Object.assign(save,JSON.parse(localStorage.getItem('current-save')))}catch(e){}
const THEMES=[
  ['World style',0,'var(--wood),linear-gradient(#8f5c31,#5c371c)','overlay'],
  ['Midnight',100,'radial-gradient(circle at 50% 30%,#2b3a7a,#05070f)'],
  ['Ocean',150,'linear-gradient(#0a84a8,#042a40)'],
  ['Sunset',200,'linear-gradient(#e0683c,#4c174f)'],
  ['Neon grid',300,'repeating-linear-gradient(90deg,#0000 0 29px,#ff2bd655 29px 30px),repeating-linear-gradient(#0000 0 29px,#00e5ff55 29px 30px),linear-gradient(#12071f,#12071f)'],
  ['Brushed steel',400,'var(--brush),linear-gradient(135deg,#8d969e,#353b41)','overlay']
];
const coinsText=()=>document.querySelectorAll('.bank').forEach(x=>x.textContent=save.coins);
function keep(){try{localStorage.setItem('current-save',JSON.stringify(save))}catch(e){}coinsText()}
function theme(){
  const world=level>0?(level-1)/10|0:0,[bg,k,k1,k2,g1,g2,dash,cw,,halo,sock,t1,t2]=LOOKS[world];
  const own=save.bg>0&&THEMES[save.bg],[,a,b]=SKINS[save.skin]||[],s=document.documentElement.style;
  const look={'--play-bg':own?own[2]:bg,'--blend':(own?own[3]:world?'':'overlay')||'normal','--k':k,'--k1':k1,'--k2':k2,'--g1':g1,'--g2':g2,'--dash':dash,'--cw':cw,'--halo':halo,'--sock':sock,'--t1':a||t1,'--t2':b||t2};
  for(const v in look)s.setProperty(v,look[v]);
}
// Stars compare your turns with par, the turns this scramble needs
function reward(){
  const stars=Math.max(1,(moves<=par+2?3:moves<=par*2?2:1)-helps),old=save.stars[level]||0;
  const secs=(performance.now()-t0)/1000;record(secs);
  const coins=level>0&&old?5:10*stars+(level>0?level:5);
  if(level>0)save.stars[level]=Math.max(old,stars);
  save.coins+=coins;keep();drawLevels();
  setTimeout(()=>{
    if(!won||location.hash!=='#play')return;
    $('#stars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);
    $('#prize').innerHTML=`+${coins} <i class="coin"></i>`;
    $('#next').textContent=level?(level<TOTAL?'Next level':'All levels'):'Next puzzle';
    check(secs);popupExtras(secs);$('#win').hidden=false;
  },1300);
}
function buy(){keep();theme();drawShop();beep(988,.1);setTimeout(()=>beep(1319,.2),90)}
function item(label,tag,off,act){
  const b=document.createElement('button');
  b.type='button';b.className='item';b.disabled=off;b.onclick=act;
  b.innerHTML=`<span>${label}</span><span>${tag}</span>`;
  return b;
}
const price=n=>`<i class="coin"></i> ${n}`;
function drawShop(){
  $('#goods').replaceChildren(...ABILITIES.map((a,k)=>{
    const cost=[30,40,80][k];
    return item(`${a.name} ×${save.inv[k]}`,price(cost),save.coins<cost,()=>{save.coins-=cost;save.inv[k]++;buy()});
  }));
  $('#themes').replaceChildren(...THEMES.map(([name,cost,css],k)=>{
    const own=save.owned.includes(k);
    return item(`<i class="sw" style="background:${css}"></i>${name}`,own?(save.bg===k?'✓ In use':'Use'):price(cost),!own&&save.coins<cost,()=>{
      if(!own){save.coins-=cost;save.owned.push(k)}
      save.bg=k;buy();
    });
  }));
  // The Android wrapper supplies the ad functions, so this stays hidden until then
  $('#ad').hidden=!window.showRewardedAd;
}
$('#ad').onclick=()=>window.showRewardedAd(()=>{save.coins+=50;buy()});
$('#toShop').onclick=()=>go('shop');
$('#next').onclick=()=>{if(level<0){$('#win').hidden=true;if(race.round<2){race.round++;start()}else startRace();return}if(level&&level%3===0)window.showInterstitial?.();$('#win').hidden=true;$('#new').click()};
$('#home').onclick=home;
$('#gift').hidden=save.gift===today;
$('#gift').onclick=()=>{save.gift=today;save.coins+=50;$('#gift').hidden=true;buy()};
$('#intro').onclick=()=>$('#intro').remove();
setTimeout(()=>$('#intro')?.remove(),2800);
theme();coinsText();
let race={},t0=0,mi=0;
function tone(f,t,type,vol,to){
  try{
    ac=ac||new AudioContext();
    const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;
    o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+t);
    g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.001,n+t);
    o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+t);
  }catch(e){}
}
const TUNE=[262,0,330,392,0,523,440,0,392,330,294,0];
setInterval(()=>{const f=TUNE[mi++%12];if(save.music&&f&&!document.hidden){tone(f/2,.5,'triangle',.05);tone(f,.3,'sine',.02)}},300);
addEventListener('pointerdown',()=>ac?.resume());
function spark(t){for(let k=0;k<8;k++){const p=document.createElement('i');p.className='spark';p.style.cssText=`--x:${Math.cos(k*.8)*45}px;--y:${Math.sin(k*.8)*45}px`;t.append(p);setTimeout(()=>p.remove(),450)}}
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(t.timer);t.timer=setTimeout(()=>t.hidden=true,4000)}
const rank=()=>['Rookie','Electrician','Engineer','Master','Legend'][Math.min(4,save.endless/5|0)];
const ACH=[['First light','Win a puzzle',()=>save.wins>0],['On a roll','Win 10 puzzles',()=>save.wins>9],['Perfectionist','Earn 3 stars',()=>Object.values(save.stars).includes(3)],['Lightning','Solve in under 15 seconds',s=>s<15],['Glitch buster','Beat level 5',()=>done>4],['Grid master','Finish all 100 levels',()=>done>99],['Rival','Finish a race',()=>save.raced],['Collector','Own 3 backgrounds',()=>save.owned.length>2]];
function check(secs){ACH.forEach(([name,,ok],k)=>{if(!save.ach.includes(k)&&ok(secs)){save.ach.push(k);save.coins+=25;toast(`🏆 ${name} unlocked! +25 coins`)}});keep()}
function record(secs){
  save.wins++;
  if(level===0){save.endless++;save.best=[...save.best,secs].sort((a,b)=>a-b).slice(0,5)}
  if(level<0){race.times.push(secs);if(race.round===2)save.raced=true}
}
function popupExtras(secs){
  const h=$('#win h2');h.textContent='Solved!';
  if(level===0)$('#prize').insertAdjacentHTML('beforeend',`<br>${secs.toFixed(1)}s, rank: ${rank()}`);
  if(level===TOTAL)toast('Plot twist: Glitch was your first battery, scared of being replaced. He’s on your team now!');
  if(level>=0)return;
  const r=race.rival,n=race.round;
  h.textContent=r?(secs<r[n]?'You win the round!':'Rival wins the round'):`Round ${n+1} done`;
  $('#stars').textContent=`${secs.toFixed(1)}s${r?` vs ${r[n].toFixed(1)}s`:''}`;
  $('#next').textContent='Next round';
  if(n<2)return;
  const sum=a=>a.reduce((x,y)=>x+y),mine=sum(race.times);
  const code=[race.seed,...race.times.map(t=>Math.round(t*10))].map(x=>x.toString(36)).join('-');
  h.textContent=r?(mine<sum(r)?'You won the race!':'Your rival won'):'Race finished';
  $('#stars').textContent=`Total ${mine.toFixed(1)}s`;
  $('#prize').innerHTML=`Send this code to a friend:<br><b class="code">${code}</b>`;
  $('#next').textContent='New race';
}
function startRace(code){
  const p=(code||'').trim().split('-').map(x=>parseInt(x,36)),ok=p.length===4&&p.every(n=>n>0&&n<2e9);
  if(code!==undefined&&!ok)return toast('That code doesn’t look right');
  race={seed:ok?p[0]:1+(Math.random()*1e9|0),rival:ok?p.slice(1).map(x=>x/10):null,round:0,times:[]};
  level=-1;start();go('play');
}
function skin(){theme()}
function labels(){$('#mus').textContent=save.music?'Music on':'Music off';$('#vib').value=save.vib;$('#skin').textContent=`👕 ${SKINS[save.skin][0]} skin`}
document.querySelectorAll('.gear').forEach(b=>{
  b.innerHTML='<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke-width="4" stroke-dasharray="3.5 3.57"/><circle cx="12" cy="12" r="6" stroke-width="3"/></svg>';
  b.onclick=()=>{openPop('#opts');labels()};
});
document.querySelectorAll('.x').forEach(b=>b.onclick=closeTop);
$('#mus').onclick=()=>{save.music=!save.music;keep();labels()};
$('#vib').oninput=e=>{save.vib=+e.target.value;navigator.vibrate?.(save.vib);keep()};
$('#skin').onclick=()=>{save.skin=(save.skin+1)%SKINS.length;keep();skin();labels()};
$('#shome').onclick=home;
$('#replay').onclick=()=>{if(level<0)return startRace();start();go('play')};
$('#more').onclick=()=>toast('More games from renew studio are coming soon');
$('#reset').onclick=e=>{
  if(!e.target.dataset.sure){e.target.dataset.sure=1;e.target.textContent='Tap again to erase';return}
  try{['current-save','current-done','current-today'].forEach(k=>localStorage.removeItem(k))}catch(x){}
  location.reload();
};
$('#toRace').onclick=()=>openPop('#racebox');
$('#newrace').onclick=()=>startRace();
$('#join').onclick=()=>startRace($('#code').value);
$('#toTrophy').onclick=()=>{
  openPop('#trophy');
  $('#tlist').innerHTML=`<p>Endless rank: <b>${rank()}</b></p><p>Your fastest times:</p><ol>${save.best.map(t=>`<li>${t.toFixed(1)}s</li>`).join('')||'<li>None yet</li>'}</ol>`+ACH.map(([n,d],k)=>`<p>${save.ach.includes(k)?'🏆':'🔒'} <b>${n}</b>: ${d}</p>`).join('');
};
let last=performance.now();
// The clock stops while a menu is open or the app is in the background
setInterval(()=>{const now=performance.now();if(document.hidden||pops().length)t0+=now-last;last=now;if(!won&&location.hash==='#play')$('#time').textContent=`⏱ ${(now-t0)/1000|0}s`},100);
addEventListener('visibilitychange',()=>{if(document.hidden&&location.hash==='#play'&&!won&&!pops().length)openPop('#pause')});
// Boss levels: Glitch aims at a solved tile, and tapping it in time blocks him
const paused=()=>level<1||level%5||won||document.hidden||location.hash!=='#play'||document.querySelector('.modal:not([hidden])');
function block(){board.children[target].classList.remove('target');target=-1;save.coins+=3;keep();$('#taunt').textContent='Blocked! +3 coins';if(sound)tone(900,.15,'square',.08,1500)}
setInterval(()=>{
  if(paused()||target>=0)return;
  const good=cells.map((_,i)=>i).filter(i=>right(i)&&i!==src&&!bolt[i]&&!(fuse[i]>=0));
  if(!good.length)return;
  const i=target=good[Math.random()*good.length|0],t=board.children[i];
  t.classList.add('target');$('#taunt').textContent=['That one is mine!','Watch this wire!','Too slow!'][Math.random()*3|0];
  setTimeout(()=>{
    if(target!==i||board.children[i]!==t)return;
    target=-1;t.classList.remove('target');
    if(paused())return;
    rotate(i);update();if(sound)tone(500,.3,'sawtooth',.07,60);
  },Math.max(1200,2400-level*12));
},6000);
skin();
$('#play').onclick=()=>{level=Math.min(done+1,TOTAL);start();go('play')};
$('#mset').onclick=()=>{openPop('#opts');labels()};
$('#pbtn').onclick=()=>openPop('#pause');
$('#resume').onclick=closeTop;
$('#again').onclick=()=>$('#replay').onclick();
$('#pmap').onclick=()=>go('map');
$('#pset').onclick=$('#mset').onclick;
$('#phome').onclick=home;
$('#undo').onclick=()=>{
  if(won||!hist.length)return;
  const i=hist.pop();turn(i,-1);if(link[i]>=0)turn(link[i],-1);
  if(fuse[i]>=0)board.children[i].querySelector('em').textContent=++fuse[i];
  moves--;tick();update();
};
// Chrome offers its install prompt once the game is on its own web address
let offer;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e});
addEventListener('appinstalled',()=>$('#install').hidden=true);
$('#install').hidden=!!(window.Capacitor||matchMedia('(display-mode: standalone)').matches);
$('#install').onclick=()=>{
  if(offer){offer.prompt();offer=null;return}
  $('#steps').textContent=window.top!==window?'This preview can’t install apps. Put current-web.zip on a web host, open that link in Chrome on your phone, then tap Install app.':'Open Chrome’s ⋮ menu, then tap “Add to Home screen” or “Install app”.';
  openPop('#howinstall');
};
window.Capacitor?.Plugins?.App?.addListener('backButton',()=>{if(pops().length||depth)history.back();else window.Capacitor.Plugins.App.exitApp()});
function show(){$('#snd').textContent=sound?'Sound on':'Sound off';$('#wins').textContent=`Wins today ×${wins}`}
function celebrate(){
  wins++;show();
  try{localStorage.setItem('current-today',JSON.stringify({day:today,n:wins}))}catch(e){}
  if(sound)[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>tone(f,.35,'triangle',.12),i*90));
  reward();
}
$('#snd').onclick=()=>{sound=!sound;show();try{localStorage.setItem('current-sound',sound?'on':'off')}catch(e){}};
level=Math.min(done+1,TOTAL);
drawLevels();start();view();show();
