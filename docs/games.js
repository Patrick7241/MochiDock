'use strict';
let stopGame=()=>{},gameId='';
const choices={rps:['猜拳','hand','三局两胜'],fish:['海湾钓鱼','fish','看准时机收线'],five:['五子棋','grid','先连五子就赢'],coins:['接金币','coin','左右移动接住金币'],run:['桌面跨栏','run','轻点跳过障碍'],hide:['捉迷藏','eye','找到藏起来的伙伴'],chase:['追鼠标','mouse','看看谁跑得快'],food:['点心铺','food','给伙伴补充体力']};
function games(){return head('一起玩')+`<div class="games">${Object.entries(choices).map(([k,[name,i,desc]])=>`<button data-game="${k}">${icon(i)}${name}<small>${desc}</small></button>`).join('')}</div>`}
function play(key){
 stopGame();gameId=key;
 if(key==='food'){go('feed');return}
 if(key==='hide' && native){act('hide','',300);dismiss();return}
 if(key==='chase' && native){dismiss();act('chase','来追你的鼠标了！',25);return}
 const [name,,desc]=choices[key];main.innerHTML=head(name,button('返回游戏','games','back'))+`<section class="gameboard"><h2 id="result">${desc}</h2><div id="arena"></div><div class="cluster" id="controls"></div><p class="small" id="tips"></p></section>`;
 const area=$('#arena'),ctrl=$('#controls'),title=$('#result'),tips=$('#tips');let closed=false;
 const disposals=[];stopGame=()=>{closed=true;for(const dispose of disposals)dispose();gameId=''};
 const add=(label,fn)=>{let b=document.createElement('button');b.textContent=label;b.onclick=fn;ctrl.appendChild(b);return b};
 const finish=(s,score=1)=>{if(closed)return;stopGame();title.textContent=s;ctrl.replaceChildren();add('再来一次',()=>play(key));interact(p,'play');record(p,`我们一起玩了${name}。${s}`);if(score>0)collect(p,key==='fish'?'金色小鱼':name+'纪念章');p.scores[key]=Math.max(score,p.scores[key]||0);save();act(score?'talk':'idle',score?'下次还要一起玩！':'再来一局嘛。')};
 function later(fn,ms){let t=setTimeout(fn,ms);disposals.push(()=>clearTimeout(t))}
 if(key==='rps'){
  let a=0,b=0;const hands=['石头','剪刀','布'];area.innerHTML=`<img src="${img('play')}" width="162" alt="伙伴"><p>你 0 : 0 ${esc(pet.name)}</p>`;
  hands.forEach((h,i)=>add(h,()=>{let j=Math.floor(Math.random()*3);if((j-i+3)%3===1)a++;else if(j!==i)b++;title.textContent=`你出${h}，我出${hands[j]}`;area.querySelector('p').textContent=`你 ${a} : ${b} ${pet.name}`;if(a===2||b===2)finish(a>b?'你赢啦！':'我赢啦！',a>b?1:0)}));return
 }
 if(key==='fish'){
  area.innerHTML=`<div class="pond"><div><img src="${img('idle')}" alt="等鱼上钩"></div></div>`;
  const ready=performance.now()+1250+Math.random()*2850;title.textContent='等一等，水面还很平静…';later(()=>{title.textContent='咬钩了！快收线！';area.querySelector('img').src=img('talk')},ready-performance.now());later(()=>finish('小鱼游走了。',0),ready-performance.now()+1150);add('收线',()=>{let delta=performance.now()-ready;let ok=delta>=0&&delta<1150;finish(ok?'钓到一条金色小鱼！':'空钩，再等等。',ok?1:0)});return
 }
 if(key==='hide'){
   let target=Math.floor(Math.random()*6);area.className='games';for(let i=0;i<6;i++){let b=document.createElement('button');b.textContent='贝壳 '+(i+1);area.append(b);b.onclick=()=>{if(closed)return;if(i===target){b.innerHTML=`<img width="70" src="${img('talk')}" alt="找到了">`;finish('被你找到啦！')}else{b.disabled=true;b.textContent='空的'}}}return
 }
 let canvas=document.createElement('canvas');canvas.width=key==='five'?420:480;canvas.height=key==='five'?420:290;canvas.tabIndex=0;canvas.setAttribute('aria-label',name);area.append(canvas);let ctx=canvas.getContext('2d');
 const xy=e=>{let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]};
 const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
 if(key==='five'){
  const board=Array.from({length:13},()=>Array(13).fill(0));
  function render(){ctx.fillStyle='#efd19f';ctx.fillRect(0,0,420,420);ctx.strokeStyle='#96673d';for(let j=0;j<13;j++){ctx.beginPath();ctx.moveTo(30+j*30,30);ctx.lineTo(30+j*30,390);ctx.moveTo(30,30+j*30);ctx.lineTo(390,30+j*30);ctx.stroke()}board.forEach((row,y)=>row.forEach((v,x)=>{if(v)dot(30+x*30,30+y*30,13,v===1?'#362a25':'#fffdf7')}))}
  function count(x,y,v){return Math.max(...[[1,0],[0,1],[1,1],[1,-1]].map(([dx,dy])=>{let n=1;for(let step of [1,-1]){let i=step;while(board[y+dy*i]?.[x+dx*i]===v){n++;i+=step}}return n}))}
  render();title.textContent='你执黑先行，点击交叉点落子';canvas.onclick=e=>{let [x,y]=xy(e).map(n=>Math.round(n/30)-1);if(closed||board[y]?.[x]!==0)return;board[y][x]=1;render();if(count(x,y,1)>=5)return finish('五子连珠，你赢啦！');let best=-1,move;
    board.forEach((r,j)=>r.forEach((v,i)=>{if(v)return;let own=count(i,j,2),other=count(i,j,1);const s=Math.max(own**4*1.1,other**4)+Math.random();if(s>best){best=s;move=[i,j]}}));if(!move)return finish('打平啦。',0);let [i,j]=move;board[j][i]=2;render();if(count(i,j,2)>=5)finish('我先连成五个了。',0)
  };return
 }
 const spr=new Image();spr.src=img('walk');let x=220,y=220,vy=0,tx=200,ty=150,obj=480,coin=80,score=0,duration=25,started=performance.now(),last=started,raf;
 function steer(e){[tx,ty]=xy(e);tx=Math.max(30,Math.min(tx,450));ty=Math.max(30,Math.min(ty,250))}
 const hop=()=>{if(y>=219)vy=-485};canvas.onpointermove=steer;canvas.onpointerdown=e=>{steer(e);hop()};const arrows=e=>{if(['ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();if(e.code==='Space')hop();else if(e.code==='ArrowLeft')tx=Math.max(30,tx-52);else if(e.code==='ArrowRight')tx=Math.min(450,tx+52)};
 window.addEventListener('keydown',arrows);disposals.push(()=>{window.removeEventListener('keydown',arrows);cancelAnimationFrame(raf)});
 tips.textContent=key==='run'?'点击画面或按空格跳跃':key==='coins'?'移动鼠标、触摸或使用左右键':'移动鼠标，别让伙伴碰到圆点';
 function tick(now){if(closed)return;let dt=Math.min(.04,(now-last)/1000);last=now;let t=(now-started)/1000;ctx.fillStyle='#bbdfe3';ctx.fillRect(0,0,480,290);ctx.fillStyle='#e9bd85';ctx.fillRect(0,252,480,38);title.textContent=`剩余 ${Math.ceil(duration-t)} 秒  ·  得分 ${score}`;
  if(key==='run'){x=70;vy+=1270*dt;y=Math.min(220,y+vy*dt);obj-=dt*(182+5*t);ctx.fillStyle='#a4432a';ctx.fillRect(obj,214,24,38);if(obj<x+17&&obj+24>x-17&&y>189)return finish('撞到路障了，跨过 '+score+' 个。',score);if(obj<0){score++;obj=480}}
  else if(key==='coins'){x+=(tx-x)*Math.min(1,14*dt);if(obj>295){obj=-10;coin=26+Math.random()*428}obj+=dt*(147+t*5);dot(coin,obj,13,'#dc8b2a');dot(coin,obj,9,'#ffe278');if(Math.abs(coin-x)<34&&Math.abs(obj-y)<29){score++;obj=300}}
  else{const d=Math.hypot(tx-x,ty-y);if(d<21&&t>1)return finish('抓到你了！坚持了 '+score+' 秒。',score);let k=Math.min(1,dt*(69+t*6)/(d||1));x+=(tx-x)*k;y+=(ty-y)*k;score=Math.floor(t);dot(tx,ty,8,'#b44729')}
  if(spr.complete&&spr.naturalWidth)ctx.drawImage(spr,x-32,y-32,64,64);if(t>=duration)return finish('时间到，得分 '+score+'！',score);raf=requestAnimationFrame(tick)
 }
 raf=requestAnimationFrame(tick)
}
