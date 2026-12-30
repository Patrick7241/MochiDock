import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {mkdirSync} from 'node:fs';
import life from '../docs/life.js';
import {runNotifyChecks} from './notify.mjs';
const a=life.newLife(),b=life.newLife();
life.remember(a,'hello');life.remember(a,'hello');assert.deepEqual(a.memory,['hello']);assert.deepEqual(b.memory,[]);
life.pass(a,a.at+26*3600000);assert.equal(a.food,0);assert.equal(life.diary(a).length,1);
life.interact(a,'eat');assert.equal(a.food,32);life.interact(a,'sleep');assert(a.sleeping);
life.interact(a,'play');assert(!a.sleeping);assert(b.history.length===0);
life.interact(b,'draw');assert.deepEqual(b.shelf,[]);
const now=new Date(2026,11,29,9);
assert.equal(life.moment(b,now)[0],'draw');
b.artDay='2026-12-29';
for(let i=0;i<100;i++){
  const [key,line]=life.moment(b,now);
  assert(['read','play','draw'].includes(key));assert.notEqual(key,b.lastMoment);
  assert([...line].length<=20);b.lastMoment=key;
  const delay=life.nextMoment('安静',false,0);assert(delay>=360000&&delay<=720000);
}
console.log('Life and stationary activities OK');
runNotifyChecks();
mkdirSync('.build',{recursive:true});
execFileSync('swiftc',['-swift-version','5','Sources/Data.swift','Sources/L10n.swift','Sources/Chat.swift','Sources/Brush.swift','Sources/Painting.swift','Sources/LifeFolder.swift','Sources/Agents.swift','Tests/Protocols.swift','-o','.build/checks'],{stdio:'inherit'});
const server=createServer(async(req,res)=>{
  const [,mode,...rest]=req.url.split('/');const path=rest.join('/');
  if(mode==='redirect'){res.writeHead(302,{Location:'/never'});return res.end()}
  if(mode==='denied'){res.writeHead(401);return res.end()}
  assert.equal(req.method,'POST');let raw='';for await (const chunk of req)raw+=chunk;
  const d=JSON.parse(raw),h=req.headers;
  if(mode==='art'){
    assert.equal(path,'chat/completions');assert.equal(d.messages.length,2);
    const context=JSON.parse(d.messages[1].content);
    assert.deepEqual(context.记忆,['喜欢花园','喜欢雨','喜欢音乐']);
    assert.equal(context.近期主题,'游戏机');assert(!raw.includes('not-sent'));
    const content=JSON.stringify({title:'春天来信',marks:[[0,2,60,36,20,20],[1,3,10,30,30,20,20,40],[2,4,2,60,36,60,72],[0,1,60,36,10,10],[0,0,56,36,1,1],[0,0,64,36,1,1]]});
    res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({choices:[{message:{content}}]}));
  }
  assert(raw.includes('SYS')&&raw.includes('TEST')&&raw.includes('YQ=='));
  const bearer=()=>assert.equal(h.authorization,'Bearer fixture');
  let packet,full;
  switch(path){
    case 'chat/completions':
      bearer();assert.equal(d.messages.at(-1).content[1].type,'image_url');
      packet=content=>({choices:[{delta:{content}}]});full={choices:[{message:{content:'你好'}}]};break;
    case 'responses':
      bearer();assert.equal(d.instructions,'SYS');assert.equal(d.input.at(-1).content[1].type,'input_image');
      packet=delta=>({type:'response.output_text.delta',delta});full={output:[{content:[{text:'你好'}]}]};break;
    case 'messages':
      assert.equal(h['x-api-key'],'fixture');assert.equal(h['anthropic-version'],'2023-06-01');assert.equal(d.system,'SYS');assert.equal(d.messages.at(-1).content[1].source.data,'YQ==');
      packet=text=>({type:'content_block_delta',delta:{text}});full={content:[{text:'你好'}]};break;
    case 'models/demo:streamGenerateContent?alt=sse':
      assert.equal(h['x-goog-api-key'],'fixture');assert.equal(d.contents[1].role,'model');assert.equal(d.contents[2].parts[1].inlineData.data,'YQ==');
      packet=text=>({candidates:[{content:{parts:[{thought:true,text:'hidden'},{text}]}}]});full=packet('你好');break;
    case 'api/chat':
      assert.equal(h.authorization,undefined);assert.deepEqual(d.messages.at(-1).images,['YQ==']);
      packet=content=>({message:{content}});full=packet('你好');break;
    default:assert.fail('Unexpected route');
  }
  if(mode==='json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(full,null,2))}
  const nd=path==='api/chat';res.setHeader('Content-Type',nd?'application/x-ndjson':'text/event-stream');
  for(const word of ['你','好'])res.write((nd?'':'data: ')+JSON.stringify(packet(word))+(nd?'\n':'\n\n'));
  res.end(nd?'':'data: [DONE]\n\n');
});
server.listen(0,'127.0.0.1');await once(server,'listening');
try{
  const checks=spawn('.build/checks',[`http://127.0.0.1:${server.address().port}`],{stdio:'inherit'});
  const [code]=await once(checks,'exit');assert.equal(code,0);
}finally{server.close()}
