'use strict';
const $=s=>document.querySelector(s),main=$('main'),modal=$('#modal');
const tr=(k,v)=>I18n.t(k,v);
const native=!!window.webkit?.messageHandlers?.mochi,post=(kind,data={})=>{if(native)window.webkit.messageHandlers.mochi.postMessage({kind,...data})};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const paths={folder:'M2 6Q2 4 4 4H9L12 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18ZM2 10H22',paw:'M12 10C9 10 8 14 5 16C1 21 7 23 12 21C17 23 23 21 19 16C16 14 15 10 12 10M3 7a2 3 0 1 0 .1 0M9 2a2 3 0 1 0 .1 0M15 2a2 3 0 1 0 .1 0M21 7a2 3 0 1 0 .1 0',chat:'M5 4H19Q22 4 22 7V15Q22 18 19 18H10L5 22V18Q2 18 2 15V7Q2 4 5 4ZM7 10H17M7 14H13',games:'M9 6H15Q19 5 20 10L22 17Q22 22 17 18L15 16H9L7 18Q2 22 2 17L4 10Q5 5 9 6M6 11H10M8 9V13M16 10H16.2M18 12H18.2',notes:'M5 3H20V21H5Q3 21 3 19V5Q3 3 5 3M8 3V21M12 8H17M12 12H15',memory:'M12 21C10 19 2 14 2 8A5 5 0 0 1 12 7A5 5 0 0 1 22 8C22 14 14 19 12 21Z',pets:'M5 18Q1 15 4 9V3L9 6H15L20 3V9Q23 15 19 18Q12 23 5 18ZM8 12V13M16 12V13M11 16H13',settings:'M4 6H9M13 6H20M4 12H13M17 12H20M4 18H6M10 18H20M9 4H13V8H9ZM13 10H17V14H13ZM6 16H10V20H6Z',food:'M3 12H21Q21 21 12 21Q3 21 3 12ZM5 12Q5 6 11 7Q15 1 19 12M15 7L20 2',sleep:'M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15Z',camera:'M3 6H8L10 3H14L16 6H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',fish:'M3 12Q10 2 17 10L22 7V17L17 14Q10 22 3 12ZM8 11V12',hand:'M6 12V6Q7 3 9 6V10V4Q11 1 12 4V10V5Q14 2 15 5V11V7Q18 5 18 8V15Q16 24 9 20L3 12Q3 10 6 12Z',mouse:'M5 9A7 7 0 0 1 19 9V15A7 7 0 0 1 5 15ZM12 6V10',coin:'M21 12A9 9 0 1 0 3 12A9 9 0 1 0 21 12ZM10 9H14V15H10Z',eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM15 12A3 3 0 1 0 9 12A3 3 0 1 0 15 12',run:'M17 4a2 2 0 1 0 .1 0M4 11L9 7L14 9L17 13L21 12M14 9L10 14L15 16L13 21M10 14L7 19H2',grid:'M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21',back:'M20 12H4L10 6M4 12L10 18',add:'M12 4V20M4 12H20',send:'M3 3L22 12L3 21L6 12ZM6 12H22',mic:'M9 5A3 3 0 0 1 15 5V11A3 3 0 0 1 9 11ZM5 10A7 7 0 0 0 19 10M12 17V22',music:'M9 17V6L20 3V15M9 17A3 3 0 1 0 3 17A3 3 0 1 0 9 17M20 15A3 3 0 1 0 14 15A3 3 0 1 0 20 15',agent:'M12 3V6M7 6H17Q20 6 20 9V17Q20 20 17 20H7Q4 20 4 17V9Q4 6 7 6ZM8 12V13M16 12V13M9 16H15'};
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"></path></svg>`;
const pages={menu:menuView,chat,games,tasks:tasksView,notes,memory,pets:rosterView,settings,feed,status:statusView};
const button=(label,action,i='',css='')=>`<button class="${css}" data-action="${action}">${i?icon(i):''}${label}</button>`;
const head=(title,tools='')=>`<div class="head"><h1>${title}</h1><div class="cluster">${tools}<button class="close" aria-label="${esc(tr('ui.close'))}" data-action="close">×</button></div></div>`;
const petName=q=>q.id==='star'?tr('pet.star.name'):q.id==='cat'?tr('pet.cat.name'):q.name;
const petPersonality=q=>q.id==='star'?tr('pet.star.personality'):q.id==='cat'?tr('pet.cat.personality'):q.personality;
function shelfLabel(s){
 if(s.startsWith('item:medal:'))return tr('item.medal',{name:tr('games.'+s.slice(11))});
 if(s.startsWith('item:'))return tr(s);
 if(s.startsWith('art:'))return tr('art.shelf',{title:s.slice(4)});
 return s;
}
let state,p,pet,pets,cfg={},page='',pose='idle',shot='',draft='',pending='',waiting=false,question='',recording=false,mode,weather='',preview=null,lastActivity=Date.now(),autoAt=Date.now(),noticeTimer,poseTimer,localTimer,lastApp='',lastWeather=0,prevBattery=100,agentQueue=[],agentTimer,agentNext=0,petHidden=false,agentBusy='',agentSetupBusy='';
const img=(k,who=pet)=>who.images[k]||who.images.idle;
const save=()=>{if(native)post('save',{state});else try{localStorage.setItem('mochi-demo',JSON.stringify(state))}catch{toast(tr('browser.saveFailed'))}};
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
function applyLanguage(pref,resolved){
 const lang=I18n.setLang(resolved||pref);
 document.documentElement.lang=lang;
 if(state){state.prefs.lang=pref;if(p){pet&&applyPrefs();if(page)render()}}
 return lang;
}
function boot(data){
 // WebKit 桥接会把同一份数据里的空数组映射成同一个 JS 数组，
 // 这里先深拷贝再逐条整理，避免 events/memory/photos 互相串数据。
 let saved={};try{saved=JSON.parse(JSON.stringify(data.state??{}))}catch{saved={}}
 state={lives:{},...saved};
 state.prefs={mode:'安静',size:146,lang:'system',...(saved.prefs||{})};
 applyLanguage(state.prefs.lang,data.lang);
 setRoster(data);applyPrefs();save();
 if(state.prefs.weather)askWeather();
 if(native)post('smoke');else {document.body.className='demo';go('menu')}
}
function setRoster(data){
 pets=data.pets;pet=pets.find(t=>t.id===data.id)||pets[0];state.active=pet.id;p=state.lives[pet.id]=cleanLife(state.lives[pet.id]||{});pass(p);
 if(!p.events.length)record(p,tr('boot.firstEvent',{name:petName(pet)}));
 if(p.sleeping&&p.energy>=90)p.sleeping=false;
 autoAt=nextMoment(state.prefs.mode,true);lastActivity=Date.now();
 pose=p.sleeping?'sleep':'idle';if(p.sleeping)post('act',{text:'sleep',seconds:120});
}
function applyPrefs(){mode=state.prefs.mode;post('prefs',{size:state.prefs.size,quiet:mode!=='陪伴',lang:state.prefs.lang,resolvedLang:I18n.getLang(),windows:!!state.prefs.windows})}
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
 const actions=[[waiting?'cancelChat':'chat',tr(waiting?'menu.stop':'menu.chat'),'chat'],['feed',tr('menu.feed'),'food'],['games',tr('menu.games'),'games'],['tasks',tr('menu.agent'),'agent'],['status',tr('menu.status'),'paw'],['memory',tr('menu.memory'),'memory'],['notes',tr('menu.notes'),'notes'],['pets',tr('menu.pets'),'pets'],['settings',tr('menu.settings'),'settings']];
 const controls=native?`<div class="pet-controls">${button(tr(mode==='安静'?'menu.moreCompany':'menu.quietMode'),'quiet','sleep')}${button(tr('menu.hide'),'hidePet','eye')}${button(tr('menu.quit'),'quitPet','','red')}</div>`:'';
 const tools=(p.history.length?button(tr('menu.replay'),'replay','','ghost'):'')+(native?button(tr('menu.folder'),'folder','folder','folder'):'');
 return head(esc(petName(pet)),tools)+`<div class="tiles">${actions.map(([k,label,i])=>button(esc(label),k,i)).join('')}</div>${controls}`
}
function statusView(){return head(esc(tr('status.title')),button(esc(tr('status.photo')),'photo','camera'))+meters()+`<div class="cluster">${button(esc(tr(p.sleeping?'status.wake':'status.sleep')),'sleep','sleep')+button(esc(tr('status.dance')),'dance','music')+button(esc(tr('status.read')),'read','notes')+button(esc(tr('status.draw')),'draw')}</div>`}
function meters(){return Object.keys(stats).map(k=>`<div class="meter">${esc(tr('stat.'+k))}<div><i style="width:${Math.round(p[k])}%"></i></div><b>${Math.round(p[k])}</b></div>`).join('')}
function bubble(line,marks){if(native)post('bubble',{text:line,...(marks?.length?{marks}:{})});else toast(line)}
function act(key,line='',seconds=5,marks){
 clearTimeout(poseTimer);pose=key;post('act',{text:key,seconds});if(line)bubble(line,marks);
 poseTimer=setTimeout(()=>{pose=p.sleeping?'sleep':'idle'},seconds*1000)
}
function doAction(action,line){dismiss();interact(p,action);record(p,line);act(action,line,action==='sleep'?120:6);save()}
function pop(html,yes,confirm=tr('pop.confirm'),cancel=tr('pop.cancel'),onCancel=()=>{}){
 modal.innerHTML=html+`<div class="row"><button id="cancel">${esc(cancel)}</button>${yes?`<button class="solid" id="confirm">${esc(confirm)}</button>`:''}</div>`;modal.oncancel=onCancel;$('#cancel').onclick=()=>{modal.close();onCancel()};if(yes)$('#confirm').onclick=()=>{modal.close();yes()};modal.showModal()
}
function feed(){const snacks=[['burger','feed.burger'],['cookie','feed.cookie'],['fish','feed.fish'],['milk','feed.milk']];return head(esc(tr('feed.title')),`<small>${esc(tr('feed.fullness',{n:Math.round(p.food)}))}</small>`)+`<div class="games snacks">${snacks.map(([k,label])=>button(esc(tr(label)),'snack:'+k)).join('')}</div>`}
function snap(){p.photos=[{at:new Date().toLocaleString(I18n.locale()),pose},...p.photos].slice(0,18);record(p,tr('snap.record'));save();toast(tr('snap.toast'))}
function notes(){return head(esc(tr('notes.title')),button(esc(tr('notes.photos')),'photos','camera')+button(esc(tr('notes.shelf')),'shelf','memory'))+`<p class="intro">${esc(tr('notes.intro',{name:petName(pet)}))}</p>`+diary(p).map(({d,rows,body})=>`<article class="card"><div class="row"><h2>${d}</h2>${button(esc(tr('notes.delete')),'day:'+d,'','ghost red')}</div><p>${esc(body)}</p><details><summary>${esc(tr('notes.daySummary',{n:rows.length}))}</summary>${rows.map(e=>`<p class="small entry">${e.h}　${esc(e.body)}</p>`).join('')}</details></article>`).join('')}
function memory(){return head(esc(tr('memory.title')),button(esc(tr('memory.add')),'add','add','solid'))+`<p class="intro">${esc(tr('memory.intro'))}</p>`+(p.memory.length?p.memory.map((m,i)=>`<article class="card row listentry"><p class="grow">${esc(typeof m==='string'?m:'')}</p>${button(esc(tr('memory.edit')),'edit:'+i)}${button(esc(tr('memory.delete')),'forget:'+i,'','red')}</article>`).join(''):`<div class="empty"><img src="${img('read')}" alt="">${esc(tr('memory.empty'))}</div>`)}
function edit(i){pop(`<h2>${esc(tr('memory.editTitle'))}</h2><textarea id="memo" maxlength="240" rows="4">${esc(typeof p.memory[i]==='string'?p.memory[i]:'')}</textarea>`,()=>{let value=$('#memo').value.trim();if(!value)return;if(i>=0)p.memory[i]=value;else remember(p,value);save();render()},tr('memory.save'));$('#memo').focus()}
function rosterView(){return head(esc(tr('roster.title')),native?button(esc(tr('roster.export')),'example')+button(esc(tr('roster.import')),'import','add','solid'):`<small>${esc(tr('roster.demoHint'))}</small>`)+`<div class="petgrid">${pets.map(q=>`<article class="card petcard ${pet.id===q.id?'chosen':''}"><img src="${img('idle',q)}" alt="${esc(petName(q))}"><h3>${esc(petName(q))}</h3><p class="small">${esc(petPersonality(q))}</p>${pet.id===q.id?`<span class="pill">${esc(tr('roster.current'))}</span>`:button(esc(tr('roster.choose')),'choose:'+q.id)}${!['star','cat',pet.id].includes(q.id)?button(esc(tr('roster.remove')),'remove:'+q.id,'','ghost red'):''}</article>`).join('')}</div><div class="card"><h3>${esc(tr('roster.makeTitle'))}</h3><p class="intro">${esc(tr('roster.makeIntro'))}</p></div>`}
const agentNames={claude:'Claude Code',codex:'Codex',qoder:'Qoder',siada:'Siada',hermes:'Hermes',mochi:'MochiDock'};
const agentColors={claude:'#b45309',codex:'#0f766e',qoder:'#2563eb',siada:'#be185d',hermes:'#7c3aed',test:'#6b625c',mochi:'#8a5a2b'};
const agentPalette=['#b45309','#0f766e','#2563eb','#7c3aed','#be185d','#4d7c0f','#0e7490','#a16207'];
const agentName=a=>a==='test'?tr('agent.testName'):(agentNames[a]||a);
function agentColor(a){
 if(agentColors[a])return agentColors[a];
 let h=0;for(const c of String(a||''))h=(h*31+c.codePointAt(0))>>>0;
 return agentPalette[h%agentPalette.length];
}
const agentTaskLimit=50;
const agentTasks=()=>state.agents?.tasks||[];
const agentUnseen=()=>agentTasks().filter(t=>!t.seen).length;
const agentEventLabel=e=>['done','error','needs-input','info'].includes(e)?tr('agent.event.'+e):e;
const clip=(s,n)=>{s=String(s||'').replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s};
function agentSeen(){const list=agentTasks();if(!list.some(t=>!t.seen))return;const ids=new Set(list.filter(t=>!t.seen).map(t=>t.id));list.forEach(t=>t.seen=true);agentQueue=agentQueue.filter(id=>!ids.has(id));save()}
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
 save();
 if(page==='tasks')render();
 if(agentQueue.length)scheduleAgentSpeech(900);
}
function scheduleAgentSpeech(delay=900){clearTimeout(agentTimer);agentTimer=setTimeout(flushAgentSpeech,delay)}
function namedLine(agent,key,vars={}){
 const name=agentName(agent),text=tr(key,{...vars,name}),at=text.indexOf(name);
 return {text,marks:at>=0?[{at,length:name.length,color:agentColor(agent)}]:[]};
}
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
  const out=namedLine(urgent.agent,msg?'agent.waitsWithMsg':'agent.waitsNoMsg',{msg});line=out.text;marks=out.marks;
 }else if(pending.length===1){
  const t=pending[0],msg=clip(t.message,34);
  if(t.agent==='test')line=msg||tr('agent.testReceived');
  else if(t.event==='error'){const out=namedLine(t.agent,msg?'agent.failedWithMsg':'agent.failedNoMsg',{msg});line=out.text;marks=out.marks}
  else{const out=namedLine(t.agent,msg?'agent.doneWithMsg':'agent.doneNoMsg',{msg});line=out.text;marks=out.marks}
 }else{
  const counts=new Map();for(const t of pending)counts.set(t.agent,(counts.get(t.agent)||0)+1);
  if(errors.length)line=tr('agent.multiFailed',{n:pending.length,e:errors.length});
  else{
   line=tr('agent.multiDone',{n:pending.length});
   [...counts.entries()].slice(0,3).forEach(([agent,c],i)=>{if(i)line+=tr('agent.listSep');addAgent(agent);if(c>1)line+=` ×${c}`});
   if(counts.size>3)line+=tr('agent.etCetera');
   line+='.';
  }
 }
 const seconds=Math.max(8,Math.min(14,5+line.length/6));
 interact(p,'talk');record(p,clip(line,90));act('talk',line,seconds,marks);save();
 agentNext=Date.now()+Math.min(16000,Math.max(9000,line.length*260));
 if(agentQueue.length)scheduleAgentSpeech(agentNext-Date.now());
}
function openReply(id){
 const t=agentTasks().find(x=>x.id===id);if(!t)return;
 if(!['claude','siada','hermes'].includes(t.agent)){toast(tr('agent.replyUnsupported'));return}
 if(t.agent!=='siada'&&!t.session){toast(tr('agent.noSession'));return}
 if(agentBusy){toast(tr('agent.busyPrev'));return}
 pop(`<h2>${esc(tr('agent.replyTitle',{name:agentName(t.agent)}))}</h2><p class="small">${esc(clip(t.message,90)||t.title||tr('agent.replyContinue'))}</p><textarea id="replyText" rows="3" maxlength="2000" placeholder="${esc(tr('agent.replyPlaceholder'))}"></textarea>`,()=>{
  const el=$('#replyText'),text=el.value.trim();if(!text){toast(tr('agent.emptyReply'));return}
  if(agentBusy)return;
  agentBusy=t.id;t.thread??=[];t.thread.push({role:'user',text});t.seen=true;agentQueue=agentQueue.filter(x=>x!==t.id);save();
  if(page==='tasks')render();
  post('agentReply',{id:t.id,agent:t.agent,session:t.session,cwd:t.cwd,text});
  toast(tr('agent.waitingReply',{name:agentName(t.agent)}));
 },tr('agent.send'));
 const ta=$('#replyText');if(ta)ta.focus();
}
function agentReplied(d){
 const t=agentTasks().find(x=>x.id===d.id);agentBusy='';
 if(t){
  t.thread??=[];
  t.thread.push(d.ok?{role:'agent',text:String(d.text||'')}:{role:'error',text:String(d.text||'')});
  t.thread=t.thread.slice(-12);t.seen=true;agentQueue=agentQueue.filter(x=>x!==t.id);save();
 }
 if(page==='tasks')render();
 if(d.ok){
  if(!page&&!petHidden){const out=namedLine(d.agent,'agent.replied',{text:clip(d.text,60)});interact(p,'talk');act('talk',out.text,Math.max(8,Math.min(14,5+String(d.text||'').length/6)),out.marks);save()}
 }else toast(String(d.text||tr('agent.replyFailed')));
}
function tasksView(){
 const list=agentTasks();
 const stamp=at=>{const d=new Date(at),pad=n=>String(n).padStart(2,'0');return `${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`};
 const cards=list.map(t=>{
  const canReply=['claude','siada','hermes'].includes(t.agent)&&(t.session||t.agent==='siada'),thread=t.thread||[];
  const dir=t.cwd?t.cwd.split('/').filter(Boolean).slice(-2).join('/'):'';
  return `<article class="card task ${esc(t.event)}">
   <div class="cluster"><span class="pill" style="color:${agentColor(t.agent)}">${esc(agentName(t.agent))}</span><span class="pill ${esc(t.event)}">${esc(agentEventLabel(t.event))}</span><small>${stamp(t.at)}</small></div>
   ${t.title?`<h3>${esc(t.title)}</h3>`:''}
   ${t.message?`<p>${esc(t.message)}</p>`:''}
   ${dir?`<p class="small">${esc(dir)}</p>`:''}
   ${thread.length?`<div class="thread">${thread.map(m=>`<p class="small ${m.role==='user'?'me':m.role==='error'?'bad':''}"><b${m.role==='agent'?` style="color:${agentColor(t.agent)}"`:''}>${esc(m.role==='user'?tr('agent.me'):agentName(t.agent))}</b> ${esc(m.text)}</p>`).join('')}</div>`:''}
   <div class="cluster taskbar">${canReply?button(esc(agentBusy===t.id?tr('agent.waiting'):tr('agent.reply')),'reply:'+t.id,'chat'):''}${t.seen?'':button(esc(tr('agent.ack')),'read:'+t.id,'','ghost')}</div>
  </article>`}).join('');
 return head(esc(tr('agent.tasksTitle')),button(esc(tr('agent.seenAll')),'agentSeen'))+`<p class="intro">${esc(tr('agent.tasksIntro'))}</p>`+(list.length?cards:`<div class="empty"><img src="${img('read')}" alt="">${esc(tr('agent.empty'))}</div>`);
}
function chat(){const name=petName(pet);return `<div class="attachment"></div><textarea aria-label="${esc(tr('chat.inputLabel',{name}))}" id="input" rows="2" maxlength="3000" placeholder="${esc(tr('chat.placeholder',{name}))}">${esc(draft)}</textarea><div class="row"><div class="bar">${native?button(esc(tr(recording?'chat.listening':'chat.dictate')),'mic','mic')+button(esc(tr('chat.capture')),'shot','camera'):''}<small>${cfg.needsKey?esc(tr('chat.offlineKey')):cfg.host?esc(cfg.model):esc(tr('chat.offline'))}</small></div><div class="bar">${button(esc(tr('chat.send')),'send','send','solid')}<button class="close" aria-label="${esc(tr('ui.close'))}" data-action="close">×</button></div></div>`}
function showShot(){if(page==='chat')$('.attachment').innerHTML=shot?`<div class="row"><img class="attach" src="${shot}" alt="${esc(tr('chat.attachAlt'))}"><small>${esc(tr('chat.attachNote'))}</small>${button(esc(tr('chat.remove')),'unshot')}</div>`:''}
function stopChat(){waiting=false;pending='';question='';clearTimeout(localTimer);post('stop')}
function deliver(){
 if(!waiting)return;const answer=pending.trim();waiting=false;pending='';
 p.history.push({role:'user',content:question},{role:'assistant',content:answer});question='';p.history=p.history.slice(-50);record(p,tr('deliver.record'));save();
 if(page==='menu')render();if(page)toast(tr('chat.receivedToast'));else act('talk',answer,7);
 if(state.prefs.voice&&mode!=='安静')post('speak',{text:answer});if(agentQueue.length)scheduleAgentSpeech(1500)
}
function send(){
 const s=draft.trim();if(!s||waiting)return;
 const memo=s.match(/^(?:请|請)?(?:记住|记一下|记得|記住|記一下|記得|remember|覚えて|기억해|기억해줘|souviens-toi|retiens|merke dir|merken|recuerda|lembre-se|lembre|запомни)\s*(?:that|que|de)?[：:，,\s]\s*(.+)/is);if(memo)remember(p,memo[1]);interact(p,'talk');save();question=s;draft='';pending='';waiting=true;
 if(recording){post('endMic');recording=false}
 if(!native||!cfg.host||cfg.needsKey){dismiss();pending=memo?tr('offline.remembered'):/记得|记忆|remember|recall|memory|memor|覚えて|記憶|기억|souvenir|mémoire|erinner|gedächtnis|recuerd|memoria|lembr|memória|помн|памят/i.test(s)?(p.memory.length?tr('offline.recall',{memory:p.memory[0]}):tr('offline.askRemember')):/睡|累|sleep|tired|rest|dormir|müde|schlaf|descans|sono|cansad|спать|устал|отдох/i.test(s)?tr('offline.rest'):/饿|吃|hungry|eat|food|faim|manger|hunger|essen|hambre|comer|fome|голод|кушать|есть/i.test(s)?tr('offline.hungry'):tr(pet.id==='cat'?'offline.cat':'offline.star');localTimer=setTimeout(deliver,200);return}
 const system=tr('chat.system',{name:petName(pet),personality:petPersonality(pet),language:I18n.promptName(),time:new Date().toLocaleString(I18n.locale()),joy:Math.round(p.joy),bond:Math.round(p.bond),energy:Math.round(p.energy),food:Math.round(p.food),memory:JSON.stringify(p.memory.slice(0,12))});
 post('chat',{messages:[{role:'system',content:system},...p.history.slice(-10),{role:'user',content:s}],image:!!shot})
}
function settings(){let prefs=state.prefs;let line=(a,b)=>`<div class="row"><div class="grow">${a}</div>${b}</div>`;let toggle=(k,title)=>line(`<label for="${k}">${esc(title)}</label>`,`<input type="checkbox" data-pref="${k}" id="${k}" ${prefs[k]?'checked':''}>`);
 const langSelect=`<select data-pref="lang" aria-label="${esc(tr('settings.language'))}"><option value="system" ${prefs.lang==='system'?'selected':''}>${esc(tr('settings.languageSystem'))}</option>${I18n.languages.map(l=>`<option value="${l.code}" ${prefs.lang===l.code?'selected':''}>${esc(l.label)}</option>`).join('')}</select>`;
 const winHint=prefs.windows&&native&&!cfg.windowsActive?`<p class="small">${esc(tr(cfg.windowAccess?'settings.windowsRestart':'settings.windowsPermission'))}</p><div class="cluster">${button(esc(tr('settings.windowsOpen')),'screenSettings')}${button(esc(tr('settings.windowsCheck')),'windowCheck')}</div>`:'';
 return head(esc(tr('settings.title')))+`<div class="card"><h2>${esc(tr('settings.modeTitle'))}</h2>${line(esc(tr('settings.language')),langSelect)}${line(esc(tr('settings.mode')),`<select data-pref="mode" aria-label="${esc(tr('settings.mode'))}">${[['陪伴','mode.company'],['工作','mode.work'],['安静','mode.quiet']].map(([m,k])=>`<option value="${m}" ${m===mode?'selected':''}>${esc(tr(k))}</option>`).join('')}</select>`)}<p class="small">${esc(tr('settings.modeHint'))}</p>${native?line(esc(tr('settings.smallTalk')),`<input type="checkbox" data-pref="smallTalk" aria-label="${esc(tr('settings.smallTalk'))}" ${prefs.smallTalk!==false?'checked':''}>`)+line(esc(tr('settings.size')),`<input type="range" aria-label="${esc(tr('settings.size'))}" min="80" max="232" value="${prefs.size}" data-pref="size">`)+toggle('voice',tr('settings.voice'))+line(esc(tr('settings.launch')),`<input aria-label="${esc(tr('settings.launch'))}" type="checkbox" data-pref="launch" ${cfg.launch?'checked':''}>`):''}</div>`+(native?`<div class="card"><h2>${esc(tr('settings.modelTitle'))}</h2>${line(`<p>${esc(cfg.model||tr('settings.localReply'))}</p><small>${esc(cfg.host||tr('settings.notConfigured'))}</small>`,button(esc(tr('settings.configure')),'configure','settings'))}<p class="small">${cfg.needsKey?`<strong class="red">${esc(tr('settings.needsKeyStrong'))}</strong><br>`:''}${esc(tr('settings.modelHint',{protocol:cfg.protocol||''}))}</p>${line(esc(tr('settings.modelArt')),`<input type="checkbox" id="modelArt" aria-label="${esc(tr('settings.modelArt'))}" ${p.modelArt?'checked':''}>`)}<p class="small">${esc(tr('settings.modelArtHint'))}</p><div class="cluster">${cfg.host&&!cfg.needsKey?button(esc(tr('settings.test')),'test'):''}${button(esc(tr('settings.clear')),'clear')}</div></div><div class="card"><h2>${esc(tr('settings.agentTitle'))}</h2><p class="small">${esc(tr('settings.agentHint',{inbox:cfg.inbox?tr('settings.inbox',{path:cfg.inbox}):''}))}</p><div class="agents">${(cfg.agents||[]).length?(cfg.agents||[]).map(a=>{const st=tr(a.configured?'settings.agentConnected':a.installed?'settings.agentInstalled':'settings.agentMissing');const ctl=a.id==='all'?button(esc(tr('settings.agentConnectAll')),'agentSetup:all','','solid'):!a.installed?'':a.configured?button(esc(tr('settings.agentDisconnect')),'agentSetup:'+a.id,'','ghost'):button(esc(tr('settings.agentConnect')),'agentSetup:'+a.id,'','solid');return line(`<div><b>${esc(a.name)}</b><br><small>${esc(st)}${a.installed&&!a.reply?' · '+esc(tr('settings.agentNotifyOnly')):''}</small></div>`,agentSetupBusy===a.id?`<button disabled>${esc(tr('settings.agentProcessing'))}</button>`:ctl)}).join(''):`<p class="small">${esc(tr('settings.agentScanHint'))}</p>`}</div><div class="cluster"><button data-action="agentScan">${esc(tr('settings.rescan'))}</button><button data-action="agentTest">${esc(tr('settings.testNotify'))}</button></div><p class="small">${esc(tr('settings.agentReplyHint'))}</p></div><div class="card"><h2>${esc(tr('settings.senseTitle'))}</h2>${toggle('apps',tr('settings.senseApps'))}${toggle('windows',tr('settings.senseWindows'))}${winHint}${toggle('battery',tr('settings.senseBattery'))}${toggle('mouse',tr('settings.senseMouse'))}${toggle('weather',tr('settings.senseWeather'))}${prefs.weather?`<p class="intro">${esc(tr('settings.weatherHint',{weather}))}</p><div class="cluster"><input id="lat" type="number" step="any" aria-label="${esc(tr('settings.lat'))}" placeholder="${esc(tr('settings.lat'))}" value="${esc(prefs.lat)}"><input id="lon" type="number" step="any" aria-label="${esc(tr('settings.lon'))}" placeholder="${esc(tr('settings.lon'))}" value="${esc(prefs.lon)}">${button(esc(tr('settings.updateWeather')),'weather')}</div>`:''}</div>`:`<p class="intro">${esc(tr('settings.demoHint'))}</p>`)+`<div class="card">${line(esc(tr('settings.reset')),button(esc(tr('settings.clearData')),'reset','','red'))}</div>`
}
function askWeather(){const {lat,lon}=state.prefs;if(Number.isFinite(lat)&&Number.isFinite(lon)){post('weather',{lat,lon});lastWeather=Date.now()}}
function pulse(available=true){
 pass(p);save();
 const now=Date.now(),pref=state.prefs;
 if(pref.weather&&now-lastWeather>3600000)askWeather();
 if(!available||waiting||page||gameId)return;
 if(p.sleeping){if(p.energy>=93){p.sleeping=false;act('idle');save()}else post('act',{text:'sleep',seconds:80});return}
 if(mode==='工作'){
  if(now-lastActivity>3000000){act('idle',tr('spend.stretch'));lastActivity=now}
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
  if(/music|音乐|spotify/i.test(name)){key='play';line=tr('spend.music')}
  else if(/excel|numbers|表格|word|pages|xcode/i.test(name)){key='read';line=tr('spend.work')}
  else if(/photo|照片|illustrator/i.test(name)){key='draw';line=tr('spend.photo')}
 }
 lastApp=name;
 if(data.battery<21&&prevBattery>=21)line=tr('spend.lowBattery');
 prevBattery=data.battery??100;
 const create=key==='draw'&&p.artDay!==day;
 if(mode==='陪伴'&&!create&&state.prefs.windows&&cfg.windowsActive&&Math.random()<0.45){key='perch';line=tr('life.moment.perch')}
 const speak=state.prefs.smallTalk!==false&&now-(p.lastRemark||0)>=(mode==='陪伴'?15:30)*60000;
 if(speak)p.lastRemark=now;
 p.lastMoment=key;p.bored-=key==='play'?15:6;p.joy+=1;limit(p);
 if(key==='read')collect(p,'item:blueBookmark');
 record(p,tr('spend.record.'+key));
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
  stopChat();draft='';shot='';clearTimeout(poseTimer);closeView();if(native)post('minimize');setRoster(d);if(!native)go('menu');if(!p.sleeping)act('talk',tr('roster.hello',{name:petName(pet)}));save();break
 }
 case 'notice':toast(d.text);break;
 case 'preview':preview=d;pop(`<h2>${esc(tr('import.title',{name:d.name}))}</h2><p>${esc(d.personality)}</p><div class="gallery">${Object.values(d.images).map(src=>`<img alt="${esc(tr('import.previewAlt'))}" src="${src}">`).join('')}</div><small>${esc(tr('import.hint',{count:d.count}))}</small>`,()=>post('accept'),tr('import.use'),tr('import.cancel'),()=>post('discard'));break;
 case 'done':pending=d.text;deliver();break;
 case 'error':waiting=false;pending='';draft=question;question='';if(page){render();toast(d.text)}else bubble(d.text+tr('chat.errorResend'));if(agentQueue.length)scheduleAgentSpeech(1500);break;
 case 'shot':shot=d.src||'';showShot();if(page==='chat')post('layout',{text:'chat'});break;
 case 'mic':if(page!=='chat')break;recording=!d.done;if(d.done&&d.text)toast(d.text);else if(d.text)draft=d.text;if(page==='chat')render();break;
 case 'sense':spendTime(d);break;
 case 'artwork':
  if(d.id!==pet.id)break;
  p.artDay=d.day;
  if(d.title){
   collect(p,'art:'+d.title);
   record(p,tr('art.record',{title:d.title,method:d.method,note:d.note,name:d.name}));
   if(d.speak&&!waiting&&!page&&!p.sleeping)bubble(tr('art.bubble',{title:d.title}));
  }
  save();break;
 case 'agents':onAgentEvents(d.events);break;
 case 'agentStatus':cfg.agents=d.agents||[];cfg.inbox=d.inbox||'';if(page==='settings')render();break;
 case 'agentSetupDone':agentSetupBusy='';if(page==='settings')render();break;
 case 'agentReply':agentReplied(d);break;
 case 'weather':if(state.prefs.weather){const cold=d.temperature_2m<12,rain=d.weather_code>=51;weather=`${d.temperature_2m} °C · ${tr(rain?'weather.umbrella':cold?'weather.coat':'weather.walk')}`;post('gear',{text:rain?'umbrella.fill':cold?'scarf.fill':d.weather_code<2?'sunglasses.fill':''});if(page==='settings')render()}break;
 case 'event':
  lastActivity=Date.now();
  if(d.value==='tap'&&!waiting)doAction('talk',p.sleeping?tr('event.tapDream'):p.bond>45?tr('event.tapBond'):tr(pet.id==='cat'?'event.tapCat':'event.tapStar'));
  else if(d.value==='drop'&&!waiting){p.joy=Math.max(0,p.joy-1);bubble(tr('event.drop'));save()}
  else if(d.value==='found'){interact(p,'play');collect(p,'item:hideBadge');record(p,tr('event.foundRecord'),new Date(),'together');act('talk',tr('event.foundSay'));save()}
  else if(d.value==='timeout')bubble(tr('event.timeout'));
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
 case 'snack':doAction('eat',tr('action.thanksSnack',{food:tr('feed.'+id)}));break;
 case 'replay':{const line=p.history.findLast(m=>m.role==='assistant')?.content;dismiss();if(line)bubble(line);break}
 case 'dance':doAction('dance',tr('action.dance'));break;
 case 'read':doAction('read',tr('action.read'));break;
 case 'draw':doAction('draw',tr('action.draw'));if(native)post('draw',{speak:true});break;
 case 'sleep':doAction(p.sleeping?'talk':'sleep',p.sleeping?tr('action.wake'):tr('action.goodnight'));break;
 case 'shelf':pop(`<h2>${esc(tr('shelf.title'))}</h2><div class="cluster">${p.shelf.map(s=>`<span class="stamp">${esc(shelfLabel(s))}</span>`).join('')||esc(tr('shelf.empty'))}</div>`,null,'',tr('shelf.close'));break;
 case 'photo':snap();break;
 case 'photos':pop(`<h2>${esc(tr('photos.title'))}</h2><div class="photos">${p.photos.map(q=>`<div><img src="${img(q.pose)}" alt="${esc(tr('action.photoAlt'))}"><small>${esc(q.at)}</small></div>`).join('')||esc(tr('photos.empty'))}</div>`,null,'',tr('photos.close'));break;
 case 'day':pop(`<h2>${esc(tr('confirm.deleteDay'))}</h2>`,()=>{p.events=p.events.filter(e=>e.d!==id);save();render()},tr('confirm.delete'));break;
 case 'add':edit(-1);break;case 'edit':edit(Number(id));break;case 'forget':p.memory.splice(Number(id),1);save();render();break;
 case 'choose':if(native)post('select',{text:id});else nativeEvent('roster',{pets,id});break;
 case 'remove':pop(`<h2>${esc(tr('confirm.removePet'))}</h2><p>${esc(tr('confirm.removePetNote'))}</p>`,()=>post('remove',{text:id}),tr('confirm.remove'));break;
 case 'configure':if(waiting){toast(tr('confirm.stopFirst'));break}post(a);break;
 case 'example':case 'import':case 'unshot':post(a);break;
 case 'shot':if(!cfg.host||cfg.needsKey){toast(tr('confirm.configureImage'));return}if(!waiting)post('capture');break;
 case 'mic':if(page!=='chat')break;recording=!recording;post('mic');render();break;
 case 'send':send();break;
 case 'cancelChat':stopChat();dismiss();break;
 case 'test':if(waiting)toast(tr('confirm.stopFirst'));else post('test');break;
 case 'clear':case 'reset':pop(`<h2>${esc(tr(a==='reset'?'confirm.clearTitleReset':'confirm.clearTitleChat'))}</h2><p>${esc(tr('confirm.clearNote'))}</p>`,()=>{stopChat();if(a==='reset'){post('stopArt');p=state.lives[pet.id]=newLife()}else p.history=[];draft='';shot='';post('unshot');save();render()},tr('confirm.clear'));break;
 case 'agentSeen':agentSeen();render();break;
 case 'read':{const t=agentTasks().find(x=>x.id===id);if(t&&!t.seen){t.seen=true;agentQueue=agentQueue.filter(x=>x!==t.id);save();render()}break}
 case 'reply':openReply(id);break;
 case 'agentSetup':{const a=(cfg.agents||[]).find(x=>x.id===id);if(!a||agentSetupBusy)break;agentSetupBusy=id;post('agentSetup',{agent:id,on:!a.configured});render();break}
 case 'agentTest':post('agentTest');toast(tr('toast.testSent'));break;
 case 'agentScan':post('agentScan');break;
 case 'screenSettings':case 'windowCheck':post(a);break;
 case 'weather':{let lat=$('#lat').valueAsNumber,lon=$('#lon').valueAsNumber;if(!(Math.abs(lat)<=90&&Math.abs(lon)<=180))return toast(tr('toast.invalidCoords'));Object.assign(state.prefs,{lat,lon});save();askWeather();break}
 }
});
document.addEventListener('input',e=>{if(e.target.id==='input')draft=e.target.value});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open&&!e.isComposing){dismiss();return}if(e.target.id==='input'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send()}});
document.addEventListener('change',e=>{let el=e.target,k=el.dataset.pref;if(el.id==='modelArt'){p.modelArt=el.checked;if(!p.modelArt)post('stopArt');save();return}if(!k)return;let val=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;if(k==='launch'){post('launch',{value:val});return}state.prefs[k]=val;if(k==='windows'&&val&&native)post('windowAccess');if(k==='lang')I18n.setLang(val);if(k==='weather'&&!val){weather='';post('gear',{text:''})}applyPrefs();if(mode!=='陪伴')post('act',{text:'idle',seconds:15});save();render()});
if(native)post('ready');else{
 const pack=(id,name,personality)=>({id,name,personality,
   images:Object.fromEntries(Object.keys(verbs).slice(0,9).map(k=>[k,`assets/${id}/${k}.png`]))});
 const star=pack('star',tr('pet.star.name'),tr('pet.star.personality'));
 const cat=pack('cat',tr('pet.cat.name'),tr('pet.cat.personality'));
 let state={};try{state=JSON.parse(localStorage.getItem('mochi-demo'))||{}}catch{}
 boot({pets:[star,cat],id:star.id,state});setInterval(pulse,30000)
}
