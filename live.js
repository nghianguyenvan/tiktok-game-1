let giftEvent=null;
const deferredGifts=new Map(),giftFeed=[];
function clearGiftPresentation(){
 giftEvent=null;
 deferredGifts.clear();
 giftFeed.length=0;
}
function flushDeferredGifts(){
 for(const item of deferredGifts.values())aid(item.side,item.name,item.count,item.label,item.patronId);
 deferredGifts.clear();
}
function recordGift(side,name,count,label,buff){
 const previous=giftFeed.findIndex(item=>item.name===name&&item.side===side&&item.label===label);
 const existing=previous>=0?giftFeed.splice(previous,1)[0]:null;
 const merged=existing&&clock-existing.at<3;
 const item={side,name,label,count:count+(merged?existing.count:0),buff,at:clock};
 giftEvent=item;giftFeed.unshift(item);
 if(giftFeed.length>8)giftFeed.pop();
 if(!merged)narration('gift-thanks','Cảm ơn '+name+' đã tặng '+label+' cho '+names[side]+'.',{dynamic:true,priority:1});
 arenaSound('gift',side);
}
function drawGiftBanner(){
 if(!giftEvent||ultimateScene)return;
 const {name,side,label,count,buff,at}=giftEvent,age=clock-at;
 if(age>4.4)return;
 const color=crew[side].color;
 save();
 g.globalAlpha=win(age,-.03,.21,3.75,4.4);
 const accent=g.createLinearGradient(32,0,508,0);
 accent.addColorStop(0,'#12162d');accent.addColorStop(.52,'#302340');accent.addColorStop(1,'#122740');
 rect(30,708,480,62,accent);rect(30,708,480,2,color);rect(30,768,480,1,'#ffdda891');
 text('CẢM ƠN '+name,270,735,23,'#ffedaa',424);
 text(label+' ×'+count+'   →   '+names[side]+'   +'+buff+'% CÔNG',270,756,16,'#f2e7ff',420);
 end();
}
function drawGiftBurst(p){
 if(!giftEvent||giftEvent.side!==p.s||ultimateScene)return;
 const age=clock-giftEvent.at;
 if(age>2.15)return;
 save(p.X,p.Y,0,1,.32);g.globalAlpha=(1-sm(age/2.15))*.7;
 circle(0,0,24+age*51,p.color,2.5);circle(0,0,15+age*35,'#fff0ad',1.3);end();
 for(let i=0;i<24;i++){
  const a=i*2.399+age*2.2,r=22+i%5*9;
  const x=p.X+cos(a)*r*(.76+age*.36),y=p.Y-12-age*(35+i%7*13)+sin(a)*r*.24;
  const n=2+(i%4)*.9;
  save(x,y,a);g.globalAlpha=win(age,0,.12,1.29,2.15);
  path([[0,-n*1.8],[n,0],[0,n*1.8],[-n,0]],i%3?p.color:'#ffeda8');
  end();
 }
}

const elements=roster.map((hero,i)=>[kinship[i],hero.color,hero.moves[3].name,i%2,0]);
const realms=['Vũ Thành','Nguyệt Cung','Hư Không','Nhật Thực'],orders=['Tự động','Công','Thủ','Tụ']
const backgrounds=[null,new Image,new Image,null]
backgrounds[1].src='temple.png';backgrounds[2].src='neon.png'
let offset=0
const realm=()=> (Math.floor(round/6)+offset)%4
let phase='wait',age=0,round=0,king=null,pair=[],scores=new Map,worldId=0,tier=0,serial=0,notice='',noticeAt=0,stageAt=-10,likes=0,feed=[],targets=new Map,seen=new Set,linked=false
const HP=180000
const waiting=new Set
const doors={call:12,enter:3,result:7};
let called=[],lobbyPaint='';
const checkedIn=new Set(),audience=new Map(),patrons=new Map();
function findNextPair(){
 if(queue.length<(king?1:2))return [];
 return king?[king,queue[0]]:queue.slice(0,2);
}
function clearCall(){
 called=[];checkedIn.clear();
}
function rosterLabel(entry){
 return roster[entry.el]?.name||'Chiến binh';
}
function resultsList(){
 return [...scores.values()].sort((a,b)=>b.best-a.best||b.total-a.total);
}
function patronsList(){
 return [...patrons.values()].sort((a,b)=>b.total-a.total);
}
function playerPresence(id,name){
 if(audience.has(id))audience.delete(id);
 audience.set(id,name);
 if(audience.size>300)audience.delete(audience.keys().next().value);
}
function addPatron(id,name,count){
 const p=patrons.get(id)||{name,total:0};
 p.name=name;p.total+=count;patrons.set(id,p);
}
function callMatch(){
 const next=findNextPair();
 if(next.length!==2)return false;
 called=next;checkedIn.clear();phase='call';age=0;
 announce('Mời '+called[0].name+' và '+called[1].name+' lên đài sau '+doors.call+' giây.');
 narration(null,'Mời '+called[0].name+' và '+called[1].name+'. Lên đài sau mười hai giây.');
 refresh();return true;
}
function reconcileCall(){
 if(phase==='wait'){callMatch();return}
 if(phase!=='call')return;
 const expected=findNextPair();
 if(expected.length===2&&expected[0].id===called[0]?.id&&expected[1].id===called[1]?.id)return;
 clearCall();phase='wait';age=0;
 if(!callMatch()){announce('Đã cập nhật cặp đấu. Sảnh đang chờ thêm người.');refresh()}
}
function nextPairLabel(){
 if(phase==='fight')return queue[0]?'Người thắng trận này × '+queue[0].name:'Chờ người thách đấu';
 const next=phase==='call'?called:phase==='enter'?pair:findNextPair();
 return next.length===2?next.map(p=>p.name).join('  ×  '):'Chờ đủ người để ghép cặp';
}
function scheduleText(){
 if(!active)return 'Sảnh tạm dừng';
 if(phase==='call')return 'Lên đài sau '+max(0,Math.ceil(doors.call-age))+' giây';
 if(phase==='enter')return 'Khai chiến sau '+max(0,Math.ceil(doors.enter-age))+' giây';
 if(phase==='result')return 'Về sảnh sau '+max(0,Math.ceil(doors.result-age))+' giây';
 if(phase==='fight')return 'Cặp kế tiếp được gọi sau khi công bố kết quả';
 return 'Còn thiếu '+max(0,(king?1:2)-queue.length)+' người để gọi cặp';
}
function renderLobbyPanel(){
 const next=nextPairLabel(),schedule=scheduleText();
 const key=[demo,phase,next,schedule,queue.length,checkedIn.size].join('|');
 if(key!==lobbyPaint){
  lobbyPaint=key;$('#lobby-match').textContent=demo?next:'Mở sảnh giữ đài để ghi danh';
  $('#lobby-time').textContent=demo?schedule:'Đang ở chế độ đấu tập';
 }
}
function renderLobbyLists(){
 const pageSize=8,visible=Math.ceil(queue.length/pageSize)||1;
 lobbyPage=max(0,min(lobbyPage,visible-1));
 const first=lobbyPage*pageSize;
 $('#queue-page').textContent=(lobbyPage+1)+' / '+visible;
 $('#queue-prev').disabled=lobbyPage===0;$('#queue-next').disabled=lobbyPage+1>=visible;
 $('#lobby-line').replaceChildren(...queue.slice(first,first+pageSize).map((entry,i)=>{
  const row=document.createElement('li'),name=document.createElement('b'),subtitle=document.createElement('span');
  name.textContent=(first+i+1)+'. '+entry.name;
  subtitle.textContent=rosterLabel(entry)+(called.some(p=>p.id===entry.id)?checkedIn.has(entry.id)?' · Sẵn sàng':' · Được gọi':' · Đang chờ');
  row.append(name,subtitle);return row;
 }));
 // Attendance is based on received events, not TikTok's concurrent-viewer count.
 const recent=[...audience.entries()].reverse().slice(0,12);
 $('#audience-count').textContent=audience.size+' người đã tương tác gần đây';
 $('#audience-line').replaceChildren(...recent.map(([id,name])=>{
  const row=document.createElement('li');row.textContent=name+(waiting.has(id)?' · Đã ghi danh':pair.some(p=>p.id===id)?' · Trên sân':' · Khán giả');return row;
 }));
 const rank=(element,data,description)=>{
  $(element).replaceChildren(...data.slice(0,8).map((row,i)=>{
   const item=document.createElement('li');item.textContent=(i+1)+'. '+row.name+' · '+description(row);return item;
  }));
 };
 rank('#lobby-champs',resultsList(),a=>a.best+' liên thắng / '+a.total+' trận thắng');
 rank('#lobby-patrons',patronsList(),a=>a.total+' quà tiếp sức');
 renderLobbyPanel();
}
let lobbyPage=0;

function announce(msg){
 notice=msg;noticeAt=clock+3.3;say(msg)
 feed.unshift(msg);feed.length=min(10,feed.length)
 $('#feed').textContent=feed.join('\n')
}
function refresh(){
 renderLobbyLists();
 $('#waiting').textContent=queue.length+' chờ  ·  '+queue.slice(0,6).map(a=>a.name).join(' / ')
 $('#board').textContent=[...scores.values()].sort((a,b)=>b.best-a.best||b.total-a.total).slice(0,8).map((a,i)=>(i+1)+'   '+a.name+'   ×'+a.best+'   ·   '+a.total+' thắng').join('\n')||'Chưa có kết quả'
 $('#meta').textContent='Trận '+(round+(phase==='result'?0:1))+'   /   '+realms[worldId]+'   /   Tầng '+(tier+1)
}
function player(side,a){
 let p=crew[side];setHero(p,a.el)
 Object.assign(p,{x:side?1.85:-1.85,hp:HP,aid:0,guardGift:0,patron:new Map,slow:0,charge:0})
 names[side]=a.name
}
function room(){
 if(demo)return
 reset(true);rate=1;$('#speed').textContent='1×';phase='wait';age=0;wins=king?.wins||0;winner=null
 worldId=realm();tier=min(3,wins)
 pair=[];clearCall();refresh();loadout()
}
function seat(){
 if(phase!=='call'||findNextPair().length!==2)return
 pair=[king||queue.shift(),queue.shift()];clearCall()
 for(let a of pair)waiting.delete(a.id)
 reset(true);seed=(Date.now()+round*3923)>>>0;wins=king?.wins||0
 worldId=realm();tier=min(3,wins)
 pair.forEach((a,i)=>player(i,a))
 phase='enter';age=0;
 if(names[0]===names[1]){names[0]+=' · A';names[1]+=' · B'}
 stageAt=clock;likes=0;targets.clear()
 announce(names.join('  ×  ')+' • Lên đài');refresh();loadout();narration(null,names[0]+' và '+names[1]+' tiến vào lôi đài.');arenaSound('entry')
}
function liveTick(dt){
 if(!active)return true
 if(phase==='fight'){guide();return false}
 age+=dt;clock+=dt
 if(phase==='wait'){reconcileCall()}
 else if(phase==='call'&&age>=doors.call){seat()}
 else if(phase==='enter'&&age>=doors.enter){
  phase='fight';age=0;crew.forEach(p=>{p.plan=p.next;p.next=0;p.ai=.45+rnd()*.58});
  announce('Khai chiến • 1 Công   2 Thủ   3 Tụ');narration('fight');refresh();
 }else if(phase==='result'&&age>=doors.result){
  phase='wait';age=0;pair=[];winner=null;worldId=realm();tier=min(3,wins);refresh();reconcileCall();
 }
 return true
}
function crown(){
 phase='result';age=0;round++
 king=pair[winner];king.wins=(king.wins||0)+1;wins=king.wins
 let a=scores.get(king.id)||{name:king.name,total:0,best:0}
 a.total++;a.best=max(a.best,wins);scores.set(king.id,a)
 announce(king.name+' giữ đài ×'+wins+(round%6===0?' • Mở '+realms[realm()]:''))
 refresh();narration(null,king.name+' giữ đài với '+wins+' trận thắng liên tiếp.');if(round%6===0)narration('realm');arenaSound('win')
}
function join(id,name,el){
 if(!id||!name||waiting.has(id)||phase!=='result'&&pair.some(a=>a.id===id)||king?.id===id)return false
 waiting.add(id);if(!id.startsWith('sample'))narration(null,name+' đã ghi danh ở vị trí '+(queue.length+1)+'.');queue.push({id,name,el,wins:0})
 if(queue.length<=6||queue.length%10===0)announce(name+' • Ghi danh #'+queue.length);
 reconcileCall();refresh();
 return true
}
function order(side,n){
 if(!demo||!['fight','enter'].includes(phase))return false
 if(t>=75&&phase==='fight'){say('Đã vào nhịp cuối • Giữ chiến thuật hiện tại');return false}
 let p=crew[side];p.next=n
 announce(names[side]+' • '+orders[n]+' từ '+(phase==='enter'?'khai trận':'giây '+(15+15*Math.floor(t/15))))
 return true
}
function aid(side,name,count,label='Quà tiếp sức',patronId=name){
 if(!demo||!['fight','enter'].includes(phase))return false
 if(ultimateScene){
 const key=JSON.stringify([side,patronId,label]),prior=deferredGifts.get(key);
 deferredGifts.set(key,{side,name,label,patronId,count:count+(prior?.count||0)});return true;
 }
 let p=crew[side];
 addPatron(patronId,name,count);p.aid+=count;p.patron.set(name,(p.patron.get(name)||0)+count)
 p.buff=min(15,Math.round(16*(1-Math.exp(-p.aid/4))))
 for(let a of crew)a.guardGift=min(8,max(0,crew[1-a.s].buff-a.buff-4)*.75)
 p.charge=clock+1.3
 announce(name+' → '+names[side]+'  +'+p.buff+'% công'+(p.buff===15?' • Tối đa':''))
 recordGift(side,name,count,label,p.buff);refresh();return true
}
function receive(e){
 if(!demo||!e?.userId)return false
 let id=String(e.userId),name=String(e.name||id).replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,18)
 if(e.eventId){
 let key=e.type+'|'+e.eventId
 if(seen.has(key))return false
 seen.add(key);if(seen.size>12000)seen.delete(seen.values().next().value)
 }
 playerPresence(id,name);
 if(e.type==='member'){renderLobbyLists();return true}
 let side=pair.findIndex(a=>a.id===id),n=min(10000,max(1,Math.floor(Number(e.count)||1)))
 if(e.type==='like'){
 if(phase!=='fight')return false
 likes+=n;if(likes>=100){let bonus=5*Math.floor(likes/100);likes%=100;for(let p of crew)p.mp=min(100,p.mp+bonus);announce('Tim • Hai bên +'+bonus+' MP')}
 return true
 }
 if(e.type==='gift'){
 if(e.streaking)return false
 let target=targets.get(id)??(side<0?1:side)
 return aid(target,name,n,String(e.giftName||'Quà tiếp sức').slice(0,27),id)
 }
 let cmd=String(e.comment||'').toLowerCase().trim().replace(/^!/,'')
 let m=cmd.match(/^join(?:\s*([1-8]))?$/)
 if(m)return join(id,name,m[1]?+m[1]-1:Math.floor(Math.random()*roster.length))
 if(cmd==='out'&&waiting.has(id)){
  queue.splice(queue.findIndex(a=>a.id===id),1);waiting.delete(id);
  reconcileCall();refresh();return true;
 }
 if(phase==='call'&&['ready','sẵn sàng','san sang'].includes(cmd)&&called.some(p=>p.id===id)){
  checkedIn.add(id);refresh();return true;
 }
 if(side>=0&&/^[123]$/.test(cmd))return order(side,+cmd)
 if(['trái','trai','phải','phai'].includes(cmd)&&pair.length){targets.set(id,cmd.startsWith('t')?0:1);return true}
 return false
}
window.voltComment=receive;window.voltEvent=receive;
$('#queue-prev').onclick=()=>{lobbyPage--;renderLobbyLists()};
$('#queue-next').onclick=()=>{lobbyPage++;renderLobbyLists()};
$('#lobby-open').onclick=()=>{room();$('#lobby-panel').open=true;refresh()};
setInterval(()=>{renderLobbyPanel();if($('#audience-panel').open)renderLobbyLists()},500);
$('#aut').onclick=()=>{room();narration('wait')}
$('#fill').onclick=()=>{room();for(let i=0;i<50;i++){let n=++serial;join('sample'+n,['Minh Kha','An Nhiên','Thiên Vũ','Hạ Vy','Ngọc Lam','Vô Ảnh'][i%6]+' '+n,[2,1,4,0,3,5,6,7][i%8])}refresh()}
$('form').onsubmit=e=>{e.preventDefault();room();let name=$('#nick').value.trim()
 if(name&&receive({userId:'local:'+name.toLowerCase(),name,comment:'join '+$('#el').value}))$('#nick').value=''
 else say('Tên trống hoặc đang trong hàng chờ / trên đài.')}
for(let s=0;s<2;s++)$('#g'+s).onclick=()=>{if(!aid(s,$('#gift-sender').value.trim().slice(0,18)||'Khán giả',1,'Hoa hồng'))say('Chờ hai người lên đài.')}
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
 if(p.counter>t){save(p.X,p.Y-117*p.S);circle(0,0,86*p.S,'#fff4be',2);end()}
 if(p.charge>clock){save(p.X,p.Y-124);g.globalAlpha=cl(p.charge-clock);circle(0,0,112,c,4);glow(0,0,93,c);end()}
}
let nextGuide=18,guideIndex=0;
function guide(){
 if(phase!=='fight'||clock<nextGuide)return;
 nextGuide=clock+33;
 narration(['orders','support'][guideIndex++%2]);
}
function drawRegistration(){
 const palette=arenaSkins[worldId];
 rect(20,213,500,525,'#070e22f7');
 rect(20,213,500,2,palette.edge);
 text('SẢNH GHI DANH',270,259,29,'#f9e8bb');
 text(queue.length+' ĐÃ GHI DANH',145,296,15,'#b6daff');
 text(audience.size+' ĐÃ TƯƠNG TÁC',393,296,15,'#b6daff');
 rect(41,317,458,118,'#182743');
 const headline=phase==='call'?'LÊN ĐÀI SAU '+Math.ceil(max(0,doors.call-age))+' GIÂY':king?'♛ '+king.name+' GIỮ ĐÀI':'CHỜ ĐỦ HAI NGƯỜI';
 text(headline,270,352,24,'#ffe2a1',436);
 text(nextPairLabel(),270,392,22,'#ffffff',428);
 text(phase==='call'?'READY để báo sẵn sàng  ·  '+checkedIn.size+' / 2':'JOIN 1–8 để chọn chiến binh',270,418,15,'#90c9ee',440);
 text('THỨ TỰ LÊN ĐÀI',132,476,16,palette.edge);
 if(!queue.length)text('Chưa có người ghi danh. Gõ JOIN để lấy lượt.',270,530,17,'#e1e9ff',432);
 for(const [i,entry] of queue.slice(0,5).entries()){
  const y=500+i*40,queued=called.some(a=>a.id===entry.id);
  rect(41,y-8,458,34,i%2?'#0b172d':'#102038');
  text(String(i+1).padStart(2,'0'),65,y+13,15,queued?'#ffdf91':'#7892b3');
  text(entry.name,187,y+13,18,'#fff',178);
  text(queued?(checkedIn.has(entry.id)?'SẴN SÀNG':'ĐƯỢC GỌI'):rosterLabel(entry),404,y+13,13,queued?'#ffdf91':'#afc8e5',175);
 }
 if(queue.length>5)text('+'+(queue.length-5)+' người còn lại trong danh sách sảnh',270,720,14,'#9db4d3');
}
function drawPodium(){
 const combat=resultsList().slice(0,3),support=patronsList()[0];
 rect(29,331,482,372,'#070e22f8');rect(29,331,482,2,'#ffcf73');
 text('BẢNG VINH DANH',270,375,30,'#ffe0a5');
 text(names[winner]+' giữ đài  ·  ×'+wins,270,416,20,'#fff',448);
 for(const [i,item] of combat.entries()){
  const y=454+i*49;
  rect(50,y,440,39,i===0?'#382a3f':'#15233d');
  text('#'+(i+1),77,y+26,17,i===0?'#ffdf98':'#b1d0ef');
  text(item.name,207,y+26,20,'#ffffff',196);
  text(item.best+' liên thắng',403,y+26,15,'#ffdeaa',140);
 }
 text(support?'TIẾP SỨC DẪN ĐẦU  ·  '+support.name+' ×'+support.total:'Chưa có quà tiếp sức',270,633,16,'#ffd990',445);
 text('Về sảnh sau '+Math.ceil(max(0,doors.result-age))+' giây',270,674,17,'#c2d5f0');
}

function liveHUD(){
 rect(0,777,540,183,'#060918')
 let next=queue.slice(0,3).map(a=>a.name).join('   /   ')
 if(phase==='wait'||phase==='call'){drawArenaHeader();drawRegistration()}
 else if(phase==='enter'){
  text('TRẬN '+(round+1)+'    /    '+Math.ceil(doors.enter-age),270,294,33,'#fff0aa');
  text(names[0]+'    ×    '+names[1],270,339,22);
 }else if(phase==='result')drawPodium();
 let tip=phase==='enter'?'Chọn sẵn 1 Công  ·  2 Thủ  ·  3 Tụ':phase==='fight'?'1 Công    2 Thủ    3 Tụ   •   '+Math.ceil(15-t%15)+'s':'JOIN  •  Xếp hàng theo lượt'
 rect(0,777,540,2,arenaSkins[worldId].edge+'6b');
 text(!active?'TẠM DỪNG':tip,270,812,18,'#ffe39e');
 text(queue.length+' ĐANG CHỜ',97,853,15,'#a4d8ff',160);
 text('♛ ×'+wins,270,853,16,'#f7db97');
 text('♥ '+likes+' / 100',442,853,15,'#b6d7f4',158);
 rect(27,869,486,1,'#43537270');
 text(phase==='fight'?'TIẾP THEO  ·  '+nextPairLabel():next||'Bình luận JOIN để thách đấu',270,895,16,'#f2f4ff',490);
 const help=['Gõ TRÁI hoặc PHẢI trước khi gửi quà','100 tim nạp 5 MP cho cả hai','Gõ OUT để rời hàng chờ'];
 text(clock<noticeAt&&!giftEvent?notice:help[Math.floor(clock/5)%3],270,933,16,'#b7c9ee',490);
}

// Session recovery restarts an interrupted round with the same pair.
const checkpoint='volt-ascension:'+(linked?'stream':'local')+location.pathname
function storeRoom(){
 try{
 let line=demo&&['enter','fight'].includes(phase)?pair.filter(a=>a!==king).concat(queue):queue
 sessionStorage.setItem(checkpoint,JSON.stringify({king,round,offset,serial,queue:line,results:[...scores],patrons:[...patrons],seen:[...seen].slice(-1000)}))
 }catch{}
}
function restoreRoom(){
 try{
 let a=JSON.parse(sessionStorage.getItem(checkpoint))
 if(!a||!Array.isArray(a.queue))return
 king=a.king;round=a.round;serial=a.serial;offset=a.offset;scores=new Map(a.results);for(const [id,p] of (a.patrons||[]))patrons.set(id,p);seen=new Set(a.seen)
 for(let u of a.queue){queue.push(u);waiting.add(u.id)}
 }catch{}
}
restoreRoom()
addEventListener('pagehide',storeRoom)
setInterval(storeRoom,5000)
$('#clear').onclick=()=>{
 if(linked||!confirm('Xóa hàng chờ, kỷ lục và trận đang thử trong tab này?'))return
 queue.length=0;pair=[];king=null;round=wins=serial=offset=0;scores.clear();patrons.clear();audience.clear();clearCall();waiting.clear();targets.clear();seen.clear();feed=[];likes=0;demo=false;room();storeRoom();announce('Đã mở phòng mới')
}
