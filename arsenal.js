// Each move defines damage, mana, reach, cooldown, wind-up, effect and status.
const move=(name,fx,damage,mp,reach,cd,hit,status='')=>({name,fx,damage,mp,reach,cd,hit,status});
const roster=[
 {name:'Xích Linh',class:'Thương hỏa',color:'#ff8057',moves:[
  move('Hỏa thương','thrust',4400,0,1.78,1.30,.30,'burn'),
  move('Liệt diệm','pillar',7900,12,2.4,4.1,.59,'burn'),
  move('Hỏa đạn','orb',6100,8,5,3.3,.48,'burn'),
  move('Chu Tước Phần Thiên','meteor',19500,60,8,10,1.94,'burn'),
  move('Dung nham','zone',9600,20,5,6.8,.82,'burn')]},
 {name:'Băng Lam',class:'Kiếm băng',color:'#70ddff',moves:[
  move('Hàn nguyệt','crescent',4250,0,1.72,1.26,.31,'slow'),
  move('Băng trụ','spire',8200,13,3.3,4.3,.62,'root'),
  move('Băng tiễn','shard',6500,9,6,3.8,.53,'slow'),
  move('Băng Phượng Niết Bàn','phoenix',19100,60,8,10,1.94,'root'),
  move('Kính băng','ward',5200,16,2.6,5.9,.41,'shield')]},
 {name:'Thiên Vũ',class:'Kiếm lôi',color:'#ffd050',moves:[
  move('Điện nhận','crescent',4700,0,1.68,1.38,.30,''),
  move('Lôi thăng','pillar',7300,10,2.6,3.8,.52,'lift'),
  move('Sét xích','chain',6300,10,6,3.5,.45,'drain'),
  move('Thiên Long Giáng Thế','dragon',20000,60,8,10,1.94,'stagger'),
  move('Lôi tốc','flash',7400,17,4.3,6.1,.36,'charge')]},
 {name:'Thanh Vũ',class:'Song phiến',color:'#60fadb',moves:[
  move('Song phiến','fan',4050,0,1.95,1.19,.28,''),
  move('Phong xoáy','vortex',6950,11,4.4,3.9,.57,'pull'),
  move('Phi phong','wind',6200,8,5.4,3.4,.46,''),
  move('Thiên Lốc Xé Trời','cyclone',18100,60,8,10,1.83,'lift'),
  move('Bộ pháp vô ảnh','flash',7000,15,4.2,5.5,.36,'dodge')]},
 {name:'Dạ Hành',class:'Song đao ảnh',color:'#db9aff',moves:[
  move('Ảnh trảo','claw',4500,0,1.7,1.25,.30,''),
  move('Hắc nguyệt','orb',6800,11,4.7,3.8,.59,'drain'),
  move('Ảnh bộ','flash',6200,8,3.8,3.6,.38,'dodge'),
  move('Hắc Thực Vạn Ảnh','eclipse',18700,60,8,10,1.88,'leech'),
  move('Xiềng ảnh','bind',8800,18,4.7,6.1,.67,'root')]},
 {name:'Bạch Dương',class:'Kiếm khiên quang',color:'#fff2ac',moves:[
  move('Quang kiếm','thrust',4300,0,1.7,1.34,.31,''),
  move('Thánh thuẫn','ward',7100,12,2.9,4.0,.47,'shield'),
  move('Quang tiễn','ray',6050,9,6.2,3.45,.46,''),
  move('Thiên Kiếm Phán Quyết','judgment',19300,60,8,10,1.91,'stagger'),
  move('Quang ấn','zone',7900,18,4.6,6.2,.72,'heal')]}
];
const kinship=['Hỏa','Băng','Lôi','Phong','Ảnh','Quang'];
const lookImages=['hero0.webp','hero1.webp','hero2.webp','hero3.webp','hero4.webp','hero5.webp'].map(src=>{const img=new Image;img.src=src;return img});
const atlasReady=Promise.all(lookImages.map(img=>img.decode().catch(()=>{})));
const skillFor=(p,i)=>roster[p.el].moves[i];
const isRushing=skill=>['thrust','crescent','fan','claw','flash'].includes(skill.fx);
const visualRealm=()=>demo?worldId:+($('#stage').value||0);
function setHero(p,i){
 const hero=roster[i];
 Object.assign(p,{el:i,skin:i%2,color:hero.color,c:parseInt(hero.color.slice(1),16)});
}
function impulseY(skill,time){return skill?.mp===60?20*win(time,0,.63,1.24,skill.hit):0}
function drawLook(p){
 let s=p.s,u=p.act?t-p.act.start:0,action=p.act?.skill;
 let pose=0;
 if(action)pose=u<action.hit?1:u<action.hit+.26?2:0;
 else if(t-p.hurt<.28)pose=2;
 else if(abs(p.v)>.35)pose=Math.floor(p.step*1.5+200)%2?1:0;
 const img=lookImages[p.el];
 const skin=visualRealm();
 if(skin===0&&(p.el===1||p.el===2)){
  drawRig(p);return;
 }
 if(!img.naturalWidth){drawRig(p);return}
 const tileW=img.naturalWidth/4,tileH=img.naturalHeight/3;
 const h=tileH*.975*p.S,w=tileW*.975*p.S;
 const airborne=pose===1?sin(clock*6)*3:0;
 const charge=action&&u<action.hit?sm(u/action.hit)*.04:0;
 const drive=action?win(u,action.hit-.09,action.hit+.026,action.hit+.09,action.hit+.28):0;
 const recoil=win(t-p.hurt,-.012,.061,.1,.29);
 save(p.X+p.dir*(22*drive-22*recoil)*p.S,p.Y+airborne-impulseY(action,u)*p.S,0,p.dir*(1+charge),1+.016*drive+.009*sin(clock*4.7+s));
 if(t-p.hurt<.17)g.rotate(-.135*p.dir*(1-(t-p.hurt)/.17));
 g.drawImage(img,skin*tileW,pose*tileH,tileW,tileH,-w*.51,-h*.96,w,h);
 end();
 p.base=[p.X+25*p.dir*p.S,p.Y-107*p.S];p.tip=[p.X+105*p.dir*p.S,p.Y-108*p.S];
}
function fxCore(p){
 const act=p.act;if(!act)return;
 const q=crew[1-p.s],u=t-act.start,hit=act.skill.hit,span=act.end-hit;
 const a=sm(u/hit),d=cl((u-hit)/span),power=act.k===3?1.75:1;
 const origin=[p.X,p.Y-105*p.S],target=[q.X,q.Y-112*q.S],c=p.color;
 if(act.k===3&&['dragon','phoenix'].includes(act.skill.fx)){
 spiritTexture=textureFor(p);spell(p,u);return;
 }
 const X=origin[0]+(target[0]-origin[0])*a,Y=origin[1]+(target[1]-origin[1])*a;
 const x=target[0],y=target[1],floor=q.Y;
 save();
 if(u<hit){
  save(x,floor,0,1,.18);g.globalAlpha=.65*a;circle(0,0,35+44*a*power,c,3);circle(0,0,48+48*a*power,c,1);end();
 }
 g.globalAlpha=act.k===3?win(u,.1,.55,hit,act.end):min(.93,.38+u*2)*(1-d);
 g.globalCompositeOperation='lighter';
 const flash=(x,y,r)=>glow(x,y,r,c);
 const trail=(points,w)=>inkline(points,c,w);
 switch(act.skill.fx){
 case 'thrust': case 'ray':
  trail([origin,[X,Y]],(7+a*5)*power);flash(X,Y,40*power);break;
 case 'crescent': case 'claw': case 'fan':
  save(origin[0],origin[1],-1.7+3.3*a,p.dir,1);
  for(let j=0;j<(act.skill.fx==='claw'?3:2);j++){g.beginPath();g.arc(j*16,j*9,65+j*22,-1.62,.67);g.strokeStyle=j?c:'#fffff0';g.lineWidth=8-j*1.4;g.stroke()}
  end();break;
 case 'orb':
  flash(X,Y,45+28*a);circle(X,Y,30+20*a,c,3);
  for(let j=0;j<10;j++){let b=j*.63+u*8;flash(X+cos(b)*39,Y+sin(b)*39,11)}break;
 case 'zone': case 'pillar': case 'spire':
  for(let j=-2;j<=2;j++){
   let z=x+j*26;path([[z-16,floor],[z+22,floor],[z+sin(j)*42,floor-(126+(2-abs(j))*41)*a]],c+'99');
   trail([[z,floor],[z+sin(j)*42,floor-170*a]],3)
  }break;
 case 'shard':
  for(let j=-2;j<=2;j++){save(X-j*16*p.dir,Y+j*23,atan2(Y-origin[1],X-origin[0])+(p.s?PI:0),p.dir,1);path([[-68,7],[-22,-9],[18,-2],[-22,9]],'#b8f4ff');end()}break;
 case 'chain':
  for(let j=0;j<4;j++)bolt(...origin,X+j*7,Y+j*5,c,j,.8);break;
 case 'flash':
  for(let j=0;j<4;j++)trail([[origin[0]-63*p.dir,origin[1]+28*j],[X+37*p.dir,Y+j*16]],4);break;
 case 'ward':
  flash(...origin,86);for(let j=0;j<3;j++)circle(...origin,87-15*j,c,4);break;
 case 'bind':
  for(let j=0;j<5;j++)bolt(x-123,floor-40*j,x+110,y-j*21,c,j,.4);break;
 case 'wind': case 'vortex': case 'cyclone':
  for(let j=0;j<(act.k===3?29:11);j++){
   let y0=(act.k===3?500:165)*j/(act.k===3?29:11)*a,r=(27+j*(act.k===3?5:6))*(.86+.14*sin(clock*12+j));
   save(X+sin(clock*6+j*.25)*29,floor-y0,-.09,1,.24);circle(0,0,r,c,4);end();
  }break;
 case 'meteor':
  g.globalCompositeOperation='source-over';
  save(X,Y-172*(1-a),.25*p.dir,p.dir,1);
  const flap=sin(clock*9)*24;
  for(let j=0;j<12;j++){
   for(const side of [-1,1]){
    save(-14,-8,side*(.19+j*.08),1,side);
    path([[0,0],[-44-j*9,15+flap],[-119-j*12,104+flap*.4],[-71-j*10,13],[-44-j*6,-9]],j%2?'#fc5128c9':'#ffc84fc4');
    end();
   }
  }
  path([[-163,45],[-80,-6],[-22,-19],[0,-40],[33,-25],[57,-21],[30,-12],[16,16],[-30,30]],'#ffae52');
  flash(18,-20,33);end();g.globalCompositeOperation='lighter';
  if(a>.68)for(let j=0;j<8;j++)trail([[x+(j-4)*50-112,floor-330*a],[x+(j-4)*50,floor-280*(1-a)]],4);
  break;
 case 'judgment':
  for(let j=0;j<9;j++){
   let z=x+(j-4)*51,dy=floor-(1-a)*730+(j%3)*45;
   trail([[z-83*p.dir,dy-239],[z,dy]],j===4?24:8);flash(z,dy,j===4?115:39)
  }break;
 case 'eclipse':
  g.globalCompositeOperation='source-over';flash(x,335,216*a);
  g.fillStyle='#11071f';g.beginPath();g.arc(x,335,133*a,0,PI*2);g.fill();
  circle(x,335,134*a,c,3);
  for(let j=0;j<7;j++){let b=j*.9+u*3;trail([[x+cos(b)*249,365+sin(b)*170],[x,y]],7)}
  break;
 }
 if(u>=hit){flash(x,y,47*power*(1-d)+1);save(x,floor,0,1,.17);circle(0,0,24+158*d*power,c,4);end()}
 end();
}
const activeEffects=new Map();let announcerAudio,voiceQueue=[],speaking=false,unlocked=false,voiceGeneration=0;
const voiceMode=()=>$('#voice').value;
addEventListener('pointerdown',()=>{unlocked=true});
addEventListener('keydown',()=>{unlocked=true});
function hush(){
 voiceGeneration++;
 announcerAudio?.pause();announcerAudio=null;
 window.speechSynthesis?.cancel();voiceQueue=[];speaking=false;
}
function narration(clip,phrase=''){
 if(!unlocked||mute||voiceMode()==='off'||voiceQueue.length>=4)return;
 voiceQueue.push({clip,phrase});speakNext();
}
async function speakNext(){
 if(speaking||!voiceQueue.length||voiceMode()==='off'||mute)return;
 speaking=true;
 const {clip,phrase}=voiceQueue.shift(),style=+voiceMode(),generation=voiceGeneration;
 function finish(){if(generation!==voiceGeneration)return;speaking=false;speakNext()}
 let src=clip?voices[style+'-'+clip]:null;
 if(!src&&linked&&phrase){
  try{
   const result=await fetch('/voice?style='+style+'&text='+encodeURIComponent(phrase),{signal:AbortSignal.timeout(3100)});
   if(result.ok){let data=await result.blob();if(data.size)src=URL.createObjectURL(data)}
  }catch{}
 }
 if(generation!==voiceGeneration){if(src?.startsWith('blob:'))URL.revokeObjectURL(src);return}
 if(src){
  announcerAudio=new Audio(src);announcerAudio.volume=.82;
  const done=()=>{if(src.startsWith('blob:'))URL.revokeObjectURL(src);finish()};
  announcerAudio.onended=done;announcerAudio.onerror=done;
  announcerAudio.play().catch(done);return;
 }
 if(!phrase||!window.speechSynthesis)return finish();
 const engine=window.speechSynthesis,utterance=new SpeechSynthesisUtterance(phrase);
 utterance.lang='vi-VN';utterance.rate=.96;utterance.pitch=[1,.85,1.12][style];
 const voice=engine.getVoices().find(v=>v.lang.toLowerCase().startsWith('vi'));
 if(voice)utterance.voice=voice;
 utterance.onend=finish;utterance.onerror=finish;engine.speak(utterance);
}
function effectSound(p,skill,impact){
 if(!ac||mute)return;
 const key=p.el+'|'+skill.name+'|'+impact;
 let buffer=activeEffects.get(key);
 if(!buffer){
  const sr=ac.sampleRate,duration=impact?.34:skill.mp===60?.92:.24;
  buffer=ac.createBuffer(1,Math.ceil(sr*duration),sr);
  const out=buffer.getChannelData(0),root=[113,432,167,261,77,523][p.el];
  const family=roster[p.el].moves.indexOf(skill)+1;
  let n=family*1351+17,lp=0,phase=0;
  for(let i=0;i<out.length;i++){
   let sec=i/sr,x=i/out.length;
   n=(Math.imul(n,1664525)+1013904223)>>>0;
   let noise=n/2147483648-1;
   lp+=(noise-lp)*(.03+p.el*.045);
   phase+=2*PI*(root+family*8)*(impact?.5+1.5*Math.exp(-x*9):.7+x*(.72+family*.067))/sr;
   const decay=impact?Math.exp(-6*x):sin(PI*x)**1.6;
   const body=sin(phase)*.39+sin(phase*(1.51+family*.016))*.18;
   const flicker=(.62+.38*cos(x*PI*(4+family%6)));
   out[i]=(body*.44*flicker+(noise-lp*.7)*.22+lp*.26+sin(sec*2*PI*(47+family))*Math.exp(-14*x)*.34)*decay;
  }
  activeEffects.set(key,buffer);
 }
 const source=ac.createBufferSource(),vol=ac.createGain(),pan=ac.createStereoPanner();
 source.buffer=buffer;vol.gain.value=impact?.45:.25;pan.pan=p.s?.3:-.3;
 source.connect(vol).connect(pan).connect(ac.destination);source.start();
}
function loadout(){
 let sides=demo&&pair.length?crew:[{el:+$('#fighter').value},{el:+$('#rival').value}];
 $('#loadout').replaceChildren(...sides.map(p=>{
  const hero=roster[p.el],node=document.createElement('article');
  const title=document.createElement('b');title.textContent=hero.name+' · '+kinship[p.el];title.style.color=hero.color;
  const skills=document.createElement('div');skills.textContent=hero.moves.map((m,i)=>'JKLU I'.replace(' ','')[i]+' '+m.name+' ('+m.mp+' MP)').join(' · ');
  node.append(title,skills);return node;
 }));
}
$('#voice').onchange=hush;
$('#listen').onclick=()=>{hush();narration('intro')};
for(let id of ['#fighter','#rival'])$(id).onchange=loadout;
$('#loadmatch').onclick=()=>{reset();loadout()};
$('#stage').onchange=()=>{if(demo&&!linked){reset();loadout()}};
