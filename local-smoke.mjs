import worker from './dist/server/index.js';
import http from 'node:http';
const map=new Map();
const BUCKET={
 async get(key){const obj=map.get(key);return obj?{etag:obj.etag,json:()=>JSON.parse(obj.json)}:null},
 async put(key,json,{onlyIf}){
  if((onlyIf.etagMatches&&onlyIf.etagMatches!==map.get(key)?.etag)||(onlyIf.etagDoesNotMatch&&map.has(key)))return null;
  map.set(key,{json,etag:crypto.randomUUID()});return true
 },list:async()=>({objects:[]})
};
export const server=http.createServer(async(req,res)=>{
 let body='';for await(const s of req)body+=s;
 const r=await worker.fetch(new Request('http://127.0.0.1:8123'+req.url,{method:req.method,headers:req.headers,body:body||undefined}),{BUCKET},{waitUntil(){}});
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(await r.text())
}).listen(Number(process.env.RUNE_PORT??8123),'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port));
