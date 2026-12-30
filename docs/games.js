'use strict';
let stopGame=()=>{},gameId='';
const gtr=(k,v)=>I18n.t(k,v);
const gameIcons={rps:'hand',fish:'fish',five:'grid',coins:'coin',run:'run',hide:'eye',chase:'mouse',food:'food'};
const gameKeys=Object.keys(gameIcons);
const choices=()=>Object.fromEntries(gameKeys.map(k=>[k,[gtr('games.'+k),gameIcons[k],gtr('games.'+k+'Desc')]]));
function games(){const list=choices();return head(gtr('games.title'))+`<div class="games">${Object.entries(list).map(([k,[name,i,desc]])=>`<button data-game="${k}">${icon(i)}${esc(name)}<small>${esc(desc)}</small></button>`).join('')}</div>`}
function play(key){
 stopGame();gameId=key;
 if(key==='food'){go('feed');return}
 if(key==='hide' && native){act('hide','',300);dismiss();return}
 if(key==='chase' && native){dismiss();act('chase',gtr('games.chaseStart'),25);return}
 const list=choices(),[name,,desc]=list[key];main.innerHTML=head(esc(name),button(gtr('games.back'),'games','back'))+`<section class="gameboard"><h2 id="result">${esc(desc)}</h2><div id="arena"></div><div class="cluster" id="controls"></div><p class="small" id="tips"></p></section>`;
 const area=$('#arena'),ctrl=$('#controls'),title=$('#result'),tips=$('#tips');let closed=false;
 const disposals=[];stopGame=()=>{closed=true;for(const dispose of disposals)dispose();gameId=''};
 const add=(label,fn)=>{let b=document.createElement('button');b.textContent=label;b.onclick=fn;ctrl.appendChild(b);return b};
 const finish=(s,score=1)=>{if(closed)return;stopGame();title.textContent=s;ctrl.replaceChildren();add(gtr('games.again'),()=>play(key));interact(p,'play');record(p,gtr('games.record',{name,result:s}),new Date(),'together');if(score>0)collect(p,key==='fish'?'item:goldFish':'item:medal:'+key);p.scores[key]=Math.max(score,p.scores[key]||0);save();act(score?'talk':'idle',score?gtr('games.talkWin'):gtr('games.talkAgain'))};
 function later(fn,ms){let t=setTimeout(fn,ms);disposals.push(()=>clearTimeout(t))}
 if(key==='rps'){
  let a=0,b=0;const hands=[gtr('games.hand.rock'),gtr('games.hand.scissors'),gtr('games.hand.paper')];area.innerHTML=`<img src="${img('play')}" width="162" alt="${esc(pet.name)}"><p>${esc(gtr('games.rps.you',{name:pet.name}))}</p>`;
  hands.forEach((h,i)=>add(h,()=>{let j=Math.floor(Math.random()*3);if((j-i+3)%3===1)a++;else if(j!==i)b++;title.textContent=gtr('games.rps.youThrew',{h,me:hands[j]});area.querySelector('p').textContent=gtr('games.rps.score',{a,b,name:pet.name});if(a===2||b===2)finish(a>b?gtr('games.rps.win'):gtr('games.rps.lose'),a>b?1:0)}));return
 }
 if(key==='fish'){
  area.innerHTML=`<div class="pond"><div><img src="${img('idle')}" alt="${esc(gtr('games.fish.alt'))}"></div></div>`;
  const ready=performance.now()+1250+Math.random()*2850;title.textContent=gtr('games.fish.wait');later(()=>{title.textContent=gtr('games.fish.bite');area.querySelector('img').src=img('talk')},ready-performance.now());later(()=>finish(gtr('games.fish.gone'),0),ready-performance.now()+1150);add(gtr('games.fish.reel'),()=>{let delta=performance.now()-ready;let ok=delta>=0&&delta<1150;finish(ok?gtr('games.fish.got'):gtr('games.fish.empty'),ok?1:0)});return
 }
 if(key==='hide'){
   let target=Math.floor(Math.random()*6);area.className='games';for(let i=0;i<6;i++){let b=document.createElement('button');b.textContent=gtr('games.hide.shell',{n:i+1});area.append(b);b.onclick=()=>{if(closed)return;if(i===target){b.innerHTML=`<img width="70" src="${img('talk')}" alt="${esc(gtr('games.hide.foundAlt'))}">`;finish(gtr('games.hide.found'))}else{b.disabled=true;b.textContent=gtr('games.hide.empty')}}}return
 }
 let canvas=document.createElement('canvas');canvas.width=key==='five'?420:480;canvas.height=key==='five'?420:290;canvas.tabIndex=0;canvas.setAttribute('aria-label',name);area.append(canvas);let ctx=canvas.getContext('2d');
 const xy=e=>{let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]};
 const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
 if(key==='five'){
  const board=Array.from({length:13},()=>Array(13).fill(0));
  function render(){ctx.fillStyle='#efd19f';ctx.fillRect(0,0,420,420);ctx.strokeStyle='#96673d';for(let j=0;j<13;j++){ctx.beginPath();ctx.moveTo(30+j*30,30);ctx.lineTo(30+j*30,390);ctx.moveTo(30,30+j*30);ctx.lineTo(390,30+j*30);ctx.stroke()}board.forEach((row,y)=>row.forEach((v,x)=>{if(v)dot(30+x*30,30+y*30,13,v===1?'#362a25':'#fffdf7')}))}
  function count(x,y,v){return Math.max(...[[1,0],[0,1],[1,1],[1,-1]].map(([dx,dy])=>{let n=1;for(let step of [1,-1]){let i=step;while(board[y+dy*i]?.[x+dx*i]===v){n++;i+=step}}return n}))}
  render();title.textContent=gtr('games.five.start');canvas.onclick=e=>{let [x,y]=xy(e).map(n=>Math.round(n/30)-1);if(closed||board[y]?.[x]!==0)return;board[y][x]=1;render();if(count(x,y,1)>=5)return finish(gtr('games.five.win'));let best=-1,move;
    board.forEach((r,j)=>r.forEach((v,i)=>{if(v)return;let own=count(i,j,2),other=count(i,j,1);const s=Math.max(own**4*1.1,other**4)+Math.random();if(s>best){best=s;move=[i,j]}}));if(!move)return finish(gtr('games.five.draw'),0);let [i,j]=move;board[j][i]=2;render();if(count(i,j,2)>=5)finish(gtr('games.five.lose'),0)
  };return
 }
 const spr=new Image();spr.src=img('walk');let x=220,y=220,vy=0,tx=200,ty=150,obj=480,coin=80,score=0,duration=25,started=performance.now(),last=started,raf;
 function steer(e){[tx,ty]=xy(e);tx=Math.max(30,Math.min(tx,450));ty=Math.max(30,Math.min(ty,250))}
 const hop=()=>{if(y>=219)vy=-485};canvas.onpointermove=steer;canvas.onpointerdown=e=>{steer(e);hop()};const arrows=e=>{if(['ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='Space')hop();else if(e.code==='ArrowLeft')tx=Math.max(30,tx-52);else if(e.code==='ArrowRight')tx=Math.min(450,tx+52)};
 window.addEventListener('keydown',arrows);disposals.push(()=>{window.removeEventListener('keydown',arrows);cancelAnimationFrame(raf)});
 tips.textContent=gtr(key==='run'?'games.controls.run':key==='coins'?'games.controls.coins':'games.controls.chase');
 function tick(now){if(closed)return;let dt=Math.min(.04,(now-last)/1000);last=now;let t=(now-started)/1000;ctx.fillStyle='#bbdfe3';ctx.fillRect(0,0,480,290);ctx.fillStyle='#e9bd85';ctx.fillRect(0,252,480,38);title.textContent=gtr('games.hud',{n:Math.ceil(duration-t),score});
  if(key==='run'){x=70;vy+=1270*dt;y=Math.min(220,y+vy*dt);obj-=dt*(182+5*t);ctx.fillStyle='#a4432a';ctx.fillRect(obj,214,24,38);if(obj<x+17&&obj+24>x-17&&y>189)return finish(gtr('games.run.hit',{score}),score);if(obj<0){score++;obj=480}}
  else if(key==='coins'){x+=(tx-x)*Math.min(1,14*dt);if(obj>295){obj=-10;coin=26+Math.random()*428}obj+=dt*(147+t*5);dot(coin,obj,13,'#dc8b2a');dot(coin,obj,9,'#ffe278');if(Math.abs(coin-x)<34&&Math.abs(obj-y)<29){score++;obj=300}}
  else{const d=Math.hypot(tx-x,ty-y);if(d<21&&t>1)return finish(gtr('games.chase.caught',{score}),score);let k=Math.min(1,dt*(69+t*6)/(d||1));x+=(tx-x)*k;y+=(ty-y)*k;score=Math.floor(t);dot(tx,ty,8,'#b44729')}
  if(spr.complete&&spr.naturalWidth)ctx.drawImage(spr,x-32,y-32,64,64);if(t>=duration)return finish(gtr('games.timeup',{score}),score);raf=requestAnimationFrame(tick)
 }
 raf=requestAnimationFrame(tick)
}
