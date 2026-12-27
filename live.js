const elements=roster.map((hero,i)=>[kinship[i],hero.color,hero.moves[3].name,i%2,0]);
const realms=['Vũ Thành','Nguyệt Cung','Hư Không','Nhật Thực'],orders=['Tự động','Công','Thủ','Tụ']
const backgrounds=[null,new Image,new Image,null]
backgrounds[1].src='temple.png';backgrounds[2].src='neon.png'
let offset=0
const realm=()=> (Math.floor(round/6)+offset)%4
let phase='wait',age=0,round=0,king=null,pair=[],scores=new Map,worldId=0,tier=0,serial=0,notice='',noticeAt=0,stageAt=-10,likes=0,feed=[],targets=new Map,seen=new Set,linked=false
const HP=180000
const waiting=new Set
function announce(msg){
 notice=msg;noticeAt=clock+3.3;say(msg)
 feed.unshift(msg);feed.length=min(10,feed.length)
 $('#feed').textContent=feed.join('\n')
}
function refresh(){
 $('#waiting').textContent=queue.length+' chờ  ·  '+queue.slice(0,6).map(a=>a.name).join(' / ')
 $('#board').textContent=[...scores.values()].sort((a,b)=>b.best-a.best||b.total-a.total).slice(0,8).map((a,i)=>(i+1)+'   '+a.name+'   ×'+a.best+'   ·   '+a.total+' thắng').join('\n')||'Chưa có kết quả'
 $('#meta').textContent='Trận '+(round+(phase==='result'?0:1))+'   /   '+realms[worldId]+'   /   Tầng '+(tier+1)
}
function player(side,a){
 let p=crew[side];setHero(p,a.el)
 Object.assign(p,{hp:HP,aid:0,guardGift:0,patron:new Map,slow:0,charge:0})
 names[side]=a.name
}
function room(){
 if(demo)return
 reset(true);rate=1;$('#speed').textContent='1×';phase='wait';age=0;wins=king?.wins||0;winner=null
 worldId=realm();tier=min(3,wins)
 pair=[];refresh();loadout()
}
function seat(){
 if(queue.length<(king?1:2))return
 pair=[king||queue.shift(),queue.shift()]
 for(let a of pair)waiting.delete(a.id)
 reset(true);seed=(Date.now()+round*3923)>>>0;wins=king?.wins||0
 worldId=realm();tier=min(3,wins)
 pair.forEach((a,i)=>player(i,a))
 phase='enter';age=0;
 if(names[0]===names[1]){names[0]+=' · A';names[1]+=' · B'}
 stageAt=clock;likes=0;targets.clear()
 announce(names.join('  ×  ')+' • Lên đài');refresh();loadout();narration(null,names[0]+' và '+names[1]+' tiến vào lôi đài.');sfx(5)
}
function liveTick(dt){
 if(!active)return true
 if(phase==='fight'){guide();return false}
 age+=dt;clock+=dt
 if(phase==='wait'){seat()}
 else if(phase==='enter'&&age>=3){
 phase='fight';age=0;crew.forEach(p=>{p.plan=p.next;p.next=0;p.ai=.45+rnd()*.58})
 announce('Khai chiến • 1 Công   2 Thủ   3 Tụ');narration('fight')
 }else if(phase==='result'&&age>=4.5){
 phase='wait';age=0;pair=[];winner=null;worldId=realm();tier=min(3,wins);refresh();seat()
 }
 return true
}
function crown(){
 phase='result';age=0;round++
 king=pair[winner];king.wins=(king.wins||0)+1;wins=king.wins
 let a=scores.get(king.id)||{name:king.name,total:0,best:0}
 a.total++;a.best=max(a.best,wins);scores.set(king.id,a)
 announce(king.name+' giữ đài ×'+wins+(round%6===0?' • Mở '+realms[realm()]:''))
 refresh();narration(null,king.name+' giữ đài với '+wins+' trận thắng liên tiếp.');if(round%6===0)narration('realm');sfx(5)
}
function join(id,name,el){
 if(!id||!name||waiting.has(id)||phase!=='result'&&pair.some(a=>a.id===id)||king?.id===id)return false
 waiting.add(id);if(!id.startsWith('sample'))narration(null,name+' đã ghi danh ở vị trí '+(queue.length+1)+'.');queue.push({id,name,el,wins:0})
 if(queue.length<=6||queue.length%10===0){announce(name+' • Ghi danh #'+queue.length);refresh()}
 else $('#waiting').textContent=queue.length+' chờ  ·  '+queue.slice(0,6).map(a=>a.name).join(' / ')
 return true
}
function order(side,n){
 if(!demo||!['fight','enter'].includes(phase))return false
 if(t>=75&&phase==='fight'){say('Đã vào nhịp cuối • Giữ chiến thuật hiện tại');return false}
 let p=crew[side];p.next=n
 announce(names[side]+' • '+orders[n]+' từ '+(phase==='enter'?'khai trận':'giây '+(15+15*Math.floor(t/15))))
 return true
}
function aid(side,name,count){
 if(!demo||!['fight','enter'].includes(phase))return false
 let p=crew[side],q=crew[1-side]
 p.aid+=count;p.patron.set(name,(p.patron.get(name)||0)+count)
 p.buff=min(15,Math.round(16*(1-Math.exp(-p.aid/4))))
 for(let a of crew)a.guardGift=min(8,max(0,crew[1-a.s].buff-a.buff-4)*.75)
 p.charge=clock+1.3
 announce(name+' → '+names[side]+'  +'+p.buff+'% công'+(p.buff===15?' • Tối đa':''))
 sfx(5,side);return true
}
function receive(e){
 if(!demo||!e?.userId)return false
 let id=String(e.userId),name=String(e.name||id).replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,18)
 if(e.eventId){
 let key=e.type+'|'+e.eventId
 if(seen.has(key))return false
 seen.add(key);if(seen.size>12000)seen.delete(seen.values().next().value)
 }
 let side=pair.findIndex(a=>a.id===id),n=min(10000,max(1,Math.floor(Number(e.count)||1)))
 if(e.type==='like'){
 if(phase!=='fight')return false
 likes+=n;if(likes>=100){let bonus=5*Math.floor(likes/100);likes%=100;for(let p of crew)p.mp=min(100,p.mp+bonus);announce('Tim • Hai bên +'+bonus+' MP')}
 return true
 }
 if(e.type==='gift'){
 if(e.streaking)return false
 let target=targets.get(id)??(side<0?1:side)
 return aid(target,name,n)
 }
 let cmd=String(e.comment||'').toLowerCase().trim().replace(/^!/,'')
 let m=cmd.match(/^join(?:\s*([1-6]))?$/)
 if(m)return join(id,name,m[1]?+m[1]-1:Math.floor(Math.random()*6))
 if(cmd==='out'&&waiting.has(id)){queue.splice(queue.findIndex(a=>a.id===id),1);waiting.delete(id);refresh();return true}
 if(side>=0&&/^[123]$/.test(cmd))return order(side,+cmd)
 if(['trái','trai','phải','phai'].includes(cmd)&&pair.length){targets.set(id,cmd.startsWith('t')?0:1);return true}
 return false
}
window.voltComment=receive;window.voltEvent=receive
$('#aut').onclick=()=>{room();narration('wait')}
$('#fill').onclick=()=>{room();for(let i=0;i<50;i++){let n=++serial;join('sample'+n,['Minh Kha','An Nhiên','Thiên Vũ','Hạ Vy','Ngọc Lam','Vô Ảnh'][i%6]+' '+n,[2,1,4,0,3,5][i%6])}refresh()}
$('form').onsubmit=e=>{e.preventDefault();room();let name=$('#nick').value.trim()
 if(name&&receive({userId:'local:'+name.toLowerCase(),name,comment:'join '+$('#el').value}))$('#nick').value=''
 else say('Tên trống hoặc đang trong hàng chờ / trên đài.')}
for(let s=0;s<2;s++)$('#g'+s).onclick=()=>{if(!aid(s,'Khán giả',1))say('Chờ hai người lên đài.')}
$('#hearts').onclick=()=>receive({type:'like',userId:'test',count:100})
$('#fast').onclick=()=>{rate=rate===5?1:5;$('#speed').textContent=rate+'×'}
$('#clean').onclick=()=>document.body.classList.toggle('clean')
$('#screen').ondblclick=()=>document.body.classList.remove('clean')
$('#tour').onclick=()=>{
 if(linked)return
 room();offset=(offset+1)%4;worldId=realm();stageAt=clock;refresh()
}
$('#comment').onsubmit=e=>{e.preventDefault();let name=$('#sender').value.trim()
 if(!receive({userId:'local:'+name.toLowerCase(),name,comment:$('#chat').value}))say('Lệnh chưa hợp lệ hoặc bạn chưa lên đài.')
 else $('#chat').value=''}
if(location.search.includes('live=1')&&location.hostname==='127.0.0.1'){
 linked=true;$('#simulate').hidden=true;$('#gallery').hidden=true;$('#livepanel').style.display='none';$('#practice').disabled=$('#go').disabled=true
 let socket=new EventSource('/events')
 socket.onmessage=e=>{let a=JSON.parse(e.data);if(a.type==='status')$('#status').textContent=a.name;else receive(a)}
 socket.onerror=()=>$('#status').textContent='Mất cầu nối • Đang thử lại'
}
function landscape(){
 let realmIndex=visualRealm();
 let img=backgrounds[realmIndex]
 if(realmIndex===0&&tier)rect(0,0,540,777,['','#0945603d','#470e744d','#830b2066'][tier])
 if(img?.naturalWidth)g.drawImage(img,0,0,540,960)
 if(realmIndex===3){
 rect(0,0,540,777,'#430b1cb8');glow(270,290,265,'#fc5836')
 g.fillStyle='#180d29';g.beginPath();g.arc(270,290,104,0,7);g.fill();circle(270,290,105,'#ffdf96',3)
 }
 if(realmIndex===1||realmIndex===2)rect(0,0,540,780,'#02062049')
 if(tier>=2){
 save(270,350,clock*.13);g.globalAlpha=.54
 for(let i=0;i<12;i++){g.rotate(PI/6);path([[0,-167],[12,-199],[0,-233],[-12,-199],[0,-167]],'#ffe49a',1.6)}
 circle(0,0,199,'#ffcc74',2);circle(0,0,163,'#ffcc74',1);end()
 }
 if(tier>=3&&clock%4<.26)bolt(270,37,44+443*(Math.floor(clock/4)%2),604,'#ffc269',2)
 if(tier||realmIndex){
 save(270,692,0,1,.216)
 for(let j=0;j<=tier;j++){
 g.rotate(clock*.08*(j+1));circle(0,0,205+j*29,'#ffdb7b8c',2)
 for(let i=0;i<24;i++){g.rotate(PI/12);path([[199+j*29,0],[210+j*29,-7],[220+j*29,0],[210+j*29,7]],'#ffde94a6')}
 }
 end()
 }
 for(let i=0;i<48*tier+68;i++){
 let x=(i*113.7+13*sin(clock+i))%540,y=(8888+i*113-clock*(41+i%70))%780
 if(y<0)y+=780
 path([[x,y],[x+2,y-7],[x+3,y]],['#78ddff88','#e2faffb0','#ff74ffac','#ff9559ba'][realmIndex])
 }
}
function sigil(p){
 const c=p.color
 if(visualRealm()){
 save(p.X,p.Y-120*p.S);g.globalCompositeOperation='lighter'
 let currentRealm=visualRealm(),ink=['','#aeefff','#fa8aff','#ff8142'][currentRealm]
 if(currentRealm===1){for(let i of [-1,1]){save(0,0,0,i,1);for(let j=0;j<4;j++)path([[0,-24],[-76,-105+j*22+8*sin(clock*4)],[-38,-21+j*12]],'#90dcff49');end()}}
 if(currentRealm===2){for(let j=0;j<3;j++){save(0,17*j,0,1,.26);circle(0,0,65+5*j,ink,2);end()}}
 if(currentRealm===3){for(let j=0;j<8;j++){let a=j*PI/4+clock;glow(cos(a)*73,93*sin(a),9,ink)}}
 end()
 }
 if(p.ward>t){save(p.X,p.Y-110*p.S);g.globalAlpha=.72;circle(0,0,78*p.S,p.color,3);end()}
 if(p.charge>clock){save(p.X,p.Y-124);g.globalAlpha=cl(p.charge-clock);circle(0,0,112,c,4);glow(0,0,93,c);end()}
}
function badge(p){
 let x=p.s?418:122
 text(elements[p.el][0]+'  •  '+orders[p.plan]+(p.next?' → '+orders[p.next]:'')+'  +'+p.buff+'%'+(p.guardGift?'  🛡'+p.guardGift.toFixed(0)+'%':''),x,167,16,p.color,222)
 if(p.act)text(p.act.skill.name,x,199,17,p.color,218)
}
let nextGuide=18,guideIndex=0;
function guide(){
 if(phase!=='fight'||clock<nextGuide)return;
 nextGuide=clock+33;
 narration(['orders','support'][guideIndex++%2]);
}
function liveHUD(){
 rect(0,777,540,183,'#060918')
 let next=queue.slice(0,3).map(a=>a.name).join('   /   ')
 let label=realms[worldId]+'   ·   TẦNG '+(tier+1)+'   /   '+(linked?'LIVE':'PHÒNG THỬ')
 rect(0,0,540,49,'#060918');text(label,270,32,17,'#98ddff')
 if(phase==='wait'){
 rect(0,49,540,130,'#060918');text('ĐỘC CÔ CẦU BẠI',270,107,37,'#ffda7a');text('TRẬN '+(round+1)+'    /    GHI DANH',270,151,19)
 rect(30,277,480,293,'#04081eeb')
 text(king?'♛  '+king.name+'   ×'+wins:'Ai sẽ giữ đài?',270,337,30,'#ffda7a',424)
 text('BÌNH LUẬN JOIN',270,416,39,'#fff')
 text('Chờ thêm '+max(0,(king?1:2)-queue.length)+' chiến binh',270,467,22,'#b5dafa')
 text('JOIN 1–6 để chọn hệ',270,524,21,'#b5dafa')
 }else{
 for(let p of crew)badge(p)
 if(phase==='enter'){
 text('TRẬN '+(round+1)+'    /    '+Math.ceil(3-age),270,294,33,'#fff0aa')
 text(names[0]+'    ×    '+names[1],270,339,22)
 }
 if(phase==='result'){
 let best=[...crew[winner].patron].sort((a,b)=>b[1]-a[1])[0]
 text('Chuỗi '+wins+'   •   '+(best?'MVP  '+best[0]:'Thắng không cần quà'),270,538,18,'#f9dc9f')
 text(round%6===0?'MỞ CÕI  '+realms[realm()].toUpperCase():'Lượt mới sau '+Math.ceil(4.5-age)+'s',270,608,26)
 }}
 let tip=phase==='enter'?'Chọn sẵn 1 Công  ·  2 Thủ  ·  3 Tụ':phase==='fight'?'1 Công    2 Thủ    3 Tụ   •   '+Math.ceil(15-t%15)+'s':'JOIN  •  Xếp hàng theo lượt'
 text(!active?'TẠM DỪNG':tip,270,816,22,'#ffe39e')
 text('♛ ×'+wins+'    /    '+queue.length+' CHỜ    /    ♥ '+likes+' / 100',270,855,17,'#aff1ff')
 text(next||'Bình luận JOIN để thách đấu',270,892,18)
 let cast=ult()
 text(cast?elements[cast.el][2].toUpperCase():clock<noticeAt?notice:['Gõ trái hoặc phải trước khi tặng quà','100 tim cộng 5 MP cho cả hai','Gõ OUT để rời hàng chờ'][Math.floor(clock/5)%3],270,933,18,cast?.color||'#b7c9ee')
}

// Session recovery restarts an interrupted round with the same pair.
const checkpoint='volt-ascension:'+(linked?'stream':'local')+location.pathname
function storeRoom(){
 try{
 let line=demo&&['enter','fight'].includes(phase)?pair.filter(a=>a!==king).concat(queue):queue
 sessionStorage.setItem(checkpoint,JSON.stringify({king,round,offset,serial,queue:line,results:[...scores],seen:[...seen].slice(-1000)}))
 }catch{}
}
function restoreRoom(){
 try{
 let a=JSON.parse(sessionStorage.getItem(checkpoint))
 if(!a||!Array.isArray(a.queue))return
 king=a.king;round=a.round;serial=a.serial;offset=a.offset;scores=new Map(a.results);seen=new Set(a.seen)
 for(let u of a.queue){queue.push(u);waiting.add(u.id)}
 }catch{}
}
restoreRoom()
addEventListener('pagehide',storeRoom)
setInterval(storeRoom,5000)
$('#clear').onclick=()=>{
 if(linked||!confirm('Xóa hàng chờ, kỷ lục và trận đang thử trong tab này?'))return
 queue.length=0;pair=[];king=null;round=wins=serial=offset=0;scores.clear();waiting.clear();targets.clear();seen.clear();feed=[];likes=0;demo=false;room();storeRoom();announce('Đã mở phòng mới')
}
