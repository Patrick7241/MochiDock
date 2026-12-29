'use strict';
const dateKey=(now=new Date())=>[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
const stats={joy:'心情',energy:'精力',food:'饱腹',curiosity:'好奇',bond:'亲密',bored:'无聊'};
const verbs={idle:'发呆',walk:'散步',talk:'聊天',sleep:'睡觉',eat:'吃东西',dance:'听歌',read:'读书',draw:'画画',play:'打游戏',jump:'蹦跳',chase:'追鼠标',hide:'躲藏'};
function newLife(time=Date.now()) {return {joy:84,energy:78,food:73,curiosity:82,bond:12,bored:18,at:time,sleeping:false,events:[],memory:[],history:[],shelf:[],photos:[],scores:{}}}
function limit(p){for(const k in stats)p[k]=Math.min(100,Math.max(0,p[k]))}
function record(p,body,at=new Date()){
 const d=dateKey(at),h=at.toTimeString().slice(0,5);p.events.push({d,h,body});p.events=p.events.slice(-400);
}
function pass(p,now=Date.now()){
 const hours=Math.min(24,Math.max(0,(now-p.at)/3600000));p.at=now;
 if(hours>=.5){const n=Math.floor(hours*60);p.energy+=Math.min(45,hours*9);record(p,`分别了 ${n} 分钟。我${p.sleeping?'睡了一觉':hours>3?'去海滩捡了贝壳，又回家打了个盹':'读了几页书，还给窗台的花浇了水'}。`);if(hours>3)collect(p,'月白贝壳')}
 p.food-=hours*6;p.energy+=hours*(p.sleeping?32:-4);p.bored+=hours*(p.sleeping?-3:9);p.curiosity+=hours*5;p.joy+=hours*(p.food<20 || p.bored>80?-6:1);limit(p);
}
function collect(p,key){if(!p.shelf.includes(key))p.shelf.push(key)}
function interact(p,key){
 pass(p);p.sleeping=key==='sleep';p.bond+=.8;p.bored-=12;p.joy+=3;
 if(key==='eat'){p.food+=32;p.joy+=4}
 if(key==='read'||key==='draw')p.curiosity-=22;
 if(key==='read')collect(p,'蓝色书签');
 if(key==='play'||key==='dance'){p.energy-=6;p.bored-=20}
 if(key==='talk')p.curiosity+=6;
 limit(p);
}
function remember(p,s){const value=s.trim().slice(0,240);if(value && !p.memory.includes(value))p.memory=[value,...p.memory].slice(0,80)}
function diary(p){let days=new Map();for(const e of p.events){if(!days.has(e.d))days.set(e.d,[]);days.get(e.d).push(e)}return [...days].reverse().map(([d,rows])=>({d,rows,body:rows.slice(-8).map(e=>e.body).join(' ')+(rows.some(e=>e.body.includes('一起'))?' 有人一起玩，今天的时间过得特别快。':' 海边的风吹进来了，我想把今天好好收起来。')}))}
function nextMoment(mode,first=false,now=Date.now()){
 const minutes=first?1+Math.random():mode==='陪伴'?3+Math.random()*4:6+Math.random()*6;
 return now+Math.round(minutes*60000)
}
function moment(p,now=new Date()){
 const day=dateKey(now);
 if(p.artDay!==day && p.lastMoment!=='draw')return ['draw','我有个新点子。'];
 const options=[['play','刚才差一点就破纪录啦。'],['read','这个故事，我想再读一遍。'],['draw','我在试一支新画笔。'],['play','再玩一局就收手。'],['read','这里有一页，写得真好。']];
 if(p.bored>45)options.push(['play','今天手感不错。']);
 if(p.energy<30)options.push(['read','慢一点也没关系。']);
 const choices=options.filter(([key])=>key!==p.lastMoment);
 return choices[Math.floor(Math.random()*choices.length)]
}
if(typeof module!=='undefined')module.exports={newLife,pass,interact,diary,remember,record,moment,nextMoment};
