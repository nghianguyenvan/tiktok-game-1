const T=THREE,$=s=>document.querySelector(s),R=new T.WebGLRenderer({canvas:$('#scene'),antialias:true,preserveDrawingBuffer:true}),world=new T.Scene,cam=new T.PerspectiveCamera(43,9/16,.05,75),g=$('#hud').getContext('2d'),V=T.Vector3,{sin,cos,PI,min,max,abs,hypot,sqrt,atan2}=Math,cl=x=>max(0,min(1,x)),sm=x=>cl(x)**2*(3-2*cl(x)),win=(t,a,b,c,d)=>sm((t-a)/(b-a))*(1-sm((t-c)/(d-c)))
R.setSize(540,960,false);world.background=new T.Color(0x09102e);world.fog=new T.FogExp2(0x18204d,.043)
const tex=new T.TextureLoader().load('sky.png',a=>a.colorSpace=T.SRGBColorSpace)
const sky=new T.Mesh(new T.PlaneGeometry(75,42),new T.MeshBasicMaterial({map:tex,fog:false}));sky.position.set(0,4,-25);world.add(sky)
world.add(new T.HemisphereLight(0xfff3ff,0x857cff,1.32))
for(let [x,y,z,c,i] of [[3,7,4,0xffeee0,2.45],[-3,3,-4,0x279dff,4],[5,2,-4,0xff258f,4]]){let a=new T.DirectionalLight(c,i);a.position.set(x,y,z);world.add(a)}
const mats={},cols=[0xffbd15,0x1de9ff,0xff395e,0xa96aff,0x3fffb4,0xffebbf],hex=c=>'#'+c.toString(16).padStart(6,'0')
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function mesh(p,geo,c,x,y,z,lit=true){
 const k=c+'_'+lit;
 const mat=mats[k]??=(lit?new T.MeshStandardMaterial({color:c,roughness:.47,metalness:.23}):new T.MeshBasicMaterial({color:c}));
 return put(p,new T.Mesh(geo,mat),x,y,z);
}
const crew=[{s:0,c:cols[0],dir:1,color:"#ffc02a"},{s:1,c:cols[1],dir:-1,color:"#44dfff"}],names=['Thiên Vũ','Băng Lam'],queue=[],fx=[],held=new Set,keys='jklui',titles=[['Tam liên trảm','Lôi thăng','Ảnh bộ','Thiên Long Giáng Thế'],['Hàn nguyệt','Băng trụ','Tuyết ảnh','Băng Phượng Niết Bàn']]
const say=s=>$('#msg').textContent=s,now=()=>performance.now()/1000
let active=false,mode='ready',winner=null,post=0,t=0,clock=0,last=0,shake=0,hold=0,rate=1,mute=false,cinema=true,ac,seed=245,wins=0,buffer=null,log=[],demo=false
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const point=put(world,new T.PointLight(0xffdc86,0,5),0,1,1)
function unlock(){
 if(!ac&&window.AudioContext){
  ac=new AudioContext();
  initCombatAudio(ac);
  void loadSoundTextures(ac);
 }
 ac?.resume();
}
addEventListener('pointerdown',unlock)
let practice=false
function previewCombo(){
 reset();practice=true;crew[0].x=-2.08;crew[1].x=2.08;seed=(Date.now()>>>0)
 $('#practice').classList.add('on');$('#manual').hidden=true;say('Hai AI tự đấu • Chọn chiến binh và cõi trong phần Đấu tập.')
}
$('#practice').onclick=()=>{previewCombo();loadout()}
function reset(auto=false){
 abandonRecording();
 if(!auto&&demo){
 if(linked)return
 if(phase==='fight'||phase==='enter'){for(let a of [...pair].reverse())if(a!==king){queue.unshift(a);waiting.add(a.id)}}
 refresh();rate=1;$('#speed').textContent='1×'
 pair=[];wins=0;names.splice(0,2,'Thiên Vũ','Băng Lam')
 }
 crew.forEach((p,i)=>setHero(p,auto?(i?1:2):+$(i?'#rival':'#fighter').value))
 if(!auto)names.splice(0,2,...crew.map(p=>roster[p.el].name))

 practice=false;$('#practice').classList.remove('on')

 $('#livepanel').hidden=!auto;$('#manual').hidden=auto;
 demo=auto;mode='duel';active=true;winner=null;seed=245;post=t=hold=shake=0;buffer=null;fx.length=0;ultimateScene=null;cinematicMix(false);clearGiftPresentation();held.clear()
 crew.forEach((p,j)=>Object.assign(p,{x:j?1.03:-1.03,v:0,knock:0,hp:100000,mp:65,cd:Array(roster[p.el].moves.length).fill(0),previous:-1,counter:0,ward:0,burn:0,burnAt:0,root:0,evade:0,slow:0,guardGift:0,charge:0,act:null,block:false,guard:-4,hurt:-4,launch:-4,step:0,nextFoot:0,rebound:null,trail:[],ai:j?.9:.16,buff:0,next:0,plan:0,stun:0,shift:0}))
 $('#cmd').hidden=true;$('#go').textContent=auto?'1 vs AI':'Chơi lại 1v1';$('#pause').textContent='Dừng';say(auto?'Gõ JOIN để giữ đài. Đủ hai người sẽ tự bắt đầu.':'A / D di chuyển · S đỡ · J K L I dùng chiêu · U tuyệt kỹ')}
function liveCommand(s,n){order(s,n)}
function ready(){reset();active=false;mode='ready';$('#cmd').hidden=false;$('#go').textContent='Chơi 1 vs AI';say('J đánh • K hất tung • L né • U triệu hồi')}
function toggle(){if(replayPlayback){$('#replay-pause').click();return}if(!demo&&(mode==='ready'||winner!==null)){reset();return}active=!active;held.clear();$('#pause').textContent=active?'Dừng':'Tiếp tục'}
$('#go').onclick=()=>{reset();loadout()};$('#cmd').onclick=()=>reset();$('#pause').onclick=toggle
$('#cam').onclick=e=>{cinema=!cinema;e.target.textContent=cinema?'Camera theo trận':'Camera cố định'}
$('#sound').onclick=e=>{mute=!mute;if(mute)hush();syncAudioSettings();e.target.textContent=mute?'Âm tắt':'Âm bật'}
$('#speed').onclick=e=>{rate=rate==1?.35:1;e.target.textContent=rate+'×'}
function press(k){
 if(replayPlayback)return;
 if(mode==='ready')reset()
 if(!active||winner!==null||demo||practice)return
 held.add(k);let id=keys.indexOf(k)
 if(id<0)return
 let p=crew[0]
 if(p.cd[id]>t)return say('Chiêu hồi sau '+(p.cd[id]-t).toFixed(1)+' giây.')
 if(p.mp<skillFor(p,id).mp)return say('Cần '+skillFor(p,id).mp+' MP.')
 buffer={id,until:t+.58}
}
for(let b of document.querySelectorAll('[data-k]')){
 let k=b.dataset.k;b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);press(k)};b.onlostpointercapture=()=>held.delete(k)}
onkeydown=e=>{if(e.target.matches('input,select,button')&&e.key==='Enter'||e.target.matches('input,select')||e.repeat)return;let k=e.key.toLowerCase();if('adsjklui'.includes(k)){unlock();press(k)}if(k===' '||k==='enter'){e.preventDefault();unlock();toggle()}}
onkeyup=e=>held.delete(e.key.toLowerCase());onblur=()=>held.clear()
function attack(p,k){
 const skill=skillFor(p,k);
 if(ultimateScene||!skill||p.cd[k]>t||p.act||p.stun>t||p.mp<skill.mp)return false;
 const end=skill.hit+(k===3?.85:skill.self?.24:.34);
 p.act={k,skill,start:t,marks:[skill.hit],n:0,end,targetX:crew[1-p.s].x,replayStart:replayRecording?.time};
 p.previous=k;
 p.block=false;p.cd[k]=t+skill.cd;p.mp-=skill.mp;
 if(skill.status==='dodge')p.evade=t+.42;
 if(skill.status==='shield'&&!skill.self)p.ward=t+1.4;
 combatSound(p,skill,'windup');
 announceSkill(p,skill,k===3);
 if(k===3)startUltimate(p);
 if(!p.s&&!demo&&!replayBuilding)say(skill.name);
 return true;
}
function ult(){return crew.find(p=>p.act?.k===3)}
const idealRanges=[2.7,3.5,2.8,3.7,2.15,3.05,4.45,4.85];
function chooseAutoMove(p,q,d){
 const ready=roster[p.el].moves.map((skill,k)=>({skill,k})).filter(({skill,k})=>
  p.cd[k]<=t && p.mp>=skill.mp && (skill.self||d<=skill.reach+(skill.rush?1.8:isRushing(skill)?.6:0))
 );
 if(!ready.length)return false;
 const incoming=q.act&&!q.act.n?q.act.skill.hit-(t-q.act.start):Infinity;
 const threat=incoming>=0&&incoming<.61&&!q.act.skill.self&&d<=q.act.skill.reach+.55;
 const healthy=p.hp/(renderingReplayFrame?.maxHp??(demo?HP:100000));
 const choices=ready.map(({skill,k})=>{
  let score=1.8+rnd()*1.7-(p.previous===k?2.65:0);
  const role=skill.role;
  if(k===3)score+=2.05+(p.plan===3?.9:0)+(q.hp<34000?1:0);
  if(!role)score+=k===0?(p.mp<20?1.7:.24):.68;
  if(role==='approach')score+=d>2.4?2.4:-.05;
  if(role==='ranged')score+=d>3.1?1.95:.48;
  if(role==='zone')score+=q.act&&incoming>.22?2.3:.74;
  if(role==='finish')score+=healthy<.35?.95:1.1;
  if(role==='finish'&&(q.root>t||q.slow>t||q.stun>t))score+=1.6;
  if(role==='guard'||role==='counter'){
   if(!threat||incoming<skill.hit+.035||p.ward>t||p.counter>t||p.evade>t)return {k,score:-Infinity};
   score+=p.plan===2?3.55:p.plan===1?2.05:2.65;
  }
  if(role==='charge'){
   if(threat||p.mp>65||d<2.3)return {k,score:-Infinity};
   score+=p.mp<32?2.75:1.15;
   if(p.plan===3)score+=1.05;
   if(skill.status==='recover'&&healthy<.6)score+=.8;
  }
  if(p.plan===1&&['approach','finish','zone'].includes(role))score+=.75;
  if(p.plan===2&&role==='ranged')score+=.65;
  return {k,score};
 });
 const best=choices.reduce((a,b)=>a.score>b.score?a:b);
 return best.score>-Infinity&&attack(p,best.k);
}

function step(p,dt){
 let q=crew[1-p.s],d=abs(q.x-p.x),v=0,guard=false
 if(p.act&&t-p.act.start>=p.act.end)p.act=null
 if(!p.act&&p.stun<=t){
 if(p.s||demo||practice){
 const desired=idealRanges[p.el]+(p.plan===2?.4:p.plan===1?-.55:0);
 const incoming=q.act&&!q.act.n?q.act.skill.hit-(t-q.act.start):Infinity;
 if(d>desired+.42)v=2.4;
 else if(d<desired-.53&&p.mp>=9)v=-1.65;
 else if(p.mp<9&&d>1.65)v=1.8;
 else v=.38*sin(t*3.7+p.s*2);
 if(t>=p.ai&&!ult()){
  if(chooseAutoMove(p,q,d))p.ai=t+p.act.end+.13+rnd()*.22;
  else p.ai=t+.11;
 }
 if(q.act&&incoming>=0&&incoming<.51&&q.act.reads===undefined){
  q.act.reads=rnd()<(p.plan===2?.56:p.plan===1?.23:.36);
  q.act.guardLead=rnd()<.24?.23:.45;
 }
 guard=!p.act&&q.act?.reads&&!q.act.skill.self&&incoming>=0&&incoming<q.act.guardLead&&d<=q.act.skill.reach+.3;
 }else{
 v=(+held.has('d')-held.has('a'))*2.52;guard=held.has('s')
 if(buffer&&t>buffer.until)buffer=null
 if(buffer&&!(ult()&&buffer.id===3)&&attack(p,buffer.id))buffer=null
 }}
 if(ultimateScene)return;
 if(p.act){
 let {start,skill}=p.act,z=t-start
 if(isRushing(skill))v=d>1.16?win(z,0,.10,skill.hit,.16+skill.hit)*(skill.rush||(skill.fx==='flash'?9:5.9)):0
 }
 if(guard&&!p.block)p.guard=t
 p.block=guard&&!p.act&&p.stun<=t;p.shift+=((p.block?1:0)-p.shift)*(1-Math.exp(-dt*21))
 p.v+=((p.block?v*.22:v)*p.dir-p.v)*(1-Math.exp(-dt*19))
 p.x+=(p.knock+(p.root>t?0:p.v*(p.slow>t?.53:1)))*dt;p.knock*=Math.exp(-9*dt);p.step+=dt*p.v*p.dir*5.8
 if(abs(p.v)>1.05&&t>=p.nextFoot&&!p.act&&p.root<=t&&t-p.launch>1){
  p.nextFoot=t+.27+(.41/(1+abs(p.v)));arenaSound('foot',p.s);
 }
 p.mp=min(100,p.mp+dt*(p.plan===3?5.7:3.2))
 if(p.burn>t&&p.burnAt<=t){p.hp=max(0,p.hp-420);p.burnAt=t+.36}

}
function resolve(p,elapsed=t-p.act?.start){
 const a=p.act;if(!a||a.n||elapsed+1e-8<a.skill.hit)return;
 soundActionBeat(p,elapsed);
 a.n=1;
 const q=crew[1-p.s],skill=a.skill,ultimate=a.k===3;
 if(skill.self){
  const hpCap=demo?HP:100000;
  if(skill.status==='shield')p.ward=t+2.2;
  if(skill.status==='counter')p.counter=t+1.05;
  if(skill.status==='retreat'){p.evade=t+.65;p.knock=-p.dir*4.9}
  if(skill.status==='charge'||skill.status==='recover')p.mp=min(100,p.mp+(skill.status==='charge'?21:14));
  if(skill.status==='recover')p.hp=min(hpCap,p.hp+2700);
  combatSound(p,skill,'self');
  return;
 }
 const distance=abs(p.x-q.x);
 const miss=q.evade>t||distance>skill.reach||(skill.radius&&abs(q.x-a.targetX)>skill.radius);
 if(!miss&&q.counter>t){
  q.counter=0;q.mp=min(100,q.mp+7);
  p.hp=max(0,p.hp-3900);p.hurt=t;p.stun=t+.45;p.knock=-p.dir*3.3;p.act=null;
  hold=.07;shake=.026;combatSound(q,skill,'counter',p);
  markReplay(p,a,ultimate?'ultimate':'parry');
  fx.push({j:p.s,time:t,c:q.color,miss:false,big:false,n:'PHẢN KÍCH −3900'});
  return;
 }
 const parry=q.block&&t-q.guard<.32;
 let dmg=Math.round((p.plan===1?1.16:1)*(q.plan===2?.8:1)*skill.damage*(1+p.buff/100)*(1-q.guardGift/100)*(parry?.09:q.block?.36:q.ward>t?.56:1));
 if(!miss){
  if(skill.status==='shatter'&&(q.root>t||q.slow>t))dmg=Math.round(dmg*1.35);
  q.hp=max(0,q.hp-dmg);q.hurt=t;q.heavy=ultimate;q.knock=p.dir*(parry?.3:ultimate?5.5:2);
  if(!q.block){
   switch(skill.status){
    case 'burn':q.burn=t+1.47;q.burnAt=t+.32;break;
    case 'slow':q.slow=t+1.4;break;
    case 'root':q.root=t+.88;break;
    case 'lift':q.launch=t;break;
    case 'drain':q.mp=max(0,q.mp-9);break;
    case 'pull':q.knock=-p.dir*3.2;break;
    case 'stagger':q.stun=t+.46;break;
    case 'push':q.knock=p.dir*5.1;break;
    case 'charge':p.mp=min(100,p.mp+12);break;
    case 'leech':p.hp=min(demo?HP:100000,p.hp+Math.floor(dmg*.2));break;
    case 'heal':p.hp=min(demo?HP:100000,p.hp+3350);break;
   }
  }
  if(parry){p.knock=-p.dir*4;p.stun=t+.47;p.act=null}
  p.mp=min(100,p.mp+(ultimate?0:8));q.mp=min(100,q.mp+(parry?17:5));
  hold=ultimate?.105:parry?.073:.033;shake=ultimate?.09:.027;
  combatSound(p,skill,parry?'parry':q.block?'block':q.ward>t?'ward':'hit',q);
 }
 if(miss)combatSound(p,skill,q.evade>t?'evade':'miss',q);
 markReplay(p,a,ultimate?'ultimate':parry&&!miss?'parry':!miss&&!q.block&&a.k===0?'hit':null);
 fx.push({j:q.s,time:t,c:p.color,miss,big:ultimate,n:miss?'NÉ':(parry?'PHẢN ':q.block?'ĐỠ ':'')+'−'+dmg})
}
function advanceGame(dt){
 if(mode==='ready'){clock+=dt;return}
 if(!active)return
 if(ultimateScene){advanceUltimate(dt);return}
 if(demo&&liveTick(dt)||winner!==null)return
 if(hold>0){hold-=dt;return}
 clock+=dt;t+=dt;
 if(demo&&Math.floor(t/15)>Math.floor((t-dt)/15))for(let p of crew){p.plan=p.next||p.plan||1+Math.floor(rnd()*3);p.next=0}
 shake*=Math.exp(-16*dt)
 for(let p of crew){step(p,dt);if(ultimateScene)return}
 let [l,r]=crew;l.x=max(-3.2,min(2.18,l.x));r.x=min(3.2,max(-2.18,r.x))
 if(r.x-l.x<.96){let m=(l.x+r.x)/2;l.x=m-.48;r.x=m+.48}
 for(let p of crew)if(p.hp>0){soundActionBeat(p,actionTime(p));resolve(p)}
 while(fx.length&&t-fx[0].time>.73)fx.shift()
 if(t>=90||!l.hp||!r.hp){winner=l.hp===r.hp?Number(rnd()<.5):l.hp>r.hp?0:1;if(demo){crown();return}if(practice){say(names[winner]+' thắng · Bấm Xem AI đấu để chơi lại');return}$('#cmd').hidden=false;$('#cmd').textContent='ĐẤU LẠI';say(names[winner]+' giữ ngai • '+'Nhấn Đấu lại để phục thù.')}
}
const pool=new T.Group;world.add(pool)
const crystal=new T.OctahedronGeometry(1),shards=[]
for(let j=0;j<36;j++){
 let a=mesh(pool,crystal,j%2?0x58cbff:0xb0faff,0,0,0);shards.push(a)
}

function project(o,x=0,y=0,z=0){let v=o.localToWorld(new V(x,y,z)).project(cam);return [270+270*v.x,480-480*v.y]}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function text(str,x,y,n,c='#fff',w=510){g.font='900 '+n+'px Arial';g.fillStyle=c;g.textAlign='center';g.shadowColor='#020216';g.shadowBlur=7;g.fillText(str,x,y,w);g.shadowBlur=0}
function path(points,c,w){g.beginPath();points.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}}
function glow(x,y,r,c){let grad=g.createRadialGradient(x,y,0,x,y,max(.1,r));grad.addColorStop(0,'white');grad.addColorStop(.28,c+'de');grad.addColorStop(1,c+'00');rect(x-r,y-r,r*2,r*2,grad)}
function circle(x,y,r,c,w){g.beginPath();g.arc(x,y,r,0,2*PI);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function lightning(x,y,X,Y,c,j){let pts=[];for(let n=0;n<=15;n++){let l=n/15;pts.push([x+(X-x)*l+sin(n*54+j+Math.floor(clock*27))*sin(l*PI)*22,y+(Y-y)*l])}path(pts,c+'65',12);path(pts,c,5);path(pts,'#fff',2)}
const auraMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},c:{value:new T.Color()},k:{value:0}},vertexShader:`varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec2 q;uniform vec3 c;uniform float k,t;
float pulse(float f){return .008/(.008+abs(f));}
void main(){float r=length(q),a=atan(q.y,q.x),e=0.;
for(int i=0;i<3;i++){float w=float(i)*2.094;
 float z=a+3.*r-5.*t+w;float waves=.04*sin(16.*z+14.*t)+.02*sin(z*37.-9.*t);
 e+=pulse(r-.46-.16*sin(2.*z)-waves)*(.6+.4*sin(z+4.*t));}
 float d=clamp((t-1.45)*2.2,0.,1.);e+=pulse(r-d)*d*3.;
 gl_FragColor=vec4(c+vec3(.3)*e,min(1.,e)*k*(1.-smoothstep(.7,1.,r)));}`})
const aura=new T.Mesh(new T.PlaneGeometry(3.8,3.8),auraMat);world.add(aura)
const art=[new Image,new Image];art[0].src='sun.png';art[1].src='moon.png';art.push(new Image);art[2].src='extra.png'
function save(x=0,y=0,r=0,s=1,b=s){g.save();g.translate(x,y);g.rotate(r);g.scale(s,b)}
function end(){g.restore()}
const shapes=new Map()
function inked(d,f,c,w=1){let a=shapes.get(d);if(!a){a=new Path2D(d);shapes.set(d,a)}if(f){g.fillStyle=f;g.fill(a)}if(c){g.lineWidth=w;g.strokeStyle=c;g.stroke(a)}}
function inkline(pts,c,w){path(pts,c+'36',w*4);path(pts,c,w);path(pts,'#ffffee',w*.32)}
function bolt(x,y,X,Y,c,z,scale=1){
 let pts=[],k=Math.floor(clock*26)+z*13
 for(let j=0;j<=23;j++){
 let f=j/23,r=sin(PI*f)*scale,dx=sin(j*23+k)*13+sin(j*1.4+k)*14,dy=cos(j*3.71+k)*13
 let a=x+(X-x)*f+r*dx,b=y+(Y-y)*f+r*dy;pts.push([a,b])
 if(j%6===3)path([[a,b],[a+dx,b+dy],[a+dx*1.7,b+dy-4],[a+dx*3,b+dy*3]],c,1.25)}
 inkline(pts,c,3*scale)
}
const spirit=new Image;spirit.src='spirit.png'
const pieces=[[3,0,503,448],[519,83,500,314],[1024,72,510,371],[22,511,465,511],[517,513,499,510],[1030,511,505,513]]
let spiritTexture=spirit
const spellCache=new Map()
function textureFor(p){
 let hue=demo?elements[p.el][4]+worldId*36:0
 if(!hue||!spirit.naturalWidth)return spirit
 if(!spellCache.has(hue)){
 let surface=document.createElement('canvas')
 surface.width=spirit.width;surface.height=spirit.height
 let ctx=surface.getContext('2d')
 ctx.filter='hue-rotate('+hue+'deg)';ctx.drawImage(spirit,0,0)
 if(spellCache.size>=2)spellCache.delete(spellCache.keys().next().value)
 spellCache.set(hue,surface)
 }
 return spellCache.get(hue)
}
function limb(id,x,y,w,h){
 if(spirit.naturalWidth)g.drawImage(spiritTexture,...pieces[id],x,y,w,h)
}
function serpent(u,hit){
 const c='#ffac26'
 // Sweep the neck backwards from the skull along a travelling wave.
 function spine(i){
 let z=i/25
 return [-57-i*23+75*z*sin(z*8-u*4),-5-94*sin(z*8.8+.23*sin(6*u))*(1.1-z*.4)-hit*z*226+39*z*cos(u*6-z*11)]
 }
 for(let j=25;j>=1;j--){
 let [x,y]=spine(j),[X,Y]=spine(j-1),w=1.12-.85*j/25
 save(x,y,atan2(Y-y,X-x),1,w)
 limb(1,-39,-66,91,113);end()
 if(j===5||j===8){save(x,y,.79-.63*hit+.26*sin(5*u+j),j===5?1:.8);limb(2,-22,-21,134,104);end()}
 }
 save(-20,5,.3-.31*hit+.18*sin(6*u));limb(2,-33,-6,142,119);end()
 save(0,0,-.04+.08*sin(u*6))
 limb(0,-195,-123,280,249)
 g.globalCompositeOperation='lighter'
 glow(17,-4,11,c);glow(21,32,28+12*sin(u*12),c)
 for(let i=0;i<10;i++){
 let pts=[]
 for(let j=0;j<34;j++){
 let z=j/33
 pts.push([-12-330*z,4-i*4+z*(65*sin(z*8-7*u+i*.41)-56+13*i)])
 }
 path(pts,i%2?'#ffc34094':'#ff6b1370',.7+i%3)
 }
 end()
}
function phoenix(u,hit){
 let beat=sin(u*6.7-1),lift=.27*beat+.58*hit
 for(let j=-4;j<=4;j++){
 save(-33,46,-.67+.21*j+.22*sin(u*5+j*.56),1.27+.23*cos(j),.95)
 limb(5,-252,-187,257,191);end()
 }
 function wing(side){
 save(-22,35,side*(-.13+lift*.73),side*(side<0?.77:1),.86+.17*beat)
 for(let j=0;j<9;j++){
 save(-45,-18,-.62+j*.132+.14*sin(6.7*u-j*.26),1-.025*j)
 limb(5,-215,-182,228,186);end()
 }
 limb(4,-224,-201,245,262)
 end()
 }
 wing(-1)
 save(0,0,.16+.19*hit+.09*cos(u*6.7))
 limb(3,-108,-114,182,209)
 g.globalCompositeOperation='lighter';glow(35,-68,9,'#61ebff');end()
 wing(1)
 for(let i=0;i<16;i++){
 let z=(i*.39+u*.76)%1
 save(-68-218*z,45+76*sin(i*7+u*3)*z,z*3+i,.18-.12*z)
 limb(5,-80,-80,162,162);end()
 }
}
function spell(p,u){
 let q=crew[1-p.s],x=q.X,y=q.Y-153*q.S,c=p.color,dir=p.dir
 let show=win(u,.12,.66,1.95,2.38),hit=sm((u-1.52)/.42)
 if(!show)return
 let X=270+dir*((p.skin?-12:45)-225*(1-sm((u-.15)/.89))+16*sin(u*5))
 let Y=(p.skin?355:310)+24*cos(u*6)
 X+=(x-dir*(p.skin?54:49)-X)*hit;Y+=(y-(p.skin?-22:75)-Y)*hit
 save();g.globalAlpha=show
 save(X,Y,0,1,.81);g.globalCompositeOperation='lighter';g.globalAlpha*=.31;glow(0,0,300,c);end()
 for(let i=0;i<64;i++){
 let z=(i*.618+u*.68)%1,b=i*2.4+z*1.8,l=40+236*z
 save(X+l*cos(b),Y+.71*l*sin(b),b+.93)
 g.globalAlpha*=sin(PI*z)
 path([[0,0],[11+i%19,0],[2,1+i%3]],i%3?c:'#fff');end()
 }
 if(!p.skin)for(let j=0;j<5;j++)bolt(X-57,Y-40,j*146,56+sin(j*5)*102,c,j,.64)
 let size=(.44+.64*show+.1*hit)*(p.skin?.98:1.06)
 save(X,Y,(p.skin?.07+.76*hit:.11+.66*hit)*dir,dir*size,size)
 if(p.skin)phoenix(u,hit);else serpent(u,hit)
 end()
 if(u>1.36){
 let ax=X+dir*(p.skin?78:37),ay=Y+(p.skin?-29:49),f=sm((u-1.48)/.46)
 save();g.globalCompositeOperation='lighter'
 glow(ax,ay,8+f*49,c)
 for(let j=-3;j<=3;j++){
 let bx=ax+(x-ax)*f+j*6*f,by=ay+(y-ay)*f
 if(!p.skin)bolt(ax,ay,bx,by,c,j,1.24*f+.04)
 else{
 let h=cl(f*1.6-abs(j)*.17)
 save(ax+(bx-ax)*h+j*47*sin(h*PI),ay+(by-ay)*h,atan2(by-ay,bx-ax)-PI/2+j*.29)
 path([[0,0],[-7,-66*h],[0,-167*h],[8,-68*h]],'#48b9ffad')
 path([[0,0],[-2,-66*h],[0,-148*h],[4,-68*h]],'#efffff');end()
 }}
 end()}
 end()
}
function eruption(p,u){
 let f=win(u,1.88,1.96,2.04,2.59)
 if(!f)return
 let q=crew[1-p.s],z=cl((u-1.88)/.71),c=p.color
 save(q.X,q.Y-148*q.S);g.globalCompositeOperation='lighter';g.globalAlpha=f
 for(let j=0;j<38;j++){
 let a=j*2.4,r=(.32+.67*sin(7*j)**2)*410*(1-(1-z)**3)
 save(0,0,a)
 path([[r,0],[r-97*(1-z),-2],[r+25,0],[r-57,3]],j%3?c:'#fff')
 end()}
 glow(0,0,240*(1-z),c);save(0,0,.08,.98,.034);glow(0,0,530,c);end()
 save(0,143,0,1,.19)
 circle(0,0,405*sqrt(z),c,7);circle(0,0,365*sqrt(z),'white',3)
 end();end()
}
// Time, weight shift, compression, spine pitch, upper arm, elbow, sword,
// counter-arm, lead foot reach, knee rise, chest rotation
// Atlas bounds, stance pivot, hilt and tip in source pixels.
const sprites=[
[[8,0,240,309,151,305,122,184,227,269],
[319,12,590,309,452,304,479,137,577,62],
[623,49,919,311,752,304,767,177,905,147],
[924,68,1230,311,1082,304,1033,173,934,214],
[0,334,290,619,159,613,110,373,7,430],
[314,319,580,618,467,612,467,335,351,360],
[606,361,997,619,742,613,886,466,991,453],
[950,396,1254,618,1063,613,1120,581,1236,610],
[0,715,279,941,156,923,85,838,3,870],
[317,621,590,928,433,919,512,676,578,625],
[614,624,871,921,762,909,719,648,630,686],
[891,704,1254,927,1027,922,1165,795,1249,790],
[0,976,289,1254,163,1245,122,1142,223,1204],
[300,946,614,1232,451,1181,392,1110,462,1182],
[641,1055,910,1254,743,1241,774,1220,896,1238],
[940,918,1208,1254,1102,1248,1075,962,1087,919]],
[[14,0,269,309,153,302,129,186,254,269],
[308,23,623,309,462,299,483,135,611,45],
[624,29,922,309,755,297,752,146,908,101],
[931,52,1231,309,1086,297,1051,138,943,154],
[7,336,283,615,165,607,118,384,19,440],
[309,320,588,615,470,605,417,340,319,362],
[596,363,945,615,745,601,843,449,935,431],
[914,422,1254,614,1042,599,1147,564,1243,598],
[0,725,280,925,175,914,91,826,8,864],
[321,618,605,933,432,922,533,669,596,623],
[626,618,862,919,753,903,718,645,639,722],
[881,726,1254,914,1033,909,1157,788,1246,784],
[23,977,289,1246,177,1233,125,1132,221,1203],
[338,989,620,1221,461,1178,389,1129,470,1197],
[634,1049,916,1247,760,1227,770,1210,908,1236],
[961,908,1201,1252,1112,1238,1088,956,1088,909]]]
const more=[[10,19,298,310,155,300,163,177,287,176],[329,0,603,310,458,300,527,88,588,8],[626,0,941,304,761,300,849,51,930,9],[911,63,1254,305,1040,297,1174,205,1245,270],[0,367,291,616,162,606,105,475,13,483],[312,380,654,615,440,603,562,512,649,502],[644,289,882,622,783,614,785,350,785,292],[965,330,1254,595,1075,580,1178,478,1248,540]]
for(let s=0;s<2;s++)for(let a of more)sprites[s].push(a.map((v,i)=>v+(i%2?625*s:0)))
const sheets=[]
function prepare(){
 for(let img of art){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=1254
 let b=canvas.getContext('2d');b.drawImage(img,0,0)
 let rgba=b.getImageData(0,0,1254,1254)
 for(let i=3;i<rgba.data.length;i+=4)rgba.data[i]=(rgba.data[i]-67)*1.51
 b.putImageData(rgba,0,0);sheets.push(canvas)
 }
}
const clips=[
 [[0,16],[.06,17],[.117,4],[.19,5],[.248,18],[.292,6],[.354,19],[.418,7],[.473,21],[.533,6],[.58,18],[.649,17],[.715,4],[.798,5],[.852,18],[.895,11],[.98,19],[1.049,7],[1.12,16]],
 [[0,16],[.09,20],[.18,8],[.34,21],[.411,6],[.47,18],[.529,9],[.668,22],[.802,10],[.897,23],[.99,9],[1.086,22],[1.16,10],[1.28,23],[1.439,7],[1.5,14],[1.63,16]],
 [[0,16],[.065,8],[.163,20],[.232,3],[.348,2],[.401,11],[.558,6],[.662,19],[.727,16]],
 [[0,16],[.12,14],[.278,17],[.374,9],[.492,22],[.61,15],[1.51,5],[1.69,18],[1.797,6],[1.894,11],[2.08,19],[2.22,7],[2.39,14],[2.57,16]]]
function drawRig(p){
 const act=p.act;
 const clip=act?(act.k<4?act.k:act.skill.self?1:isRushing(act.skill)?2:0):-1;
 let s=p.el===1?1:p.el===2?0:p.skin,k=clip,u=act?t-act.start:0,d=t-p.hurt,l=t-p.launch
 let id=0,dx=0,dy=0,breath=sin(clock*3.7+s),sy=1+.012*breath,scale=1.13
 if(k>=0){
 let visualTime=k===3?u:cl(u/p.act.end)*[1.21,1.71,.8][k];
 for(let [at,n] of clips[k])if(visualTime>=at)id=n
 let wind=win(u,0,.16,.2,.32)
 dx=-14*wind
 for(let m of p.act.marks)dx+=21*win(u,m-.124,m+.013,m+.056,m+.241)
 sy=1+.017*sin(17*u)
 }else if(p.stun>t)id=p.stun-t>.23?12:14
 else if(p.block)id=1
 else if(abs(p.v)>.44){
 let stride=(p.step*1.34+1000*PI)%(2*PI)
 id=[2,3,2,3][Math.floor(stride*2/PI)]
 dy=-abs(sin(stride))*10
 }else if(l<1.18)id=l<.76?13:l<1?12:14
 else if(d<.24)id=12
 else if(d<.34)id=16
 if(!p.block&&d<.31)dx-=win(d,-.01,.068,.09,.31)*(p.heavy?36:20)
 if(id===13)dy=-27
 if(id===15)dy+=sin(u*9)*6
 if(id===14||id===7&&s)scale*=1.06
 if(id===0)dx+=2*breath
 let [x,y,X,Y,c,f,h,b,H,B]=sprites[s][id]
 let size=p.S*scale
 save(p.X+p.dir*dx*p.S,p.Y+dy*p.S,0,p.dir*size,size*sy)
 // Keep reaching weapons intact where adjacent frames share the same row.
 if(id===6||id===7||id===11||id===15||id===18||id===22){
 g.beginPath()
 if(id===6){g.rect(x-c,y-f,904-x,Y-y);g.rect(904-c,y-f,X-904,498-y)}
 if(id===7){g.rect(x-c,490-f,X-x,Y-490);g.rect(995-c,y-f,X-995,490-y)}
 if(id===11){g.rect(x-c,y-f,X-x,905-y);g.rect(x-c,905-f,1062-x,Y-905);g.rect(1099-c,905-f,X-1099,Y-905)}
 if(id===15){g.rect(x-c,949-f,X-x,Y-949);g.rect(1062-c,y-f,36,949-y)}
 if(id===18){g.rect(x-c,y-f,X-x,279+625*s-y);g.rect(x-c,279+625*s-f,125,26);g.rect(804-c,279+625*s-f,60,26)}
 if(id===22){g.rect(x-c,316+625*s-f,X-x,Y-316-625*s);g.rect(766-c,y-f,33,31)}
 g.clip()
 }
 if(demo&&(elements[p.el][4]||worldId||tier))g.filter="hue-rotate("+(elements[p.el][4]+worldId*36)+"deg) saturate("+(1+tier*.26)+")"
 g.drawImage(sheets[id>=16?2:s],x,y,X-x,Y-y,x-c,y-f,X-x,Y-y)
 end()
 let anchor=(a,b)=>[p.X+p.dir*(dx*p.S+(a-c)*size),p.Y+dy*p.S+(b-f)*size*sy]
 p.base=anchor(h,b);p.tip=anchor(H,B);p.sprite=id
 save();g.globalCompositeOperation='lighter'
 path([p.base,p.tip],p.color+'50',7);path([p.base,p.tip],p.color,2)
 glow(...p.tip,k>=0?12:5,p.color);end()
}
function swordFX(p){
 let v=p.act?t-p.act.start:0,live=p.act&&p.act.marks.some(m=>v>=m-.147&&v<m+.175)
 if(p.shift>.05){save(p.X+59*p.dir,p.Y-141*p.S,0,.35,1);g.globalAlpha=.78*p.shift
 let pts=Array.from({length:7},(_,n)=>[110*cos(n*PI/3+PI/6),110*sin(n*PI/3+PI/6)])
 path(pts,p.color+'38');path(pts,p.color,4);circle(0,0,120,p.color,2);end()}
 if(!live||p.act.k===3){p.trail=[];return}
 if(p.act.k!==3){
 let m=p.act.marks.find(n=>v>n-.145&&v<n+.175)
 if(m){
 save(p.X,p.Y-137*p.S,0,p.S*p.dir,p.S)
 let phase=(v-m+.145)/.32,rev=(p.act.k===1?p.act.marks.indexOf(m)===0:p.act.marks.indexOf(m)===1||p.act.k===2)?-1:1
 g.globalAlpha=sin(phase*PI)*.54;g.scale(1,rev)
 g.rotate((phase-.5)*1.97)
 let c=p.color
 g.beginPath();g.moveTo(-13,-185);g.bezierCurveTo(265,-192,288,131,74,163);g.bezierCurveTo(260,102,223,-148,-13,-185);g.fillStyle=c+'9c';g.fill()
 g.lineWidth=2;g.strokeStyle='white';g.shadowBlur=15;g.shadowColor=c;g.stroke()
 for(let j=0;j<7;j++){g.beginPath();g.arc(46,-5,177-j*3,-2+sin(j)*.5,.72+.12*j);g.lineWidth=j%2?1:2;g.strokeStyle=j%3===0?'#ffffff':c;g.stroke()}
 end()}}
 if(p.trail[0]?.time!==t)p.trail.unshift({time:t,a:p.tip,b:p.base})
 p.trail=p.trail.filter(z=>t-z.time<.129)
 save();g.globalCompositeOperation='lighter'
 for(let j=1;j<p.trail.length;j++){
 let m=p.trail[j-1],n=p.trail[j];g.globalAlpha=.36*cl(1-(t-n.time)/.129)
 let dx=m.a[0]-n.a[0],dy=m.a[1]-n.a[1]
 path([m.b,m.a,n.a,n.b],p.color)
 inkline([m.a,[m.a[0]-.5*dx+.12*dy,m.a[1]-.5*dy-.12*dx],n.a],p.color,5)}
 glow(...p.tip,24,p.color);end()
}
const arenaSkins=[
 {edge:'#6ce2ff',light:'#264c75',dark:'#101c35',trim:'#ad69fd',sides:8},
 {edge:'#efcb85',light:'#536178',dark:'#202e43',trim:'#c6edff',sides:8},
 {edge:'#af91ff',light:'#37305e',dark:'#13142b',trim:'#6ffff3',sides:12},
 {edge:'#ffac6c',light:'#66383d',dark:'#241229',trim:'#ffd697',sides:8}
];
function paintArena(){
 const skin=arenaSkins[visualRealm()];
 const rx=3.62,rz=3.4,N=skin.sides;
 const point=(angle,r=1,y=0)=>project(world,rx*r*cos(angle),y,rz*r*sin(angle));
 const polygon=(r,y=0)=>Array.from({length:N},(_,i)=>point(i*2*PI/N,r,y));
 const top=polygon(1),bottom=polygon(1,-.57);
 const base=g.createLinearGradient(0,500,0,770);
 base.addColorStop(0,skin.light);base.addColorStop(.52,skin.dark);base.addColorStop(1,'#070d20');
 for(let i=0;i<N;i++){
  const j=(i+1)%N;
  path([top[i],top[j],bottom[j],bottom[i]],i%2?skin.dark:skin.light);
 }
 const closed=pts=>[...pts,pts[0]];
 path(closed(bottom),skin.edge+'65',1.7);
 path(top,base);path(closed(top),skin.edge,2.2);
 path(closed(polygon(.94)),skin.trim+'a0',1.1);
 path(closed(polygon(.77)),skin.edge+'47',1);
 for(let i=0;i<N;i++){
  const a=i*2*PI/N;
  path([point(a,.36),point(a,.76),point(a+.07,.84),point(a+.07,.92)],skin.edge+'50',1.2);
  const [x,y]=point(a,.91);
  glow(x,y,7,skin.trim);
 }
 const runes=Array.from({length:49},(_,i)=>point(i*2*PI/48,.32));
 path(runes,skin.edge+'a0',1.7);
 path(closed(polygon(.22)),skin.trim+'85',1.2);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  path([point(a,.22),point(a-.17,.13),point(a,.084),point(a+.17,.13),point(a,.22)],skin.edge+'ac',1);
 }
 // Lights at the back edge give the platform depth without obscuring fighters.
 for(let i=0;i<5;i++){
  const a=PI+(i+.5)*PI/5;
  const [x,y]=point(a,.91),[X,Y]=point(a,.91,.49);
  path([[x-5,y],[x+5,y],[X+3,Y],[X-3,Y]],skin.dark);
  path([[x,y],[X,Y]],skin.edge+'a0',2);
  glow(X,Y,9,skin.edge);
 }
}

function drawArenaHeader(){
 const title=demo?realms[worldId]:realms[visualRealm()];
 rect(0,0,540,94,'#070c1ff5');
 rect(0,92,540,1,arenaSkins[visualRealm()].edge+'88');
 text(title.toUpperCase(),111,37,24,'#edf2ff',194);
 text(demo?'TRẬN '+(round+(phase==='result'?0:1))+'  ·  TẦNG '+(tier+1):practice?'AI TỰ ĐẤU':'ĐẤU TẬP',111,64,13,'#b8c8e8',196);
 text(demo&&['wait','call'].includes(phase)?'—':Math.max(0,Math.ceil(90-t)),270,59,44,'#fff6df');
 text(ultimateScene?'TẠM DỪNG':demo?(linked?'TIKTOK LIVE':'PHÒNG THỬ'):'LÔI ĐÀI',440,45,16,ultimateScene?'#ffd085':'#b8c8e8',160);
}
function drawFighterHud(){
 const width=126;
 const ideal=crew.map(p=>max(74,min(466,p.X)));
 if(ideal[1]-ideal[0]<142){
  const mid=max(145,min(395,(ideal[0]+ideal[1])/2));
  ideal[0]=mid-71;ideal[1]=mid+71;
 }
 for(let i=0;i<crew.length;i++){
  const p=crew[i],x=ideal[i],y=max(274,p.Y-328*p.S-65),left=x-width/2;
  const hp=cl(p.hp/(renderingReplayFrame?.maxHp??(demo?HP:100000))),mp=cl(p.mp/100);
  save();
  if(ultimateScene&&ultimateScene.fighter!==p)g.globalAlpha=.48;
  const activeSkill=p.act?.skill;
  if(activeSkill&&(!ultimateScene||p!==ultimateScene.fighter)){
   rect(x-77,y-29,154,23,'#080e25ee');rect(x-35,y-29,70,1,p.color);
   text(activeSkill.name,x,y-12,15,p.color,144);
  }
  rect(left-4,y,width+8,50,'#080d20ed');rect(left-4,y,width+8,1,p.color+'96');
  const name=(demo&&i===0&&king?'♛ ':'')+names[i];
  text(name,x,y+18,16,'#ffffff',width-2);
  rect(left,y+23,width,8,'#352637');rect(left,y+23,width*hp,8,p.color);
  rect(left,y+35,width,4,'#202946');rect(left,y+35,width*mp,4,'#82c8ff');
  rect(left+width*.6,y+34,1,6,'#fff2ae');
  if(abs(p.X-x)>12)path([[x,y+50],[p.X,y+56]],p.color+'6a',1);
  end();
 }
}

function draw(){
 let a=ult(),u=a?actionTime(a):0;
 let focus=cinema&&a?win(u,.03,.66,1.63,2.54):0;
 let mid=(crew[0].x+crew[1].x)/2;
 const fixed=replayDrawing&&$('#replay-camera').value==='fixed';
 const pan=ultimateScene&&!fixed?win(u,0,.46,1.34,ultimateScene.action.end):0;
 let X=(cinema&&!fixed?mid*.085:0)+(ultimateScene?ultimateScene.fighter.x*.37*pan:0);
 let power=win(u,.04,.63,1.92,2.49)
 for(let p of crew){
 let b=p.act,z=actionTime(p)
 p.air=win(t-p.launch,0,.46,.57,1.02)*1.16+(b&&!b.skill.self&&b.skill.status==='lift'?win(z,0,b.skill.hit*.68,b.skill.hit,b.end)*.42:0)+(b?.k===3?win(z,.24,.79,1.43,1.86)*.43:0)
 if(demo&&phase==="enter")p.air+=1.9*(1-sm((age-.28*p.s)/1.52))}
 const alt=max(...crew.map(p=>p.air));
 const Y=1.56+alt*.11;
 const z=16.65+focus*.42-2.45*pan;
 cam.position.set(X+shake*.45*sin(t*118),4.7+shake*.45*cos(t*145),z);
 cam.lookAt(X,Y,0);cam.updateMatrixWorld();
 point.position.set(a?(u<1.75?a.x:crew[1-a.s].x):mid,1,1);point.color.set(a?a.c:0xffb979);point.intensity=power*4+shake*45
 pool.visible=a?.el===1&&u>1.77&&u<2.64
 if(pool.visible)shards.forEach((o,j)=>{let f=win(u,1.77+j%6*.021,1.97+j%6*.021,2.24,2.64),r=.46+j%5*.155
 o.position.set(crew[1-a.s].x+r*cos(j*2.4),f*(.7+sin(j)*.38),sin(j*2.4)*r);o.scale.set(.112,1.15*f,.14);o.rotation.set(.43*sin(j),j,-.65*cos(j*2.4))})
 aura.visible=!!a
 if(a){aura.position.set(u<1.84?a.x:crew[1-a.s].x,1.14,-.39);auraMat.uniforms.t.value=u*.81;auraMat.uniforms.k.value=power*.74;auraMat.uniforms.c.value.set(a.c)}
 R.render(world,cam)
 g.setTransform(1.5,0,0,1.5,0,0);g.clearRect(0,0,540,960)
 rect(0,0,540,960,'rgba(1,4,22,'+(.2+power*.32)+')')
 if(demo||visualRealm())landscape()
 paintArena()
 if(!visualRealm())for(let j=0;j<172;j++){let x=(j*143.51-clock*82+540*100)%540,y=(j*461+clock*(610+j*2))%775;path([[x,y],[x-2,y+16]],'#acdaff42',.85)}
 for(let p of crew){
 let [x,y]=project(world,p.x,p.air,0),floor=project(world,p.x,0,0)[1]
 if(demo&&phase==="enter")x-=p.dir*260*(1-sm((age-.28*p.s)/1.52));p.X=x;p.Y=y;p.S=(y-project(world,p.x,p.air+1.72,0)[1])/322*(ultimateScene?.fighter===p?1+.23*pan:1)
 save(x,floor,0,p.S,p.S*.16);g.globalAlpha=.83;glow(0,0,109,p.color);circle(0,0,91,p.color,2);end()
 save(x,floor,0,p.S,p.S*.16);g.fillStyle='#030616bc';g.beginPath();g.arc(0,0,60,0,PI*2);g.fill();end()
 }
 if(demo&&(phase==="wait"||phase==="call")){liveHUD();drawGiftBanner();return}
 save();g.beginPath();g.rect(0,165,540,613);g.clip();
 if(ultimateScene)cinematicCharge(ultimateScene);
 for(let p of crew)if(!ultimateScene||ultimateScene.fighter===p)fxCore(p)
 for(let p of crew){
 drawLook(p)
 sigil(p)
 drawGiftBurst(p)
 }
 if(a&&['dragon','phoenix'].includes(a.act.skill.fx))eruption(a,u)
 for(let f of fx){
 if(ultimateScene&&!f.big)continue;
 let x=crew[f.j].X,y=crew[f.j].Y-155*crew[f.j].S,d=(ultimateScene?max(0,ultimateScene.elapsed-ultimateScene.action.skill.hit):t-f.time)/.75
 if(!f.miss){
 g.save();g.translate(x,y);g.globalAlpha=cl(1-d*1.7)
 let r=(1-(1-d)**4)*(f.big?214:76)
 circle(0,0,r,f.c,2);glow(0,0,cl(1-3*d)*(f.big?115:45)+1,f.c)
 for(let j=0;j<(f.big?36:18);j++){g.rotate(2.4);let z=(.59+.52*sin(j*33))*r;path([[z,0],[z+59*(1-d),1],[z,3]],j%2?f.c:'#fff')}g.restore()}
 g.globalAlpha=cl(2-2*d);text(f.n,max(85,min(455,x)),y-82-83*d,f.big?34:24,f.miss?'white':f.c);g.globalAlpha=1
 }
 end();
 drawArenaHeader();
 drawFighterHud();
 if(ultimateScene)cinematicTitle(ultimateScene);
 if(!demo){
  const q=crew[1],r=q.act?.marks[q.act.n]-(t-q.act?.start);
  const footer=practice?(winner===null?'TỰ ĐẤU 1V1   /   12 CHIÊU MỖI HỆ':'BẤM XEM AI ĐẤU ĐỂ CHƠI LẠI'):
   q.act&&r>0?q.act.skill.name:crew[0].block?'ĐANG ĐỠ':crew[0].mp>=60?'U  •  TUYỆT KỸ SẴN SÀNG':'ĐÁNH TRÚNG ĐỂ TÍCH NĂNG LƯỢNG';
  text(!active?'TẠM DỪNG':footer,270,819,21,'#ffdb77');
  const accents=crew.map(p=>p.act?.skill.name||'Đang chọn đòn');
  if(practice){
   text(accents[0],140,869,17,crew[0].color,230);
   text(accents[1],400,869,17,crew[1].color,230);
   text(realms[visualRealm()],270,914,16,'#abbadd');
  }else text('A / D di chuyển    ·    S đỡ đòn',270,875,18,'#abbadd');
 }
 if(!demo&&winner!==null){rect(0,366,540,180,'#03041bd9');text('♛    CHIẾN THẮNG',270,429,23,'#ffdc62');text(names[winner],270,497,47)}
 if(demo){liveHUD();drawGiftBanner();return}
 if(practice)return;
 for(let b of document.querySelectorAll('[data-k]')){let k=b.dataset.k,j=keys.indexOf(k);b.classList.toggle('down',held.has(k));if(j>=0){let p=crew[0],skill=skillFor(p,j),d=p.cd[j]-t;b.firstChild.nodeValue=skill.name;b.style.setProperty('--r',cl(1-d/skill.cd)*100+'%');b.firstElementChild.textContent=d>0?d.toFixed(1)+'s':p.mp<skill.mp?skill.mp+' MP':k.toUpperCase()}}
}

// Presentation clock advances while the simulation clock and both fighters are held.
let ultimateScene=null;
const actionTime=p=>ultimateScene?.fighter===p?ultimateScene.elapsed:t-p.act?.start;
function startUltimate(fighter){
 ultimateScene={fighter,action:fighter.act,elapsed:0,impact:false};
 cinematicMix(true);
}
function advanceUltimate(dt){
 const scene=ultimateScene;
 scene.elapsed=min(scene.action.end,scene.elapsed+dt);
 soundActionBeat(scene.fighter,scene.elapsed);
 if(!scene.impact&&scene.elapsed>=scene.action.skill.hit){
  scene.impact=true;
  resolve(scene.fighter,scene.elapsed);
 }
 if(scene.elapsed>=scene.action.end){
  scene.fighter.act=null;
  ultimateScene=null;
  hold=0;
  cinematicMix(false);
  if(!replayBuilding)flushDeferredGifts();
 }
}
function cinematicCharge(scene){
 const p=scene.fighter,rank=p.el<6?arenaSkins[visualRealm()].sides:12;
 const buildup=sm(scene.elapsed/scene.action.skill.hit);
 const fade=1-sm((scene.elapsed-scene.action.skill.hit)/.55);
 const x=p.X,y=p.Y-98*p.S;
 save();
 const shade=g.createRadialGradient(x,y,38,x,y,361);
 shade.addColorStop(0,'#04071900');shade.addColorStop(1,'#02040cca');
 rect(0,170,540,610,shade);
 g.globalCompositeOperation='lighter';g.globalAlpha=.65*fade;
 glow(x,y,73+57*buildup,p.color);
 save(x,p.Y,scene.elapsed*.2,1,.26);
 circle(0,0,54+80*buildup,p.color,2);circle(0,0,33+49*buildup,'#ffffff',1.2);
 for(let i=0;i<rank;i++){
  g.rotate(PI*2/rank);
  const a=36+76*buildup;
  path([[a,-6],[a+14,0],[a,6],[a+4,0]],p.color);
 }
 end();
 for(let i=0;i<22;i++){
  const a=i*2.399+scene.elapsed*(1.2+i%4*.15),r=(44+i%5*14)*(1.25-buildup*.49);
  const X=x+cos(a)*r,Y=y+sin(a)*r;
  path([[X,Y],[X-8*sin(a),Y+8*cos(a)]],i%4?p.color:'#fff4c8',1.2);
 }
 end();
}
function cinematicTitle(scene){
 const p=scene.fighter,progress=cl(scene.elapsed/scene.action.end);
 const accent=p.color;
 rect(0,163,540,94,'#050918f2');
 rect(28,254,484,2,accent+'57');rect(28,254,484*progress,2,accent);
 text(scene.impact?'THI TRIỂN':'NIỆM TUYỆT KỸ',270,188,16,accent);
 text(scene.action.skill.name.toUpperCase(),270,226,28,'#fff8e7',490);
 if(scene.impact){
  const elapsed=scene.elapsed-scene.action.skill.hit;
  const q=crew[1-p.s],burst=1-sm(elapsed/.46);
  save(q.X,q.Y-56*q.S);g.globalCompositeOperation='lighter';g.globalAlpha=burst;
  circle(0,0,25+136*sm(elapsed/.46),accent,3.3);
  for(let i=0;i<16;i++){
   const a=i*2.399,dist=22+(75+i%4*15)*sm(elapsed/.46);
   path([[cos(a)*dist,sin(a)*dist],[cos(a)*(dist+37),sin(a)*(dist+37)]],i%3?accent:'#fffafa',2);
  }
  glow(0,0,44*burst+1,accent);end();
 }
}

/*AUDIO*/
/*ARSENAL*/
/*LIVE*/
/*REPLAY*/
room()
bindReplay()
prepareAudioLab()
// Fixed game ticks also give replay identical event boundaries at 30, 60 and 120 Hz.
let tickDebt=0;
function frame(n){
 const elapsed=last?min(.08,(n-last)/1000):0;
 last=n;
 if(replayPlayback){
  tickDebt=0;renderReplay(elapsed);
 }else{
  tickDebt+=elapsed*rate;
  while(tickDebt>=1/60){simulate(1/60);tickDebt-=1/60}
  draw();
 }
 requestAnimationFrame(frame);
}
// Compatibility for existing local QA and scripts.
function update(dt){simulate(dt)}
Promise.all([...art.map(a=>a.decode()),atlasReady]).then(()=>{prepare();requestAnimationFrame(frame)})
