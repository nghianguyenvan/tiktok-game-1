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
roster.push(
 {name:'Tử Vi',class:'Pháp sư',color:'#c491ff',moves:[
  move('Tinh Trượng','orbit',4100,0,2.6,1.65,.46,''),
  move('Ấn Định Thời','fault',8200,14,5.7,4.9,.82,'root'),
  move('Tinh Cầu','orb',6200,8,6.7,3.7,.59,'drain'),
  move('Vạn Tinh Nghịch Chuyển','constellation',20500,60,8,10.8,1.92,'root'),
  move('Màn Sao','ward',5100,15,2.8,6,.48,'shield')]},
 {name:'Lam Ưng',class:'Xạ thủ',color:'#83ffd1',moves:[
  move('Ưng Tiễn','arrow',4000,0,4.5,1.55,.41,''),
  move('Ghim Cánh','arrow',6800,11,6.5,4.05,.60,'slow'),
  move('Tam Tiễn','volley',6500,10,6.4,4.1,.52,''),
  move('Thiên Vũ Bách Tiễn','arrowrain',19800,60,8,10.2,1.9,'push'),
  move('Sải Cánh','flash',6400,14,3.8,5.5,.4,'dodge')]}
);

// Additional moves are available to auto combat. The first five slots retain training controls.
const extraMove=(role,name,fx,damage,mp,reach,cd,hit,status='',options={})=>({
 ...move(name,fx,damage,mp,reach,cd,hit,status),role,...options
});
const advancedMoves=[
 [
  extraMove('approach','Hồng Thương Xung','rushline',6500,10,2.35,4.3,.52,'push',{rush:7.4}),
  extraMove('ranged','Tam Tinh Hỏa','volley',5100,9,6.2,4.5,.62,'burn'),
  extraMove('zone','Hỏa Tuyến','fault',10500,18,6,7.6,1.08,'burn',{radius:.67}),
  extraMove('guard','Hỏa Y','guardarc',0,12,0,8,.26,'shield',{self:true}),
  extraMove('counter','Viêm Phản','riposte',0,14,0,8.7,.23,'counter',{self:true}),
  extraMove('finish','Xích Nhạn','comet',8700,17,4.7,6.9,.79,'lift'),
  extraMove('charge','Tàn Tro Tụ Hỏa','focus',0,0,0,11,.56,'charge',{self:true})
 ],
 [
  extraMove('approach','Băng Lướt','rushline',5900,10,2.4,4.7,.54,'slow',{rush:7.0}),
  extraMove('ranged','Thất Tinh Băng','volley',5300,9,6.5,4.6,.65,'slow'),
  extraMove('zone','Băng Lao','fault',9600,19,5.9,7.4,1.02,'root',{radius:.71}),
  extraMove('guard','Hàn Giáp','guardarc',0,13,0,8.2,.23,'shield',{self:true}),
  extraMove('counter','Kính Phản Hàn','riposte',0,14,0,8.8,.22,'counter',{self:true}),
  extraMove('finish','Phá Băng','comet',8500,17,4.2,6.5,.69,'shatter'),
  extraMove('charge','Tĩnh Sương','focus',0,0,0,11.2,.59,'recover',{self:true})
 ],
 [
  extraMove('approach','Thiểm Lôi','rushline',6550,11,2.4,4.5,.47,'stagger',{rush:8.5}),
  extraMove('ranged','Lôi Châm','volley',5700,10,6.3,4.4,.59,'drain'),
  extraMove('zone','Lôi Ấn','fault',9900,17,6.15,7.1,.96,'stagger',{radius:.63}),
  extraMove('guard','Từ Trường','guardarc',0,12,0,8,.22,'shield',{self:true}),
  extraMove('counter','Lôi Phản','riposte',0,15,0,8.4,.20,'counter',{self:true}),
  extraMove('finish','Thiên Cực Trảm','comet',9000,19,4.4,7.2,.70,'lift'),
  extraMove('charge','Dẫn Điện','focus',0,0,0,10.8,.55,'charge',{self:true})
 ],
 [
  extraMove('approach','Đổi Gió','rushline',5400,10,2.3,4,.50,'pull',{rush:8.4}),
  extraMove('ranged','Phiến Vũ','volley',5300,8,6.1,4.2,.64,'push'),
  extraMove('zone','Phong Nhãn','fault',8900,17,5.6,6.8,.92,'pull',{radius:.76}),
  extraMove('guard','Thoát Phong','afterimage',0,12,0,7.7,.22,'retreat',{self:true}),
  extraMove('counter','Nghịch Phong','riposte',0,14,0,8.4,.23,'counter',{self:true}),
  extraMove('finish','Lốc Cắt Tầng','comet',8300,16,4.9,6.5,.74,'lift'),
  extraMove('charge','Tĩnh Phong','focus',0,0,0,10.4,.55,'charge',{self:true})
 ],
 [
  extraMove('approach','Vượt Bóng','rushline',6300,11,2.25,4.1,.49,'drain',{rush:8.3}),
  extraMove('ranged','Tam Ảnh Đao','volley',5500,9,6.1,4.1,.55,'drain'),
  extraMove('zone','Ảnh Huyệt','fault',9400,18,5.8,7,1.01,'root',{radius:.7}),
  extraMove('guard','Thế Thân','afterimage',0,13,0,8,.21,'retreat',{self:true}),
  extraMove('counter','Phản Ảnh','riposte',0,14,0,8.6,.22,'counter',{self:true}),
  extraMove('finish','Hắc Nha','comet',9050,18,3.8,6.9,.66,'leech'),
  extraMove('charge','Ẩn Tức','focus',0,0,0,11,.60,'recover',{self:true})
 ],
 [
  extraMove('approach','Khiên Xung','rushline',6200,11,2.5,4.55,.53,'push',{rush:7.5}),
  extraMove('ranged','Quang Vũ','volley',5400,9,6.5,4.4,.62,'drain'),
  extraMove('zone','Nhật Luân','fault',9700,19,5.9,7.5,1.10,'stagger',{radius:.72}),
  extraMove('guard','Nhật Thuẫn','guardarc',0,13,0,8.05,.24,'shield',{self:true}),
  extraMove('counter','Phản Quang','riposte',0,15,0,8.9,.21,'counter',{self:true}),
  extraMove('finish','Thánh Kiếm Táng Vũ','comet',8900,18,4.6,7.1,.79,'heal'),
  extraMove('charge','Bình Minh','focus',0,0,0,11.4,.61,'recover',{self:true})
 ],
 [
  extraMove('approach','Dịch Ảnh Tinh Vân','rushline',6100,11,2.4,4.7,.52,'drain',{rush:7.5}),
  extraMove('ranged','Song Tinh Luân','orbit',5900,10,6.8,4.6,.69,'push'),
  extraMove('zone','Hố Sao','fault',10100,20,6.6,7.7,.98,'pull',{radius:.72}),
  extraMove('guard','Màn Chòm Sao','guardarc',0,13,0,8.1,.23,'shield',{self:true}),
  extraMove('counter','Nghịch Pháp','riposte',0,15,0,8.5,.21,'counter',{self:true}),
  extraMove('finish','Sao Rơi','comet',9100,19,4.9,6.9,.76,'lift'),
  extraMove('charge','Niệm Tinh','focus',0,0,0,10.7,.6,'charge',{self:true})
 ],
 [
  extraMove('approach','Tiễn Bộ','rushline',5800,10,2.5,4.4,.49,'push',{rush:8.1}),
  extraMove('ranged','Xuyên Phong','arrow',6200,12,7.1,4.2,.55,'drain'),
  extraMove('zone','Bẫy Lông Vũ','fault',8800,17,6.6,6.8,.99,'root',{radius:.73}),
  extraMove('guard','Lùi Cánh','afterimage',0,11,0,7.7,.2,'retreat',{self:true}),
  extraMove('counter','Hồi Thân Tiễn','riposte',0,14,0,8.6,.21,'counter',{self:true}),
  extraMove('finish','Tiễn Phá Trận','comet',8700,18,5.7,6.7,.73,'stagger'),
  extraMove('charge','Tĩnh Cung','focus',0,0,0,10.6,.57,'charge',{self:true})
 ]
];
roster.forEach((hero,i)=>hero.moves.push(...advancedMoves[i]));

const heroRoles=['Đấu sĩ','Kiếm sĩ','Đấu sĩ','Song phiến','Sát thủ','Hộ vệ','Pháp sư','Xạ thủ'];
const kinship=['Hỏa','Băng','Lôi','Phong','Ảnh','Quang','Tinh','Vũ'];
const lookImages=['hero0.webp','hero1.webp','hero2.webp','hero3.webp','hero4.webp','hero5.webp','hero6.webp','hero7.webp'].map(src=>{const img=new Image;img.src=src;return img});
const atlasReady=Promise.all(lookImages.map(img=>img.decode().catch(()=>{})));
const skillFor=(p,i)=>roster[p.el].moves[i];
const isRushing=skill=>skill.rush||['thrust','crescent','fan','claw','flash'].includes(skill.fx);
const visualRealm=()=>replayDisplayRealm??(demo?worldId:+($('#stage').value||0));
function setHero(p,i){
 const hero=roster[i];
 Object.assign(p,{el:i,skin:i%2,color:hero.color,c:parseInt(hero.color.slice(1),16)});
}
function impulseY(skill,time){return skill?.mp===60?20*win(time,0,.63,1.24,skill.hit):0}
function drawLook(p){
 let s=p.s,u=p.act?actionTime(p):0,action=p.act?.skill;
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
function emblemParticles(p,skill,x,y,progress){
 const number=roster[p.el].moves.indexOf(skill),c=p.color;
 const palettes=[['#ffe6a4','#fa683f'],['#dbffff','#6399ff'],['#fff1ab','#ffb229'],['#e3fff0','#42d8b2'],['#f4dcff','#9b54ff'],['#fffbea','#e7c25e'],['#f3dfff','#a986ff'],['#d3fff5','#64efb3']];
 save(x,y);
 for(let i=0;i<9+(number%4)*2;i++){
  const a=i*2.399+number*.77,reach=(10+i%5*9)*(1+progress*.8);
  const px=cos(a)*reach,py=sin(a)*reach;
  save(px,py,a);g.globalAlpha*=1-progress*.7;
  const [light,shade]=palettes[p.el],ink=i%3?shade:light,l=2.3+number%4;
  switch(p.el){
   case 0:path([[0,-l*2],[l,0],[0,l*3],[-l*.6,0]],ink);break;
   case 1:path([[0,-l*2],[l,0],[0,l*2],[-l,0],[0,-l*2]],ink,1.4);break;
   case 2:path([[-l,2],[0,-l],[0,1],[l*2,-2]],ink,2);break;
   case 3:case 7:path([[-l*2,l],[-l,-l],[l*2,-l*1.5]],ink,1.8);break;
   case 4:path([[-l*2,0],[0,-l],[l*2,0],[l,l*.25]],ink);break;
   default:path([[-l,0],[l,0]],ink,1.6);path([[0,-l],[0,l]],c,1.5);
  }
  end();
 }
 end();
}
function fxCore(p){
 const act=p.act;if(!act)return;
 const q=crew[1-p.s],u=actionTime(p),hit=act.skill.hit,span=act.end-hit;
 const a=sm(u/hit),d=cl((u-hit)/span),power=act.k===3?1.75:1;
 const origin=[p.X,p.Y-105*p.S],target=[q.X,q.Y-112*q.S],c=p.color;
 if(act.k===3&&['dragon','phoenix'].includes(act.skill.fx)){
 spiritTexture=textureFor(p);spell(p,u);return;
 }
 const X=origin[0]+(target[0]-origin[0])*a,Y=origin[1]+(target[1]-origin[1])*a;
 const x=target[0],y=target[1],floor=q.Y;
 save();
 if(u<hit&&!act.skill.self&&act.skill.fx!=='fault'){
  const radius=(act.k===3?59:25)+24*a;
  save(x,floor,0,1,.22);g.globalAlpha=.48*a;
  circle(0,0,radius,c,2);end();
 }
 g.globalAlpha=act.k===3?win(u,.1,.55,hit,act.end):min(.93,.38+u*2)*(1-d);
 g.globalCompositeOperation='lighter';
 const flash=(x,y,r)=>glow(x,y,r,c);
 const trail=(points,w)=>inkline(points,c,w);
 switch(act.skill.fx){
 case 'arrow': {
   const angle=atan2(Y-origin[1],X-origin[0]);
   save(X,Y,angle);
   trail([[-71,0],[4,0]],3.3);
   path([[-4,-7],[15,0],[-4,7],[-1,0]],'#d6ffeb');
   path([[-40,0],[-53,-7],[-48,0],[-53,7]],c);end();
   break;
 }
 case 'orbit':
  for(let i=0;i<3;i++){
   const a2=i*PI*2/3+u*7,bx=X+cos(a2)*34,by=Y+sin(a2)*23;
   circle(bx,by,11,c,2);flash(bx,by,17);
   trail([[X,Y],[bx,by]],1.9);
  }break;
 case 'constellation': {
  const stars=Array.from({length:8},(_,i)=>[x+135*cos(i*2.399+u*.65),y-147+86*sin(i*2.399+u*.65)]);
  for(let i=0;i<stars.length;i++){
   const k=stars[i];
   flash(...k,22+7*a);trail([stars[(i+2)%8],k],2);
   if(a>.6)trail([k,[x,y]],2+(a-.6)*11);
  }
  save(x,floor,0,1,.31);circle(0,0,55+105*a,c,3);circle(0,0,45+100*a,'#fff0ff',1.2);end();
  break;
 }
 case 'arrowrain':
  for(let i=0;i<24;i++){
   const lane=(i*29%19-9)*13,fall=cl(a*1.26-(i%7)*.032),px=x+lane-(1-fall)*p.dir*(158+i%5*22),py=floor-350*(1-fall)-i%4*13;
   trail([[px-63*p.dir,py-48],[px,py]],i%7?2.6:5.5);
   path([[px-8*p.dir,py-9],[px+8*p.dir,py+7],[px-10*p.dir,py-2]],i%2?c:'#fffae5');
  }break;
 case 'rushline': {
  const tail=X-92*p.dir;
  for(let i=0;i<4;i++){
   const offset=(i-1.5)*9;
   trail([[tail,Y+offset+9],[X-24*p.dir,Y+offset],[X+19*p.dir,Y+offset*.38]],1.7+i*.65);
  }
  flash(X,Y,18+a*15);break;
 }
 case 'volley':
  for(let i=0;i<5;i++){
   const phase=sm(cl(u/hit*1.36-i*.10));
   const px=origin[0]+(x-origin[0])*phase;
   const py=origin[1]+(y-origin[1])*phase+sin(PI*phase)*(i-2)*25;
   path([[px+9*p.dir,py],[px-13*p.dir,py+5],[px-24*p.dir,py],[px-13*p.dir,py-5]],c);
   trail([[px-39*p.dir,py-2],[px,py]],2);
  }break;
 case 'fault': {
  const [px,py]=project(world,act.targetX,0,0);
  save(px,py,0,1,.31);
  circle(0,0,27+22*a,c,3);circle(0,0,43,c+'75',1.4);end();
  if(u>=hit){
   for(let i=0;i<7;i++){
    const offset=(i-3)*10,peak=(55+(i%3)*25)*(1-d*.55);
    path([[px+offset-8,py],[px+offset+8,py],[px+offset*1.65,py-peak]],c+'ab');
    trail([[px+offset,py],[px+offset*1.65,py-peak]],2.3);
   }
  }break;
 }
 case 'guardarc': case 'riposte':
  save(origin[0],origin[1]+8,clock*.45);
  for(let i=0;i<6;i++){
   const k=i*PI/3;
   const points=Array.from({length:5},(_,j)=>[45*cos(k+j*.13),50*sin(k+j*.13)]);
   trail(points,act.skill.fx==='riposte'?3.3:2.4);
  }
  end();flash(...origin,43);break;
 case 'afterimage': {
  const base=p.X+p.dir*a*34;
  for(let i=0;i<3;i++){
   save(base+i*p.dir*20,origin[1]+(i-1)*10);
   g.globalAlpha*=.6-i*.14;
   trail([[-14,28],[-8,-10],[0,-33],[14,-8],[18,18]],3.1);end();
  }break;
 }
 case 'comet':
  for(let i=0;i<3;i++){
   const bx=x+(i-1)*24,by=y-(1-a)*(183+i*43);
   trail([[bx-p.dir*49,by-49],[bx,by]],i===1?10:4);
   flash(bx,by,i===1?33:19);
  }break;
 case 'focus':
  for(let i=0;i<13;i++){
   const angle=i*2*PI/13+u*4.1,radius=54-34*a;
   const x1=origin[0]+radius*cos(angle),y1=origin[1]+radius*sin(angle)*.64;
   flash(x1,y1,6+4*a);
  }break;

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
 if(u>=hit){emblemParticles(p,act.skill,act.skill.self?origin[0]:x,act.skill.self?origin[1]:y,d)}
 if(u>=hit&&!act.skill.self&&act.skill.fx!=='fault'){flash(x,y,33*power*(1-d)+1);save(x,floor,0,1,.17);circle(0,0,15+89*d*power,c,2);end()}
 end();
}
let announcerAudio,voiceQueue=[],speaking=false,unlocked=false,voiceGeneration=0;
const voiceMode=()=>$('#voice').value;
addEventListener('pointerdown',()=>{unlocked=true});
addEventListener('keydown',()=>{unlocked=true});
function hush(){
 voiceGeneration++;
 announcerAudio?.pause();announcerAudio=null;
 window.speechSynthesis?.cancel();voiceQueue=[];speaking=false;voiceDucking(false);
}
function narration(clip,phrase='',options={}){
 if(!unlocked||mute||voiceMode()==='off')return;
 // Space repeated room guidance while retaining skill names and named thanks.
 if(!options.skill&&!options.dynamic&&voiceQueue.length>=4)return;
 const item={clip,phrase,...options};
 const at=voiceQueue.findIndex(other=>(other.priority||0)<(item.priority||0));
 if(at<0)voiceQueue.push(item);else voiceQueue.splice(at,0,item);
 speakNext();
}
function announceSkill(p,skill,special){
 if(replayBuilding||!$('#call-skills').checked)return;
 const clip=skillVoice[skill.name];
 narration(clip,skill.name+'!',{skill:true,priority:special?3:0});
}
async function speakNext(){
 if(speaking||!voiceQueue.length||voiceMode()==='off'||mute)return;
 speaking=true;
 const {clip,phrase,skill,dynamic}=voiceQueue.shift(),style=+voiceMode(),generation=voiceGeneration;
 function finish(){if(generation!==voiceGeneration)return;speaking=false;voiceDucking(false);speakNext()}
 let src=!dynamic&&clip?(voices[clip]||voices[style+'-'+clip]):null;
 if(!src&&linked&&phrase){
  try{
   const result=await fetch('/voice?style='+style+'&text='+encodeURIComponent(phrase),{signal:AbortSignal.timeout(3100)});
   if(result.ok){let data=await result.blob();if(data.size)src=URL.createObjectURL(data)}
  }catch{}
 }
 const engine=window.speechSynthesis;
 const vietnamese=engine?.getVoices().find(v=>v.lang.toLowerCase().startsWith('vi'));
 if(!src&&dynamic&&!vietnamese)src=voices[clip];
 if(generation!==voiceGeneration){if(src?.startsWith('blob:'))URL.revokeObjectURL(src);return}
 if(src){
  announcerAudio=new Audio(src);announcerAudio.volume=.95;
  if(ac&&ac.state==='running'){
   const bus=initCombatAudio(ac);
   const input=ac.createMediaElementSource(announcerAudio);
   input.connect(bus.voice);
   announcerAudio.addEventListener('ended',()=>input.disconnect(),{once:true});
   announcerAudio.addEventListener('error',()=>input.disconnect(),{once:true});
  }
  if(skill){announcerAudio.playbackRate=rate===5?1.6:1.15;announcerAudio.preservesPitch=true}
  const done=()=>{if(src.startsWith('blob:'))URL.revokeObjectURL(src);finish()};
  announcerAudio.onended=done;announcerAudio.onerror=done;
  announcerAudio.onplaying=()=>voiceDucking(true);
  announcerAudio.play().catch(done);return;
 }
 if(!phrase||!window.speechSynthesis)return finish();
 const utterance=new SpeechSynthesisUtterance(phrase);
 utterance.lang='vi-VN';utterance.rate=.96;utterance.pitch=[1,.85,1.12][style];
 if(vietnamese)utterance.voice=vietnamese;
 utterance.onstart=()=>voiceDucking(true);
 utterance.onend=finish;utterance.onerror=finish;engine.speak(utterance);
}
function loadout(){
 let sides=(demo&&pair.length||practice)?crew:[{el:+$('#fighter').value},{el:+$('#rival').value}];
 $('#loadout').replaceChildren(...sides.map(p=>{
  const hero=roster[p.el],node=document.createElement('article');
  const title=document.createElement('b');title.textContent=hero.name+' · '+heroRoles[p.el]+' '+kinship[p.el];title.style.color=hero.color;
  const skills=document.createElement('div');
  skills.textContent='12 chiêu · '+hero.moves.map((m,i)=>{
   const key='JKLUI'[i];
   return (key?key+' ':'')+m.name+' ('+m.mp+' MP)';
  }).join(' · ');
  node.append(title,skills);return node;
 }));
}
$('#voice').onchange=hush;
$('#listen').onclick=()=>{hush();narration('intro')};
for(let id of ['#fighter','#rival'])$(id).onchange=loadout;
$('#loadmatch').onclick=()=>{reset();loadout()};
$('#stage').onchange=()=>{if(demo&&!linked){reset();loadout()}};
