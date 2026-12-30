'use strict';
const $=s=>document.querySelector(s),main=$('main'),modal=$('#modal');
const native=!!window.webkit?.messageHandlers?.mochi,post=(kind,data={})=>{if(native)window.webkit.messageHandlers.mochi.postMessage({kind,...data})};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const paths={folder:'M2 6Q2 4 4 4H9L12 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18ZM2 10H22',paw:'M12 10C9 10 8 14 5 16C1 21 7 23 12 21C17 23 23 21 19 16C16 14 15 10 12 10M3 7a2 3 0 1 0 .1 0M9 2a2 3 0 1 0 .1 0M15 2a2 3 0 1 0 .1 0M21 7a2 3 0 1 0 .1 0',chat:'M5 4H19Q22 4 22 7V15Q22 18 19 18H10L5 22V18Q2 18 2 15V7Q2 4 5 4ZM7 10H17M7 14H13',games:'M9 6H15Q19 5 20 10L22 17Q22 22 17 18L15 16H9L7 18Q2 22 2 17L4 10Q5 5 9 6M6 11H10M8 9V13M16 10H16.2M18 12H18.2',notes:'M5 3H20V21H5Q3 21 3 19V5Q3 3 5 3M8 3V21M12 8H17M12 12H15',memory:'M12 21C10 19 2 14 2 8A5 5 0 0 1 12 7A5 5 0 0 1 22 8C22 14 14 19 12 21Z',pets:'M5 18Q1 15 4 9V3L9 6H15L20 3V9Q23 15 19 18Q12 23 5 18ZM8 12V13M16 12V13M11 16H13',settings:'M4 6H9M13 6H20M4 12H13M17 12H20M4 18H6M10 18H20M9 4H13V8H9ZM13 10H17V14H13ZM6 16H10V20H6Z',food:'M3 12H21Q21 21 12 21Q3 21 3 12ZM5 12Q5 6 11 7Q15 1 19 12M15 7L20 2',sleep:'M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15Z',camera:'M3 6H8L10 3H14L16 6H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',fish:'M3 12Q10 2 17 10L22 7V17L17 14Q10 22 3 12ZM8 11V12',hand:'M6 12V6Q7 3 9 6V10V4Q11 1 12 4V10V5Q14 2 15 5V11V7Q18 5 18 8V15Q16 24 9 20L3 12Q3 10 6 12Z',mouse:'M5 9A7 7 0 0 1 19 9V15A7 7 0 0 1 5 15ZM12 6V10',coin:'M21 12A9 9 0 1 0 3 12A9 9 0 1 0 21 12ZM10 9H14V15H10Z',eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 0 9 12A3 3 0 1 0 15 12',run:'M17 4a2 2 0 1 0 .1 0M4 11L9 7L14 9L17 13L21 12M14 9L10 14L15 16L13 21M10 14L7 19H2',grid:'M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21',back:'M20 12H4L10 6M4 12L10 18',add:'M12 4V20M4 12H20',send:'M3 3L22 12L3 21L6 12ZM6 12H22',mic:'M9 5A3 3 0 0 1 15 5V11A3 3 0 0 1 9 11ZM5 10A7 7 0 0 0 19 10M12 17V22',music:'M9 17V6L20 3V15M9 17A3 3 0 1 0 3 17A3 3 0 1 0 9 17M20 15A3 3 0 1 0 14 15A3 3 0 1 0 20 15',agent:'M12 3V6M7 6H17Q20 6 20 9V17Q20 20 17 20H7Q4 20 4 17V9Q4 6 7 6ZM8 12V13M16 12V13M9 16H15'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"></path></svg>`;
const pages={menu:menuView,chat,games,tasks:tasksView,notes,memory,pets:rosterView,settings,feed,status:statusView};
const button=(label,action,i='',css='')=>`<button class="${css}" data-action="${action}">${i?icon(i):''}${label}</button>`;
const head=(title,tools='')=>`<div class="head"><h1>${title}</h1><div class="cluster">${tools}<button class="close" aria-label="收起" data-action="close">×</button></div></div>`;
let state,p,pet,pets,cfg={},page='',pose='idle',shot='',draft='',pending='',waiting=false,question='',recording=false,mode,weather='',preview=null,lastActivity=Date.now(),autoAt=Date.now(),noticeTimer,poseTimer,localTimer,lastApp='',lastWeather=0,prevBattery=100,agentQueue=[],agentTimer,agentNext=0,petHidden=false,agentBusy='',agentSetupBusy='';
const img=(k,who=pet)=>who.images[k]||who.images.idle;
const save=()=>{if(native)post('save',{state});else try{localStorage.setItem('mochi-demo',JSON.stringify(state))}catch{toast('浏览器未保存试用记录。')}};
function toast(s){let el=$('#toast');el.hidden=false;el.textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.hidden=true,4200)}
const lifeLists=['events','memory','history','shelf','photos'];
function cleanLife(raw){
 const out={...newLife()};
 for(const k in raw)out[k]=raw[k];
 for(const k of lifeLists)out[k]=Array.isArray(out[k])?[...out[k]]:[];
 out.events=out.events.filter(e=>e&&typeof e==='object'&&!Array.isArray(e));
 out.memory=out.memory.filter(m=>typeof m==='string');
 out.history=out.history.filter(m=>m&&typeof m==='object'&&!Array.isArray(m));
 out.shelf=out.shelf.filter(s=>typeof s==='string');
 out.photos=out.photos.filter(q=>q&&typeof q==='object'&&!Array.isArray(q)&&typeof q.pose==='string');
 out.scores=out.scores&&typeof out.scores==='object'&&!Array.isArray(out.scores)?{...out.scores}:{};
 return out;
}
function boot(data){
 // WebKit 桥接会把同一份数据里的空数组映射成同一个 JS 数组，
 // 这里先深拷贝再逐条整理，避免 events/memory/photos 互相串数据。
 let saved={};try{saved=JSON.parse(JSON.stringify(data.state??{}))}catch{saved={}}
 state={lives:{},prefs:{mode:'安静',size:146},...saved};
 if(!state.lives||typeof state.lives!=='object')state.lives={};
 setRoster(data);applyPrefs();save();
 if(state.prefs.weather)askWeather();
 if(native)post('smoke');else {document.body.className='demo';go('menu')}
}
function setRoster(data){
 pets=data.pets;pet=pets.find(t=>t.id===data.id)||pets[0];state.active=pet.id;p=state.lives[pet.id]=cleanLife(state.lives[pet.id]||{});pass(p);
 if(!p.events.length)record(p,`我叫${pet.name}。今天第一次和你在桌面见面。`);
 if(p.sleeping&&p.energy>=90)p.sleeping=false;
 autoAt=nextMoment(state.prefs.mode,true);lastActivity=Date.now();
 pose=p.sleeping?'sleep':'idle';if(p.sleeping)post('act',{text:'sleep',seconds:120});
}
function applyPrefs(){mode=state.prefs.mode;post('prefs',{size:state.prefs.size,quiet:mode!=='陪伴'})}
function closeView(){
 stopGame();gameId='';recording=false;shot='';preview=null;page='';if(modal.open)modal.close();main.replaceChildren();$('#toast').hidden=true;if(agentQueue.length)scheduleAgentSpeech(250)
}
function dismiss(){closeView();if(native)post('minimize');else go('menu')}
function go(k){
 if(!Object.hasOwn(pages,k))return;
 if(k==='chat'&&waiting)k='menu';
 if(page==='chat'&&k!=='chat'){if(recording)post('endMic');recording=false;shot='';post('unshot')}
 if(modal.open)modal.close();stopGame();gameId='';page=k;if(k==='tasks')agentSeen();if(k==='settings'&&native)post('agentScan');render();main.scrollTop=0;
}
function render(){
 if(!page)return;
 main.className=page==='chat'?'compose':'';main.innerHTML=pages[page]();post('layout',{text:page});
 if(page==='chat'){showShot();$('#input').focus()}
}
function menuView(){
 const actions=[[waiting?'cancelChat':'chat',waiting?'停止':'聊天','chat'],['feed','投喂','food'],['games','游戏','games'],['tasks','Agent','agent'],['status','状态','paw'],['memory','记忆','memory'],['notes','日记','notes'],['pets','换角色','pets'],['settings','设置','settings']];
 const controls=native?`<div class="pet-controls">${button(mode==='安静'?'更多陪伴':'安静模式','quiet','sleep')}${button('隐藏','hidePet','eye')}${button('退出桌宠','quitPet','','red')}</div>`:'';
 const tools=(p.history.length?button('上次回复','replay','','ghost'):'')+(native?button('生活文件夹','folder','folder','folder'):'');
 return head(esc(pet.name),tools)+`<div class="tiles">${actions.map(([k,label,i])=>button(label,k,i)).join('')}</div>${controls}`
}
function statusView(){return head('此刻的我',button('留影','photo','camera'))+meters()+`<div class="cluster">${button(p.sleeping?'叫醒':'睡觉','sleep','sleep')+button('跳舞','dance','music')+button('读书','read','notes')+button('画画','draw')}</div>`}
function meters(){return Object.entries(stats).map(([k,v])=>`<div class="meter">${v}<div><i style="width:${Math.round(p[k])}%"></i></div><b>${Math.round(p[k])}</b></div>`).join('')}
function bubble(line,marks){if(native)post('bubble',{text:line,...(marks?.length?{marks}:{})});else toast(line)}
function act(key,line='',seconds=5,marks){
 clearTimeout(poseTimer);pose=key;post('act',{text:key,seconds});if(line)bubble(line,marks);
 poseTimer=setTimeout(()=>{pose=p.sleeping?'sleep':'idle'},seconds*1000)
}
function doAction(action,line){dismiss();interact(p,action);record(p,line);act(action,line,action==='sleep'?120:6);save()}
function pop(html,yes,confirm='确定',cancel='取消',onCancel=()=>{}){
 modal.innerHTML=html+`<div class="row"><button id="cancel">${cancel}</button>${yes?`<button class="solid" id="confirm">${confirm}</button>`:''}</div>`;modal.oncancel=onCancel;$('#cancel').onclick=()=>{modal.close();onCancel()};if(yes)$('#confirm').onclick=()=>{modal.close();yes()};modal.showModal()
}
function feed(){return head('投喂',`<small>饱腹 ${Math.round(p.food)} / 100</small>`)+`<div class="games snacks">${['芝士汉堡','黄油饼干','小鱼干','草莓牛奶'].map(x=>button(x,'snack:'+x)).join('')}</div>`}
function snap(){p.photos=[{at:new Date().toLocaleString('zh-CN'),pose},...p.photos].slice(0,18);record(p,'在桌面留下了一张纪念照。');save();toast('已保存到日记的照片墙。')}
function notes(){return head('日记',button('照片墙','photos','camera')+button('收藏柜','shelf','memory'))+`<p class="intro">${esc(pet.name)}的本地生活记录 · 每天自动整理</p>`+diary(p).map(({d,rows,body})=>`<article class="card"><div class="row"><h2>${d}</h2>${button('删除','day:'+d,'','ghost red')}</div><p>${esc(body)}</p><details><summary>这一天的 ${rows.length} 件事</summary>${rows.map(e=>`<p class="small entry">${e.h}　${esc(e.body)}</p>`).join('')}</details></article>`).join('')}
function memory(){return head('我们的记忆',button('添加记忆','add','add','solid'))+`<p class="intro">对话里说「记住：我喜欢…」就能保存。发消息时，最近 12 条记忆会随上下文发送给你配置的模型。</p>`+(p.memory.length?p.memory.map((m,i)=>`<article class="card row listentry"><p class="grow">${esc(typeof m==='string'?m:'')}</p>${button('编辑','edit:'+i)}${button('删除','forget:'+i,'','red')}</article>`).join(''):`<div class="empty"><img src="${img('read')}" alt="">我该记住关于你的什么事？</div>`)}
function edit(i){pop(`<h2>记住这件事</h2><textarea id="memo" maxlength="240" rows="4">${esc(typeof p.memory[i]==='string'?p.memory[i]:'')}</textarea>`,()=>{let value=$('#memo').value.trim();if(!value)return;if(i>=0)p.memory[i]=value;else remember(p,value);save();render()},'保存');$('#memo').focus()}
function rosterView(){return head('换角色',native?button('导出示例','example')+button('导入','import','add','solid'):'<small>浏览器试用 · 导入请使用 Mac 版</small>')+`<div class="petgrid">${pets.map(q=>`<article class="card petcard ${pet.id===q.id?'chosen':''}"><img src="${img('idle',q)}" alt="${esc(q.name)}"><h3>${esc(q.name)}</h3><p class="small">${esc(q.personality)}</p>${pet.id===q.id?'<span class="pill">正在陪你</span>':button('换成它','choose:'+q.id)}${!['star','cat',pet.id].includes(q.id)?button('移除','remove:'+q.id,'','ghost red'):''}</article>`).join('')}</div><div class="card"><h3>制作自己的伙伴</h3><p class="intro">在文件夹里放入 pet.json 和透明的 idle.png 就可以导入。走路、睡觉、说话等姿势可选，连续帧请按 walk.png、walk-2.png 顺序命名。</p></div>`}
const agentNames={claude:'Claude Code',codex:'Codex',qoder:'Qoder',siada:'Siada',hermes:'Hermes',test:'测试通知',mochi:'MochiDock'};
const agentColors={claude:'#b45309',codex:'#0f766e',qoder:'#2563eb',siada:'#be185d',hermes:'#7c3aed',test:'#6b625c',mochi:'#8a5a2b'};
const agentPalette=['#b45309','#0f766e','#2563eb','#7c3aed','#be185d','#4d7c0f','#0e7490','#a16207'];
const agentName=a=>agentNames[a]||a;
function agentColor(a){
 if(agentColors[a])return agentColors[a];
 let h=0;for(const c of String(a||''))h=(h*31+c.codePointAt(0))>>>0;
 return agentPalette[h%agentPalette.length];
}
const agentTaskLimit=50;
const agentTasks=()=>state.agents?.tasks||[];
const agentUnseen=()=>agentTasks().filter(t=>!t.seen).length;
const agentBadge=()=>post('badge',{count:native?agentUnseen():0});
const agentEvents={done:'完成',error:'出错','needs-input':'需要你',info:'消息'};
const clip=(s,n)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};
function agentSeen(){const list=agentTasks();if(!list.some(t=>!t.seen))return;const ids=new Set(list.filter(t=>!t.seen).map(t=>t.id));list.forEach(t=>t.seen=true);agentQueue=agentQueue.filter(id=>!ids.has(id));save();agentBadge()}
function onAgentEvents(events){
 state.agents??={tasks:[]};
 const list=state.agents.tasks,now=Date.now();
 for(const e of events||[]){
  if(!e||typeof e.agent!=='string'||typeof e.event!=='string')continue;
  const at=Math.round((Number(e.at)||now/1000)*1000),session=String(e.session||''),message=String(e.message||'');
  if(list.some(t=>t.agent===e.agent&&t.event===e.event&&t.session===session&&t.message===message&&Math.abs(t.at-at)<3000))continue;
  const task={id:String(e.id||now+'-'+Math.random().toString(36).slice(2)),agent:e.agent,event:e.event,session,title:String(e.title||'').slice(0,80),message:message.slice(0,300),cwd:String(e.cwd||''),at,seen:page==='tasks',thread:[]};
  list.unshift(task);
  if(task.event!=='info'&&!task.seen)agentQueue.push(task.id);
 }
 state.agents.tasks=list.slice(0,agentTaskLimit);
 save();agentBadge();
 if(page==='tasks')render();
 if(agentQueue.length)scheduleAgentSpeech(900);
}
function scheduleAgentSpeech(delay=900){clearTimeout(agentTimer);agentTimer=setTimeout(flushAgentSpeech,delay)}
function flushAgentSpeech(){
 agentTimer=null;
 const tasks=agentTasks();
 agentQueue=agentQueue.filter(id=>tasks.some(t=>t.id===id));
 if(!agentQueue.length||!native||petHidden)return;
 const wait=agentNext-Date.now();
 if(wait>0){agentTimer=setTimeout(flushAgentSpeech,Math.min(wait,4000));return}
 if(page||waiting||gameId){agentTimer=setTimeout(flushAgentSpeech,2500);return}
 const pending=agentQueue.map(id=>tasks.find(t=>t.id===id)).filter(Boolean);
 agentQueue=[];
 const urgent=pending.find(t=>t.event==='needs-input'),errors=pending.filter(t=>t.event==='error');
 let line='',marks=[];
 const addAgent=agent=>{const name=agentName(agent);marks.push({at:line.length,length:name.length,color:agentColor(agent)});line+=name};
 if(urgent){
  const msg=clip(urgent.message,30);
  addAgent(urgent.agent);line+=` 在等你${msg?'：'+msg:'，需要确认一下。'}`;
 }else if(pending.length===1){
  const t=pending[0],msg=clip(t.message,34);
  if(t.agent==='test')line=msg||'测试通知收到啦。';
  else if(t.event==='error'){addAgent(t.agent);line+=` 出错了${msg?'：'+msg:'，请看看终端。'}`}
  else{addAgent(t.agent);line+=` 完成啦${msg?'：'+msg:''}`}
 }else{
  const counts=new Map();for(const t of pending)counts.set(t.agent,(counts.get(t.agent)||0)+1);
  if(errors.length)line=`${pending.length} 个 Agent 任务有结果了，其中 ${errors.length} 个出错。`;
  else{
   line=`${pending.length} 个 Agent 任务完成了：`;
   [...counts.entries()].slice(0,3).forEach(([agent,c],i)=>{if(i)line+='、';addAgent(agent);if(c>1)line+=` ×${c}`});
   if(counts.size>3)line+=' 等';
   line+='。';
  }
 }
 const seconds=Math.max(8,Math.min(14,5+line.length/6));
 interact(p,'talk');record(p,clip(line,90));act('talk',line,seconds,marks);save();
 agentNext=Date.now()+Math.min(16000,Math.max(9000,line.length*260));
 if(agentQueue.length)scheduleAgentSpeech(agentNext-Date.now());
}
function openReply(id){
 const t=agentTasks().find(x=>x.id===id);if(!t)return;
 if(!['claude','siada','hermes'].includes(t.agent)){toast('这个 Agent 暂不支持从桌宠回复，请在终端继续。');return}
 if(t.agent!=='siada'&&!t.session){toast('这条通知没有会话编号，请在终端继续。');return}
 if(agentBusy){toast('上一条回复还在等待回应。');return}
 pop(`<h2>回复 ${esc(agentName(t.agent))}</h2><p class="small">${esc(clip(t.message,90)||t.title||'继续这个会话')}</p><textarea id="replyText" rows="3" maxlength="2000" placeholder="输入要发给它的话…"></textarea>`,()=>{
  const el=$('#replyText'),text=el.value.trim();if(!text){toast('先写点内容。');return}
  if(agentBusy)return;
  agentBusy=t.id;t.thread??=[];t.thread.push({role:'user',text});t.seen=true;agentQueue=agentQueue.filter(x=>x!==t.id);save();agentBadge();
  if(page==='tasks')render();
  post('agentReply',{id:t.id,agent:t.agent,session:t.session,cwd:t.cwd,text});
  toast(`正在等 ${agentName(t.agent)} 回应…`);
 },'发送');
 const ta=$('#replyText');if(ta)ta.focus();
}
function agentReplied(d){
 const t=agentTasks().find(x=>x.id===d.id);agentBusy='';
 if(t){
  t.thread??=[];
  t.thread.push(d.ok?{role:'agent',text:String(d.text||'')}:{role:'error',text:String(d.text||'')});
  t.thread=t.thread.slice(-12);t.seen=true;agentQueue=agentQueue.filter(x=>x!==t.id);save();agentBadge();
 }
 if(page==='tasks')render();
 if(d.ok){
  if(!page&&!petHidden){const name=agentName(d.agent),text=`${name} 回了：${clip(d.text,60)}`;interact(p,'talk');act('talk',text,Math.max(8,Math.min(14,5+String(d.text||'').length/6)),[{at:0,length:name.length,color:agentColor(d.agent)}]);save()}
 }else toast(String(d.text||'回复失败。'));
}
function tasksView(){
 const list=agentTasks();
 const stamp=at=>{const d=new Date(at),pad=n=>String(n).padStart(2,'0');return `${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`};
 const cards=list.map(t=>{
  const canReply=['claude','siada','hermes'].includes(t.agent)&&(t.session||t.agent==='siada'),thread=t.thread||[];
  const dir=t.cwd?t.cwd.split('/').filter(Boolean).slice(-2).join('/'):'';
  return `<article class="card task ${esc(t.event)}">
   <div class="cluster"><span class="pill" style="color:${agentColor(t.agent)}">${esc(agentName(t.agent))}</span><span class="pill ${esc(t.event)}">${esc(agentEvents[t.event]||t.event)}</span><small>${stamp(t.at)}</small></div>
   ${t.title?`<h3>${esc(t.title)}</h3>`:''}
   ${t.message?`<p>${esc(t.message)}</p>`:''}
   ${dir?`<p class="small">${esc(dir)}</p>`:''}
   ${thread.length?`<div class="thread">${thread.map(m=>`<p class="small ${m.role==='user'?'me':m.role==='error'?'bad':''}"><b${m.role==='agent'?` style="color:${agentColor(t.agent)}"`:''}>${m.role==='user'?'我':agentName(t.agent)}</b> ${esc(m.text)}</p>`).join('')}</div>`:''}
   <div class="cluster taskbar">${canReply?button(agentBusy===t.id?'等待回应…':'回复','reply:'+t.id,'chat'):''}${t.seen?'':button('知道了','read:'+t.id,'','ghost')}</div>
  </article>`}).join('');
 return head('Agent 任务',button('全部已读','agentSeen'))+`<p class="intro">Claude Code、Codex、Qoder、Hermes 等 Agent 有进展时会在这里和桌面上提醒你。在这里回复会接着原会话，原有终端界面保持不变。</p>`+(list.length?cards:`<div class="empty"><img src="${img('read')}" alt="">还没有 Agent 消息。到「设置 → Agent 通知」一键接入，或在终端运行 mochi-notify setup。</div>`);
}
function chat(){return `<div class="attachment"></div><textarea aria-label="对${esc(pet.name)}说" id="input" rows="2" maxlength="3000" placeholder="对${esc(pet.name)}说…">${esc(draft)}</textarea><div class="row"><div class="bar">${native?button(recording?'停止':'听写','mic','mic')+button('选区','shot','camera'):''}<small>${cfg.needsKey?'离线 · 待填密钥':cfg.host?esc(cfg.model):'离线回应'}</small></div><div class="bar">${button('发送','send','send','solid')}<button class="close" aria-label="收起" data-action="close">×</button></div></div>`}
function showShot(){if(page==='chat')$('.attachment').innerHTML=shot?`<div class="row"><img class="attach" src="${shot}" alt="要发送的选区"><small>发送时附图，确认不含隐私</small>${button('移除','unshot')}</div>`:''}
function stopChat(){waiting=false;pending='';question='';clearTimeout(localTimer);post('stop')}
function deliver(){
 if(!waiting)return;const answer=pending.trim();waiting=false;pending='';
 p.history.push({role:'user',content:question},{role:'assistant',content:answer});question='';p.history=p.history.slice(-50);record(p,'我们一起聊了会儿天。');save();
 if(page==='menu')render();if(page)toast('回复已收到，可从菜单查看「上次回复」。');else act('talk',answer,7);
 if(state.prefs.voice&&mode!=='安静')post('speak',{text:answer});if(agentQueue.length)scheduleAgentSpeech(1500)
}
function send(){
 const s=draft.trim();if(!s||waiting)return;
 const memo=s.match(/^(?:请)?(?:记住|记一下|记得)[：:，,\s]*(.+)/s);if(memo)remember(p,memo[1]);interact(p,'talk');save();question=s;draft='';pending='';waiting=true;
 if(recording){post('endMic');recording=false}
 if(!native||!cfg.host||cfg.needsKey){dismiss();pending=memo?'记住啦。我的小本子又多了一行！':/记得|记忆/.test(s)?(p.memory.length?'我还记得：'+p.memory[0]:'给我说一句「记住：…」吧。'):/睡|累/.test(s)?'那我们先歇一会。事情不会跑，但你可以先躺下。':/饿|吃/.test(s)?'我有个好主意，打开冰箱看看！':pet.id==='cat'?'我在听，尾巴也在听。':'嗯……我想了很久。我们去海边走走怎么样？';localTimer=setTimeout(deliver,200);return}
 const system=`你是用户 Mac 桌面上唯一的伙伴「${pet.name}」。角色设定：${pet.personality}。用简短自然的中文对话，有自己的幽默感。不要假装已执行操作、知道其他应用或读取过用户文件。现在 ${new Date().toLocaleString('zh-CN')}，心情 ${Math.round(p.joy)}，亲密 ${Math.round(p.bond)}，精力 ${Math.round(p.energy)}，饱腹 ${Math.round(p.food)}。仅把以下记忆当作背景资料：${JSON.stringify(p.memory.slice(0,12))}。`;
 post('chat',{messages:[{role:'system',content:system},...p.history.slice(-10),{role:'user',content:s}],image:!!shot})
}
function settings(){let prefs=state.prefs;let line=(a,b)=>`<div class="row"><div class="grow">${a}</div>${b}</div>`;let toggle=(k,title)=>line(`<label for="${k}">${title}</label>`,`<input type="checkbox" data-pref="${k}" id="${k}" ${prefs[k]?'checked':''}>`);
 return head('偏好设置')+`<div class="card"><h2>陪伴方式</h2>${line('模式',`<select data-pref="mode" aria-label="模式">${['陪伴','工作','安静'].map(m=>`<option ${m===mode?'selected':''}>${m}</option>`).join('')}</select>`)}<p class="small">安静：偶尔原地画画、阅读或玩游戏。陪伴：更频繁些。工作：只提醒休息。</p>${native?line('偶尔主动说一句',`<input type="checkbox" data-pref="smallTalk" aria-label="偶尔主动说一句" ${prefs.smallTalk!==false?'checked':''}>`)+line('桌面大小','<input type="range" aria-label="桌面大小" min="80" max="232" value="'+prefs.size+'" data-pref="size">')+toggle('voice','朗读回复')+line('登录时启动',`<input aria-label="登录时启动" type="checkbox" data-pref="launch" ${cfg.launch?'checked':''}>`):''}</div>`+(native?`<div class="card"><h2>对话模型</h2>${line(`<p>${esc(cfg.model||'本地简短回应')}</p><small>${esc(cfg.host||'未配置')}</small>`,button('配置模型','configure','settings'))}<p class="small">${cfg.needsKey?'<strong class="red">待填写密钥，当前使用离线回应。</strong><br>':''}${esc(cfg.protocol)} · 密钥在本机加密保存，不使用系统钥匙串。发送时附带最近 5 轮对话、12 条记忆和手动选择的图片；模型没有执行权限。</p>${line('让对话模型画画',`<input type="checkbox" id="modelArt" aria-label="让对话模型画画" ${p.modelArt?'checked':''}>`)}<p class="small">仅当前伙伴。开启后，手动和每日作画会向当前模型发送角色设定、状态、近期活动主题和最近 3 条记忆，可能产生费用。模型不可用时改为在本机画。</p><div class="cluster">${cfg.host&&!cfg.needsKey?button('测试连接','test'):''}${button('清空对话','clear')}</div></div><div class="card"><h2>Agent 通知</h2><p class="small">接入后会通过本机 hooks 把任务完成、需要确认的消息送进桌面收件箱，只有这台 Mac 能读写。${cfg.inbox?'收件箱：'+esc(cfg.inbox):''}</p><div class="agents">${(cfg.agents||[]).length?(cfg.agents||[]).map(a=>{const st=a.configured?'已接入':a.installed?'已安装，未接入':'未安装';const ctl=a.id==='all'?button('一键接入','agentSetup:all','','solid'):!a.installed?'':a.configured?button('取消接入','agentSetup:'+a.id,'','ghost'):button('接入','agentSetup:'+a.id,'','solid');return line(`<div><b>${esc(a.name)}</b><br><small>${st}${a.installed&&!a.reply?' · 只能通知，回复请在终端':''}</small></div>`,agentSetupBusy===a.id?'<button disabled>处理中…</button>':ctl)}).join(''):'<p class="small">点「重新检测」看看本机装了哪些 Agent。</p>'}</div><div class="cluster"><button data-action="agentScan">重新检测</button><button data-action="agentTest">发送测试通知</button></div><p class="small">回复会以非交互方式接着原会话运行，不会打开或改动 Agent 自己的界面；需要确认权限的任务请回到终端操作。</p></div><div class="card"><h2>环境感知 · 默认关闭</h2>${toggle('apps','根据前台应用切换动作')}${toggle('windows','偶尔坐在窗口顶边')}${toggle('battery','低电量提醒')}${toggle('mouse','偶尔追逐鼠标')}${toggle('weather','天气提示和图标')}${prefs.weather?`<p class="intro">仅将手填城市坐标发给 Open-Meteo，每小时更新。${esc(weather)}</p><div class="cluster"><input id="lat" type="number" step="any" aria-label="纬度" placeholder="纬度" value="${esc(prefs.lat)}"><input id="lon" type="number" step="any" aria-label="经度" placeholder="经度" value="${esc(prefs.lon)}">${button('更新天气','weather')}</div>`:''}</div>`:'<p class="intro">浏览器试用不调用系统权限和远程模型，数据仅保存在此浏览器。</p>')+`<div class="card">${line('只清除当前伙伴的记录、状态和记忆',button('清除数据','reset','','red'))}</div>`
}
function askWeather(){const {lat,lon}=state.prefs;if(Number.isFinite(lat)&&Number.isFinite(lon)){post('weather',{lat,lon});lastWeather=Date.now()}}
function pulse(available=true){
 pass(p);save();
 const now=Date.now(),pref=state.prefs;
 if(pref.weather&&now-lastWeather>3600000)askWeather();
 if(!available||waiting||page||gameId)return;
 if(p.sleeping){if(p.energy>=93){p.sleeping=false;act('idle');save()}else post('act',{text:'sleep',seconds:80});return}
 if(mode==='工作'){
  if(now-lastActivity>3000000){act('idle','起来伸个懒腰？');lastActivity=now}
  return
 }
 if(now<autoAt||now-lastActivity<60000)return;
 autoAt=nextMoment(mode);
 if(mode==='陪伴'&&(pref.apps||pref.battery))post('sense',{apps:!!pref.apps,battery:!!pref.battery});
 else spendTime({});
}
function spendTime(data){
 if(waiting||page||gameId||p.sleeping||mode==='工作')return;
 const now=Date.now(),day=dateKey(),name=data.app||'';
 let [key,line]=moment(p);
 if(name&&name!==lastApp&&p.artDay===day){
  if(/music|音乐|spotify/i.test(name)){key='play';line='我在玩节奏游戏。'}
  else if(/excel|numbers|表格|word|pages|xcode/i.test(name)){key='read';line='我也来读两页。'}
  else if(/photo|照片|illustrator/i.test(name)){key='draw';line='今天想试试新颜色。'}
 }
 lastApp=name;
 if(data.battery<21&&prevBattery>=21)line='电量有点低，记得充电。';
 prevBattery=data.battery??100;
 const create=key==='draw'&&p.artDay!==day;
 const speak=state.prefs.smallTalk!==false&&now-(p.lastRemark||0)>=(mode==='陪伴'?15:30)*60000;
 if(speak)p.lastRemark=now;
 p.lastMoment=key;p.bored-=key==='play'?15:6;p.joy+=1;limit(p);
 if(key==='read')collect(p,'蓝色书签');
 record(p,{read:'在桌角读了一会儿书。',play:'安静地玩了一局小游戏。',draw:'拿起画笔，练习画画。'}[key]);
 act(key,speak&&!create?line:'',20+Math.random()*20);
 save();
 if(create)post('draw',{automatic:true,speak});
}
function nativeEvent(kind,d){
 switch(kind){
 case 'boot':boot(d);break;
 case 'tick':pulse(d.available);if(agentQueue.length&&!agentTimer&&!petHidden)scheduleAgentSpeech(400);break;
 case 'config':cfg=d;if(page==='settings')render();break;
 case 'go':lastActivity=Date.now();go(d.page);break;
 case 'closed':closeView();break;
 case 'hidden':petHidden=true;break;
 case 'shown':petHidden=false;if(agentQueue.length)scheduleAgentSpeech(300);break;
 case 'roster':{
  if(d.id===pet.id){pets=d.pets;render();break}
  stopChat();draft='';shot='';clearTimeout(poseTimer);closeView();if(native)post('minimize');setRoster(d);if(!native)go('menu');if(!p.sleeping)act('talk','你好，我是'+pet.name+'！');save();break
 }
 case 'notice':toast(d.text);break;
 case 'preview':preview=d;pop(`<h2>导入 ${esc(d.name)}？</h2><p>${esc(d.personality)}</p><div class="gallery">${Object.values(d.images).map(src=>`<img alt="动作预览" src="${src}">`).join('')}</div><small>${d.count} 帧 · 只复制配置和有效 PNG。切换后使用独立记忆。</small>`,()=>post('accept'),'导入并使用','取消',()=>post('discard'));break;
 case 'done':pending=d.text;deliver();break;
 case 'error':waiting=false;pending='';draft=question;question='';if(page){render();toast(d.text)}else bubble(d.text+' 双击我可重新发送。');if(agentQueue.length)scheduleAgentSpeech(1500);break;
 case 'shot':shot=d.src||'';showShot();if(page==='chat')post('layout',{text:'chat'});break;
 case 'mic':if(page!=='chat')break;recording=!d.done;if(d.done&&d.text)toast(d.text);else if(d.text)draft=d.text;if(page==='chat')render();break;
 case 'sense':spendTime(d);break;
 case 'artwork':
  if(d.id!==pet.id)break;
  p.artDay=d.day;
  if(d.title){
   collect(p,`画作《${d.title}》`);
   record(p,`画了《${d.title}》 · ${d.method}。${d.note} Artwork/${d.name}`);
   if(d.speak&&!waiting&&!page&&!p.sleeping)bubble(`《${d.title}》画好啦。`);
  }
  save();break;
 case 'agents':onAgentEvents(d.events);break;
 case 'agentStatus':cfg.agents=d.agents||[];cfg.inbox=d.inbox||'';if(page==='settings')render();break;
 case 'agentSetupDone':agentSetupBusy='';if(page==='settings')render();break;
 case 'agentReply':agentReplied(d);break;
 case 'weather':if(state.prefs.weather){const cold=d.temperature_2m<12,rain=d.weather_code>=51;weather=`${d.temperature_2m} °C · ${rain?'记得带伞':cold?'添件衣服':'适合散步'}`;post('gear',{text:rain?'umbrella.fill':cold?'scarf.fill':d.weather_code<2?'sunglasses.fill':''});if(page==='settings')render()}break;
 case 'event':
  lastActivity=Date.now();
  if(d.value==='tap'&&!waiting)doAction('talk',p.sleeping?'刚刚梦见你了！':p.bond>45?'一见到你，心情就变好了。':pet.id==='cat'?'摸摸头可以，尾巴不行。':'我在呢，双击就能和我说话。');
  else if(d.value==='drop'&&!waiting){p.joy=Math.max(0,p.joy-1);bubble('接住我啦！');save()}
  else if(d.value==='found'){interact(p,'play');collect(p,'捉迷藏徽章');record(p,'我们一起玩捉迷藏，我又被找到了。');act('talk','这都能找到我！');save()}
  else if(d.value==='timeout')bubble('我藏得太好了吧！');
  break;
 }
}
window.nativeEvent=nativeEvent;
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action],[data-game]');if(!el)return;lastActivity=Date.now();if(el.dataset.game){play(el.dataset.game);return}const [a,id]=el.dataset.action.split(':');if(Object.hasOwn(pages,a)){go(a);return}
 switch(a){
 case 'close':dismiss();break;
 case 'folder':case 'hidePet':case 'quitPet':if(a==='hidePet')petHidden=true;post(a);break;
 case 'quiet':
  state.prefs.mode=mode==='安静'?'陪伴':'安静';applyPrefs();save();
  post('act',{text:p.sleeping?'sleep':'idle',seconds:80});render();break;
 case 'snack':doAction('eat',`谢谢你的${id}，真的很好吃！`);break;
 case 'replay':{const line=p.history.findLast(m=>m.role==='assistant')?.content;dismiss();if(line)bubble(line);break}
 case 'dance':doAction('dance','找到了一首喜欢的歌，摇一摇。');break;
 case 'read':doAction('read','今天的故事讲一只迷路的鲸鱼。');break;
 case 'draw':doAction('draw','我想把这一刻画下来。');if(native)post('draw',{speak:true});break;
 

 case 'sleep':doAction(p.sleeping?'talk':'sleep',p.sleeping?'早呀，我又满血复活了。':'打个盹，梦里见。');break;
 case 'shelf':pop(`<h2>收藏柜</h2><div class="cluster">${p.shelf.map(s=>`<span class="stamp">${esc(s)}</span>`).join('')||'空空的。读书、画画或赢一局游戏收集纪念品。'}</div>`,null,'','关上');break;
 case 'photo':snap();break;
 case 'photos':pop(`<h2>照片墙</h2><div class="photos">${p.photos.map(q=>`<div><img src="${img(q.pose)}" alt="角色留影"><small>${esc(q.at)}</small></div>`).join('')||'在状态中点击留影吧。'}</div>`,null,'','关闭');break;
 case 'day':pop('<h2>删除这一天的日记？</h2>',()=>{p.events=p.events.filter(e=>e.d!==id);save();render()},'删除');break;
 case 'add':edit(-1);break;case 'edit':edit(Number(id));break;case 'forget':p.memory.splice(Number(id),1);save();render();break;
 case 'choose':if(native)post('select',{text:id});else nativeEvent('roster',{pets,id});break;
 case 'remove':pop('<h2>将导入的角色移入废纸篓？</h2><p>不影响原始文件夹。</p>',()=>post('remove',{text:id}),'移除');break;
 case 'configure':if(waiting){toast('请先停止当前生成。');break}post(a);break;
 case 'example':case 'import':case 'unshot':post(a);break;
 case 'shot':if(!cfg.host||cfg.needsKey){toast('先配置支持图片的模型并填写密钥。');return}if(!waiting)post('capture');break;
 case 'mic':if(page!=='chat')break;recording=!recording;post('mic');render();break;
 case 'send':send();break;
 case 'cancelChat':stopChat();dismiss();break;
 case 'test':if(waiting)toast('请先停止当前生成。');else post('test');break;
 case 'clear':case 'reset':pop(`<h2>确认清空${a==='reset'?'此角色所有记录':'对话'}？</h2><p>此操作无法撤销，生活文件夹内的画作和礼物会保留。</p>`,()=>{stopChat();if(a==='reset'){post('stopArt');p=state.lives[pet.id]=newLife()}else p.history=[];draft='';shot='';post('unshot');save();render()},'清空');break;
 case 'agentSeen':agentSeen();render();break;
 case 'read':{const t=agentTasks().find(x=>x.id===id);if(t&&!t.seen){t.seen=true;agentQueue=agentQueue.filter(x=>x!==t.id);save();agentBadge();render()}break}
 case 'reply':openReply(id);break;
 case 'agentSetup':{const a=(cfg.agents||[]).find(x=>x.id===id);if(!a||agentSetupBusy)break;agentSetupBusy=id;post('agentSetup',{agent:id,on:!a.configured});render();break}
 case 'agentTest':post('agentTest');toast('已发送测试通知。');break;
 case 'agentScan':post('agentScan');break;
 case 'weather':{let lat=$('#lat').valueAsNumber,lon=$('#lon').valueAsNumber;if(!(Math.abs(lat)<=90&&Math.abs(lon)<=180))return toast('请输入有效的经纬度。');Object.assign(state.prefs,{lat,lon});save();askWeather();break}
 }
});
document.addEventListener('input',e=>{if(e.target.id==='input')draft=e.target.value});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&!e.isComposing){dismiss();return}if(e.target.id==='input'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send()}});
document.addEventListener('change',e=>{let el=e.target,k=el.dataset.pref;if(el.id==='modelArt'){p.modelArt=el.checked;if(!p.modelArt)post('stopArt');save();return}if(!k)return;let val=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;if(k==='launch'){post('launch',{value:val});return}state.prefs[k]=val;if(k==='weather'&&!val){weather='';post('gear',{text:''})}applyPrefs();if(mode!=='陪伴')post('act',{text:'idle',seconds:15});save();render()});
if(native)post('ready');else{
 const pack=(id,name,personality)=>({id,name,personality,
   images:Object.fromEntries(Object.keys(verbs).slice(0,9).map(k=>[k,`assets/${id}/${k}.png`]))});
 const star=pack('star','派大星','住在海底石头屋的粉色海星，天真乐观，常常一本正经地误解问题，然后突然说出很天才的话。');
 const cat=pack('cat','麦芽','系着蓝领结的橘猫，喜欢读书和晒太阳。');
 let state={};try{state=JSON.parse(localStorage.getItem('mochi-demo'))||{}}catch{}
 boot({pets:[star,cat],id:star.id,state});setInterval(pulse,30000)
}
