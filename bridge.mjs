import http from 'node:http'
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
import {readFile} from 'node:fs/promises'
import {TikTokLiveConnection,WebcastEvent,ControlEvent} from 'tiktok-live-connector'
const handle=process.argv[2]?.replace(/^@/,'')
if(!handle||!/^([a-zA-Z0-9._]+|--test)$/.test(handle))throw Error('node bridge.mjs @tenkenh')
const files=['index.html','bundle.js','three.js','temple.png','neon.png','sun.png','moon.png','sky.png','spirit.png','extra.png']
for(let i=0;i<8;i++)files.push('hero'+i+'.webp');
for(let i=0;i<3;i++)for(let clip of ['intro','wait','orders','support','enter','fight','win','realm','ultimate'])files.push('voice/'+i+'-'+clip+'.mp3')
const clients=new Set();
const voiceCache=new Map(),speeches=[];
const model=process.env.VOLT_PIPER_MODEL;
let voiceWorker=null;
function namedVoice(text,style){
 if(!model||!text||text.length>130||![0,1,2].includes(style)||speeches.length>=5)return Promise.resolve(null);
 const key=style+' '+text;
 if(voiceCache.has(key))return Promise.resolve(voiceCache.get(key));
 if(!voiceWorker){
  const dir=fileURLToPath(new URL('.',import.meta.url));
  voiceWorker=spawn('python3',[dir+'announcer.py','--worker','--model',model,'--effects',dir],{stdio:['pipe','pipe','inherit']});
  const gone=()=>{voiceWorker=null;while(speeches.length)speeches.shift().resolve(null)};
  voiceWorker.on('error',gone).on('exit',gone);voiceWorker.stdin.on('error',()=>{});
  createInterface({input:voiceWorker.stdout}).on('line',line=>{
   const request=speeches.shift();if(!request)return;
   const audio=line==='-'?null:Buffer.from(line,'base64');
   if(audio?.length){
    if(voiceCache.size>100)voiceCache.delete(voiceCache.keys().next().value);
    voiceCache.set(request.key,audio);
   }
   request.resolve(audio);
  });
 }
 return new Promise(resolve=>{
  speeches.push({key,resolve});voiceWorker.stdin.write(JSON.stringify({text,style})+'\n')
 });
}

let status='Đang chờ kết nối'
const send=(r,e)=>r.write('data: '+JSON.stringify(e)+'\n\n')
function publish(e){for(let c of clients)send(c,e)}
function state(name){status=name;console.log(name);publish({type:'status',name})}
function relay(type,d){
 const u=d.user||{},uid=u.userId||u.uniqueId
 if(!uid)return
 if(type==='gift'&&Number(d.giftDetails?.giftType??d.giftType??d.gift?.type)===1&&!Number(d.repeatEnd))return
 const mid=d.common?.msgId||d.msgId
 publish({type,userId:String(uid),name:u.nickname||u.uniqueId,comment:d.comment,giftName:d.giftDetails?.giftName||d.gift?.name||d.giftName,eventId:mid?String(mid):undefined,count:Number(type==='like'?d.likeCount??d.count:d.repeatCount)||1})
}
http.createServer(async(req,res)=>{
 if(req.headers.host!=='127.0.0.1:8787'||req.method!=='GET'){res.writeHead(403);return res.end()}
 let path=req.url.split('?')[0].slice(1)||'index.html'
 if(path==='voice'){
 const params=new URL(req.url,'http://127.0.0.1').searchParams;
 const audio=await namedVoice(params.get('text'),Number(params.get('style')));
 if(!audio?.length){res.writeHead(503);return res.end()}
 res.setHeader('Content-Type','audio/mpeg');return res.end(audio)
 }
 if(path==='events'){
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'})
 clients.add(res);req.on('close',()=>clients.delete(res));send(res,{type:'status',name:status})
 if(handle==='--test')setTimeout(()=>{for(let i=1;i<=6;i++)relay('chat',{user:{userId:i,nickname:'Test '+i},comment:'join '+i,msgId:i})},500)
 return
 }
 if(!files.includes(path)&&!/^voice\/(?:skill-\d{3}|gift-thanks)\.mp3$/.test(path)&&!/^sfx\/[a-z-]+\.mp3$/.test(path)){res.writeHead(404);return res.end()}
 try{let data=await readFile(new URL(path,import.meta.url));res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.png')?'image/png':path.endsWith('.webp')?'image/webp':path.endsWith('.mp3')?'audio/mpeg':'text/html; charset=utf-8');res.end(data)}
 catch{res.writeHead(500);res.end()}
}).listen(8787,'127.0.0.1',()=>console.log('http://127.0.0.1:8787/?live=1'))
if(handle==='--test')state('Kiểm thử • Không nối TikTok')
else{
 const source=new TikTokLiveConnection(handle,{processInitialData:false,apiKey:process.env.EULER_API_KEY})
 let retry
 function reconnect(){clearTimeout(retry);state('Mất kết nối • Thử lại sau 30 giây');retry=setTimeout(connect,30000)}
 async function connect(){
 try{await source.connect();state('TikTok LIVE • @'+handle)}
 catch(e){console.error(e.message);reconnect()}
 }
 source.on(ControlEvent.ERROR,e=>console.error(e.message))
 source.on(ControlEvent.DISCONNECTED,reconnect)
 source.on(WebcastEvent.CHAT,e=>relay('chat',e))
 source.on(WebcastEvent.MEMBER,e=>relay('member',e))
 source.on(WebcastEvent.GIFT,e=>relay('gift',e))
 source.on(WebcastEvent.LIKE,e=>relay('like',e))
 connect()
}
