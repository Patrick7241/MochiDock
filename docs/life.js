'use strict';
const I=typeof I18n!=='undefined'?I18n:require('./i18n.js');
const lt=(k,v)=>I.t(k,v);
const dateKey=(now=new Date())=>[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
const stats={joy:'心情',energy:'精力',food:'饱腹',curiosity:'好奇',bond:'亲密',bored:'无聊'};
const verbs={idle:'发呆',walk:'散步',talk:'聊天',sleep:'睡觉',eat:'吃东西',dance:'听歌',read:'读书',draw:'画画',play:'打游戏',jump:'蹦跳',chase:'追鼠标',hide:'躲藏'};
function newLife(time=Date.now()) {return {joy:84,energy:78,food:73,curiosity:82,bond:12,bored:18,at:time,sleeping:false,events:[],memory:[],history:[],shelf:[],photos:[],scores:{}}}
function limit(p){for(const k in stats)p[k]=Math.min(100,Math.max(0,p[k]))}
function record(p,body,at=new Date(),tag=''){
 const d=dateKey(at),h=at.toTimeString().slice(0,5);p.events.push(tag?{d,h,body,tag}:{d,h,body});p.events=p.events.slice(-400);
}
function pass(p,now=Date.now()){
 const hours=Math.min(24,Math.max(0,(now-p.at)/3600000));p.at=now;
 if(hours>=.5){const n=Math.floor(hours*60);p.energy+=Math.min(45,hours*9);record(p,lt('life.pass.text',{n,what:lt(p.sleeping?'life.pass.sleep':hours>3?'life.pass.away':'life.pass.read')}));if(hours>3)collect(p,'item:moonShell')}
 p.food-=hours*6;p.energy+=hours*(p.sleeping?32:-4);p.bored+=hours*(p.sleeping?-3:9);p.curiosity+=hours*5;p.joy+=hours*(p.food<20 || p.bored>80?-6:1);limit(p);
}
function collect(p,key){if(!p.shelf.includes(key))p.shelf.push(key)}
function interact(p,key){
 pass(p);p.sleeping=key==='sleep';p.bond+=.8;p.bored-=12;p.joy+=3;
 if(key==='eat'){p.food+=32;p.joy+=4}
 if(key==='read'||key==='draw')p.curiosity-=22;
 if(key==='read')collect(p,'item:blueBookmark');
 if(key==='play'||key==='dance'){p.energy-=6;p.bored-=20}
 if(key==='talk')p.curiosity+=6;
 limit(p);
}
function remember(p,s){const value=s.trim().slice(0,240);if(value && !p.memory.includes(value))p.memory=[value,...p.memory].slice(0,80)}
function diary(p){let days=new Map();for(const e of p.events){if(!days.has(e.d))days.set(e.d,[]);days.get(e.d).push(e)}return [...days].reverse().map(([d,rows])=>{const together=rows.some(e=>e.tag==='together'||e.body.includes('一起'));return {d,rows,body:rows.slice(-8).map(e=>e.body).join(' ')+' '+lt(together?'life.diary.together':'life.diary.calm')}})}
function nextMoment(mode,first=false,now=Date.now()){
 const minutes=first?1+Math.random():mode==='陪伴'||mode==='company'?3+Math.random()*4:6+Math.random()*6;
 return now+Math.round(minutes*60000)
}
function moment(p,now=new Date()){
 const day=dateKey(now);
 if(p.artDay!==day && p.lastMoment!=='draw')return ['draw',lt('life.moment.idea')];
 const options=[['play',lt('life.moment.record')],['read',lt('life.moment.readAgain')],['draw',lt('life.moment.brush')],['play',lt('life.moment.oneMore')],['read',lt('life.moment.page')]];
 if(p.bored>45)options.push(['play',lt('life.moment.good')]);
 if(p.energy<30)options.push(['read',lt('life.moment.slow')]);
 const choices=options.filter(([key])=>key!==p.lastMoment);
 return choices[Math.floor(Math.random()*choices.length)]
}
if(typeof module!=='undefined')module.exports={newLife,pass,interact,diary,remember,record,moment,nextMoment,stats,verbs};
