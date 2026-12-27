const reply=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'no-store'}});
const bad=msg=>reply({error:msg},400);
const idChars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const seconds={open:8,cast:16,reward:24,done:0};
async function handle(req,bucket){
 const msg=await req.json();
 if(!msg||!(/^[a-f0-9-]{36}$/.test(msg.token)))return bad('입장 정보를 확인하세요.');
 const {token,op}=msg;
 const face=Number.isInteger(msg.face)&&kits[msg.face]?msg.face:null;
 let code=msg.code;
 if(op==='create')code=Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>idChars[v%32]).join('');
 if(!/^[A-Z2-9]{8}$/.test(code))return bad('초대 코드를 확인하세요.');
 const key='v2/'+code;
 for(let retry=0;retry<5;retry++){
  const now=Date.now();
  const obj=await bucket.get(key);
  let r=obj?await obj.json():null;
  let dirty=false;
  if(op==='create'){
   if(r)return bad('방 만들기를 다시 시도하세요.');
   r={users:[token],faces:[face??0,2],ready:[false,false],expires:now+1800000,version:0};dirty=true
  }
  if(!r||r.closed||r.expires<now)return bad('방이 종료됐거나 초대 코드가 만료됐습니다.');
  let i=r.users.indexOf(token);
  if(i<0&&op==='join'&&r.users.length===1){i=1;r.faces[i]=face??2;r.users.push(token);dirty=true}
  if(i<0)return bad('이미 두 사람이 입장한 방입니다.');
  let d=r.match?Object.assign(Object.create(Duel.prototype),{builds:[]},r.match):null;
  const prev=d?.seq,cast=d?.phase==='cast';
  if(op==='leave'){r.closed=true;dirty=true}
  else if(!d){
   if(op==='choose'&&!r.ready[i]&&Number.isInteger(msg.face)&&msg.face>=0&&msg.face<=7){r.faces[i]=msg.face;dirty=true}
   r.builds??=[balanced,balanced];
   if(op==='ready'&&typeof msg.value==='boolean'&&r.ready[i]!==msg.value){
    if(msg.value){
     if(!validDeck(msg.deck))return bad('덱 구성이 올바르지 않습니다. 새로고침 후 다시 입장하세요.');
     r.builds[i]=msg.deck;
    }
    r.ready[i]=msg.value;dirty=true
   }
   if(r.ready.every(Boolean)){d=new Duel(r.faces,r.builds);dirty=true}
  }else if(d.phase!=='done'){
   if(now>=r.end){d.timeout();dirty=true}
   else if(op==='action'&&d.act(i,msg))dirty=true
  }
  if(d&&prev!==d.seq){
   r.end=now+seconds[d.phase]*1000+(cast?1800:0);
   r.fx=cast?d.last:null
  }
  if(d)r.match=d;
  if(dirty){
   r.version++;r.expires=now+1800000;
   const updated=await bucket.put(key,JSON.stringify(r),{onlyIf:obj?{etagMatches:obj.etag}:{etagDoesNotMatch:'*'},customMetadata:{expires:String(r.expires)}});
   if(!updated)continue
  }
  if(op==='poll'&&msg.version===r.version)return reply({unchanged:true});
  const base={code,host:i===0,faces:r.faces,ready:r.ready,count:r.users.length,version:r.version};
  if(!d)return reply({...base,ownDeck:r.ready[i]?r.builds[i]:null});
  const state=d.view(i);
  return reply({...base,state,waiting:d.locked[i]!==null,ms:Math.max(0,r.end-Date.now()),fx:r.fx?.[i]})
 }
 return reply({retry:true},503)
}
async function cleanup(bucket){
 const {objects}=await bucket.list({prefix:'v2/',include:['customMetadata'],limit:128});
 const old=objects.filter(o=>Number(o.customMetadata?.expires)<Date.now()-3600000);
 if(old.length)await bucket.delete(old.map(o=>o.key))
}
export default {async fetch(req,env,ctx){
 const path=new URL(req.url).pathname;
 if(path==='/room'&&req.method==='POST'){
  if(req.headers.get('Content-Type')!=='application/json'||Number(req.headers.get('Content-Length'))>2048)return bad('요청 오류');
  if(Math.random()<.01)ctx.waitUntil(cleanup(env.BUCKET));
  return handle(req,env.BUCKET)
 }
 if(path==='/'||path==='/index.html')return new Response(page,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-cache'}});
 return new Response('Not found',{status:404})
}}
