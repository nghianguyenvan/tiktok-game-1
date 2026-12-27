// Record world snapshots and semantic audio cues on the simulation clock.
// Rendering a replay borrows the canvas only; the room's state is restored in finally.
const REPLAY_SCHEMA=1,REPLAY_STEP=1/30,REPLAY_LIMIT=6900;
const replayKinds={hit:'Đánh thường trúng giáp',parry:'Phản đòn',ultimate:'Tuyệt kỹ'};
let replayRecording=null,replayLast=null,replayPlayback=null,replayImported=null;
let replayBuilding=false,replayDrawing=false,replayDisplayRealm=null;
const replaySamples=new Map();

function replaySnapshot(time){
 return {time,t,clock,shake,realm:visualRealm(),tier:demo?tier:0,names:[...names],
  fighters:crew.map(p=>({
   x:p.x,v:p.v,dir:p.dir,s:p.s,el:p.el,skin:p.skin,color:p.color,c:p.c,
   hp:p.hp,mp:p.mp,ward:p.ward,counter:p.counter,hurt:p.hurt,launch:p.launch,
   block:p.block,stun:p.stun,step:p.step,charge:p.charge,heavy:!!p.heavy,
   act:p.act?{k:p.act.k,start:p.act.start,end:p.act.end,n:p.act.n,targetX:p.act.targetX}:null
  })),
  maxHp:demo?HP:100000,fx:fx.map(f=>({...f})),
  cast:ultimateScene?{side:ultimateScene.fighter.s,elapsed:ultimateScene.elapsed,impact:ultimateScene.impact,
   action:{k:ultimateScene.action.k,end:ultimateScene.action.end}}:null};
}
function newReplay(label){
 return {schema:REPLAY_SCHEMA,label,frames:[],cues:[],highlights:[],time:0,next:0,seed};
}
function recordReplayFrame(force=false){
 const r=replayRecording;
 if(!r||!force&&r.time+1e-8<r.next)return;
 r.next=r.time+REPLAY_STEP-.0001;
 if(r.frames.length>=REPLAY_LIMIT)return;
 r.frames.push(replaySnapshot(r.time));
}
function recordReplayCue(p,skill,phase,target){
 const r=replayRecording;
 if(!r||r.cues.length>=4800)return;
 const skillEl=roster[p.el].moves.includes(skill)?p.el:roster.findIndex(hero=>hero.moves.includes(skill));
 if(skillEl<0)return;
 r.cues.push({time:r.time,el:p.el,skillEl,k:roster[skillEl].moves.indexOf(skill),phase,x:target.x,
  speak:phase==='windup'});
}
function markReplay(p,action,kind){
 const r=replayRecording;
 if(!r||!kind||r.highlights.length>=360)return;
 r.highlights.push({kind,time:r.time,start:action.replayStart??max(0,r.time-1),skill:action.skill.name,side:p.s});
}
function simulate(dt){
 const fighting=!demo&&mode==='duel'||demo&&phase==='fight';
 if(fighting&&active&&winner===null){
  if(!replayRecording)replayRecording=newReplay(names.join(' × '));
  replayRecording.time+=dt;
  recordReplayFrame();
 }
 advanceGame(dt);
 const r=replayRecording;
 if(r&&winner!==null&&r.frames.length){
  recordReplayFrame(true);
  replayLast=r;
  replayRecording=null;
  renderReplaySources();
 }
}
function abandonRecording(){
 if(replayRecording?.frames.length&&replayRecording.highlights.length)replayLast=replayRecording;
 replayRecording=null;
 if(!replayBuilding)closeReplay();
}
function restoreActors(frame){
 return frame.fighters.map(p=>{
  const actor={...p};
  if(p.act){
   const skill=roster[p.el].moves[p.act.k];
   actor.act={...p.act,skill,marks:[skill.hit]};
  }
  return actor;
 });
}
function withReplayFrame(frame,render){
 const saveRoom={t,clock,shake,ultimateScene,demo,practice,worldId,tier,winner,active,mode,
  names:[...names],actors:[...crew],fx:[...fx]};
 const actors=restoreActors(frame);
 try{
  t=frame.t;clock=frame.clock;shake=frame.shake;worldId=frame.realm;tier=frame.tier;
  replayDisplayRealm=frame.realm;winner=null;demo=false;practice=true;active=true;mode='duel';
  names.splice(0,2,...frame.names);crew.splice(0,2,...actors);fx.splice(0,fx.length,...frame.fx);
  ultimateScene=frame.cast?{fighter:actors[frame.cast.side],action:{...frame.cast.action,skill:roster[actors[frame.cast.side].el].moves[frame.cast.action.k]},elapsed:frame.cast.elapsed,impact:frame.cast.impact}:null;
  renderingReplayFrame=frame;
  return render();
 }finally{
  ({t,clock,shake,ultimateScene,demo,practice,worldId,tier,winner,active,mode}=saveRoom);
  names.splice(0,2,...saveRoom.names);crew.splice(0,2,...saveRoom.actors);fx.splice(0,fx.length,...saveRoom.fx);
  replayDisplayRealm=null;renderingReplayFrame=null;
 }
}
let renderingReplayFrame=null;
function actorFixture(el,side,x){
 const actor={s:side,dir:side?-1:1,x,v:0,step:0,ward:0,counter:0,evade:0,hurt:-5,launch:-5,
  stun:0,block:false,guard:-5,mp:100,hp:100000,buff:0,guardGift:0,plan:0,charge:0,
  cd:Array(roster[el].moves.length).fill(0),act:null};
 setHero(actor,el);return actor;
}
function buildReplaySample(kind){
 if(replaySamples.has(kind))return replaySamples.get(kind);
 const arena=kind==='ultimate'?1:0;
 const actors=kind==='ultimate'?[actorFixture(6,0,-1.62),actorFixture(7,1,1.72)]:
  [actorFixture(2,0,-.58),actorFixture(1,1,.58)];
 const setup={realm:arena,tier:0,t:0,clock:0,shake:0,maxHp:100000,names:actors.map(p=>roster[p.el].name),
  fighters:actors,fx:[],cast:null};
 const oldRecording=replayRecording,savedHold=hold;
 const r=newReplay(replayKinds[kind]);
 r.seed=245;
 replayRecording=r;replayBuilding=true;
 try{
  withReplayFrame(setup,()=>{
   for(let i=0;i<=255;i++){
    r.time=i/60;
    const p=crew[0],q=crew[1];
    if(i===38)attack(p,kind==='ultimate'?3:0);
    if(ultimateScene)advanceUltimate(1/60);
    else{
     t+=1/60;
     if(p.act&&t-p.act.start>=p.act.end)p.act=null;
     if(kind==='parry'&&p.act&&actionTime(p)>=p.act.skill.hit-.13){q.block=true;q.guard=t-.08}
     if(p.act){soundActionBeat(p,actionTime(p));resolve(p)}
     if(!p.act)q.block=false;
     if(q.knock){q.x+=q.knock/60;q.knock*=.87}
     if(p.knock){p.x+=p.knock/60;p.knock*=.87}
    }
    clock+=1/60;shake*=.87;
    while(fx.length&&t-fx[0].time>.73)fx.shift();
    recordReplayFrame();
   }
  });
 }finally{
  replayBuilding=false;replayRecording=oldRecording;hold=savedHold;
 }
 replaySamples.set(kind,r);
 return r;
}
function selectedReplay(){
 const source=$('#replay-source').value;
 return source==='sample'?buildReplaySample($('#replay-kind').value):
  source==='import'?replayImported:replayLast;
}
function renderReplaySources(){
 $('#replay-source option[value=last]').disabled=!replayLast;
 $('#replay-source option[value=import]').disabled=!replayImported;
 updateReplayMarkers();
}
function frameBefore(frames,time){
 let left=0,right=frames.length-1;
 while(left<right){
  const mid=Math.ceil((left+right)/2);
  if(frames[mid].time<=time)left=mid;else right=mid-1;
 }
 return frames[left];
}
function updateReplayMarkers(){
 const source=$('#replay-source').value,kind=$('#replay-kind').value;
 const recording=source==='sample'?null:source==='import'?replayImported:replayLast;
 const marks=recording?.highlights.filter(h=>h.kind===kind)||[];
 const field=$('#replay-marker');
 field.replaceChildren(...(marks.length?marks.map((m,i)=>new Option(`Pha ${i+1} · ${m.skill} · ${m.time.toFixed(1)}s`,i)):
  [new Option(source==='sample'?replayKinds[kind]:'Chưa có pha này',0)]));
 field.disabled=!marks.length;
}
function runReplayBenchmark(){
 if(linked)return;
 $('#fighter').value=2;$('#rival').value=1;$('#stage').value=0;
 previewCombo();
 seed=245;
 loadout();say('Đang chạy bài chuẩn AI · Thiên Vũ × Băng Lam');
}
function playReplay(full=false){
 const recording=selectedReplay(),kind=$('#replay-kind').value;
 if(!recording?.frames.length)return say('Chưa có bản ghi để phát.');
 const highlight=full?null:recording.highlights.filter(entry=>entry.kind===kind)[Number($('#replay-marker').value)||0];
 if(!full&&!highlight)return say('Bản ghi này không có pha đã chọn. Chọn Phát cả trận để xem toàn bộ.');
 const end=recording.frames.at(-1).time;
 const from=highlight?max(0,highlight.start-.48):0;
 const to=highlight?min(end,highlight.time+1.12):end;
 replayPlayback={recording,time:from,from,to,playing:true,last:from,
  label:highlight?.skill||recording.label,cursor:recording.cues.findIndex(e=>e.time>=from)};
 $('#replay-progress').disabled=false;$('#replay-progress').max=Math.max(1,to-from);
 $('#replay-status').textContent=replayPlayback.label;refreshReplayTime();
}
function refreshReplayTime(){
 if(!replayPlayback)return;
 const p=replayPlayback;
 $('#replay-progress').value=p.time-p.from;
 $('#replay-time').textContent=(p.time-p.from).toFixed(2)+' / '+(p.to-p.from).toFixed(2)+' giây';
 $('#replay-pause').textContent=p.playing?'Dừng':'Phát';
}
function closeReplay(){
 if(replayPlayback)hush();
 replayPlayback=null;
 const progress=$('#replay-progress');
 if(progress){progress.value=0;progress.disabled=true;$('#replay-pause').textContent='Phát';$('#replay-time').textContent=''}
}
function renderReplay(seconds){
 const player=replayPlayback;
 if(player.playing){
  player.time=min(player.to,player.time+seconds*Number($('#replay-speed').value));
  const cues=player.recording.cues;
  while(player.cursor>=0&&player.cursor<cues.length&&cues[player.cursor].time<=player.time){
   const e=cues[player.cursor++];
   const m=roster[e.skillEl??e.el]?.moves[e.k];
   if(m&&$('#replay-sound').checked){
    playLayers(cueRecipe(soundFamilies[e.el],m,e.phase),e.x,player.cursor-1);
    if(e.speak&&$('#replay-voice').checked)narration(skillVoice[m.name],m.name+'!',{skill:true});
   }
  }
  if(player.time>=player.to)player.playing=false;
 }
 const frame=frameBefore(player.recording.frames,player.time);
 replayDrawing=true;
 try{
  withReplayFrame(frame,()=>{
   draw();
   g.setTransform(1.5,0,0,1.5,0,0);
   rect(0,782,540,178,'#070e21');
   text(player.label,270,881,23,'#fff1bc',480);
   text('PHÁT LẠI   '+(player.time-player.from).toFixed(2)+' / '+(player.to-player.from).toFixed(2)+'s',270,826,18,'#a6d9ff');
   text($('#replay-camera').value==='fixed'?'Camera cố định':'Camera theo trận',270,926,14,'#a6b7d1');
  });
 }finally{replayDrawing=false}
 refreshReplayTime();
}
function exportReplay(){
 const r=selectedReplay();
 if(!r?.frames.length)return say('Chưa có bản ghi để lưu.');
 const url=URL.createObjectURL(new Blob([JSON.stringify(r)],{type:'application/json'}));
 const link=document.createElement('a');link.href=url;link.download='volt-replay.json';link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function validReplay(r){
 const finite=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
 const span=(list,limit)=>Array.isArray(list)&&list.length<=limit;
 if(r?.schema!==REPLAY_SCHEMA||typeof r.label!=='string'||r.label.length>100||
    !span(r.frames,REPLAY_LIMIT)||!r.frames.length||!span(r.cues,4800)||!span(r.highlights,360))return false;
 let prev=-1;
 for(const frame of r.frames){
  if(!frame||!finite(frame.time,prev,300)||!finite(frame.t,0,100)||!finite(frame.clock,0,1e8)||
   !finite(frame.shake,0,1)||!Number.isInteger(frame.realm)||!arenaSkins[frame.realm]||
   !finite(frame.tier,0,3)||![100000,HP].includes(frame.maxHp)||
   !span(frame.fighters,2)||frame.fighters.length!==2||!span(frame.names,2)||frame.names.length!==2||
   frame.names.some(n=>typeof n!=='string'||n.length>50)||!span(frame.fx,70))return false;
  prev=frame.time;
  for(const [i,p] of frame.fighters.entries()){
   if(!p||p.s!==i||p.dir!==(i?-1:1)||!roster[p.el]||!Number.isInteger(p.el)||
    !finite(p.skin,0,1)||typeof p.color!=='string'||!/^#[0-9a-f]{6}$/i.test(p.color)||
    !finite(p.c,0,0xffffff)||
    !['x','v','hp','mp','ward','counter','hurt','launch','stun','step','charge'].every(k=>finite(p[k],-1e9,1e9)))return false;
   if(p.act&&(!roster[p.el].moves[p.act.k]||!['start','end','n','targetX'].every(k=>finite(p.act[k],-100,100))))return false;
  }
  if(frame.cast&&(![0,1].includes(frame.cast.side)||!roster[frame.fighters[frame.cast.side].el].moves[frame.cast.action?.k]||!finite(frame.cast.action.end,0,8)||!finite(frame.cast.elapsed,0,8)))return false;
  for(const f of frame.fx)if(!f||![0,1].includes(f.j)||!finite(f.time,0,100)||typeof f.n!=='string'||
   typeof f.c!=='string'||!/^#[0-9a-f]{6}$/i.test(f.c))return false;
 }
 prev=-1;
 for(const cue of r.cues){
  if(!cue||!roster[cue.el]||!roster[cue.skillEl??cue.el]?.moves[cue.k]||!finite(cue.time,prev,300)||!finite(cue.x,-10,10)||
   !['windup','release','hit','block','ward','parry','counter','evade','miss','self'].includes(cue.phase))return false;
  prev=cue.time;
 }
 return r.highlights.every(h=>h&&Object.hasOwn(replayKinds,h.kind)&&finite(h.time,0,300)&&finite(h.start,0,h.time)&&typeof h.skill==='string');
}
function bindReplay(){
 $('#replay-go').onclick=()=>playReplay(false);
 $('#replay-source').onchange=$('#replay-kind').onchange=updateReplayMarkers;
 $('#replay-benchmark').onclick=runReplayBenchmark;
 $('#replay-full').onclick=()=>playReplay(true);
 $('#replay-close').onclick=closeReplay;
 $('#replay-pause').onclick=()=>{
  if(!replayPlayback)return;
  const p=replayPlayback;
  if(p.time>=p.to){p.time=p.from;p.cursor=p.recording.cues.findIndex(e=>e.time>=p.from);p.playing=true}
  else p.playing=!p.playing;
  refreshReplayTime();
 };
 $('#replay-progress').oninput=e=>{
  const p=replayPlayback;
  if(!p)return;
  p.time=p.from+Number(e.target.value);p.playing=false;
  p.cursor=p.recording.cues.findIndex(q=>q.time>=p.time);refreshReplayTime();
 };
 $('#replay-export').onclick=exportReplay;
 $('#replay-import').onchange=async e=>{
  try{
   if(!e.target.files[0]||e.target.files[0].size>24*1024*1024)throw Error();
   const r=JSON.parse(await e.target.files[0].text());
   if(!validReplay(r))throw Error();
   replayImported=r;renderReplaySources();$('#replay-source').value='import';updateReplayMarkers();say('Đã nạp bản ghi '+r.label);
  }catch{say('Tệp phát lại không tương thích hoặc vượt 24 MB.')}
  e.target.value='';
 };
 if(linked){
  $('#replay-go').disabled=$('#replay-full').disabled=$('#replay-benchmark').disabled=true;
  $('#replay-status').textContent='Có thể lưu trận LIVE. Mở tệp trong phòng thử để phát lại.';
 }
 renderReplaySources();
}
