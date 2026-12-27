// Combat mix. Receives simulation events and never changes combat timing or RNG.
const soundFamilies=[
 {weapon:'steel',magic:'fire',pitch:.92}, {weapon:'steel',magic:'ice',pitch:1.10},
 {weapon:'steel',magic:'lightning',pitch:1.02}, {weapon:'fan',magic:'wind',pitch:1.04},
 {weapon:'dagger',magic:'shadow',pitch:1.24}, {weapon:'shield',magic:'holy',pitch:.86},
 {weapon:'staff',magic:'astral',pitch:.95}, {weapon:'bow',magic:'wind',pitch:1.13}
];
const weaponShapes=new Set(['thrust','crescent','claw','fan','flash','rushline','arrow','volley']);
const timbres={
 steel:[940,1719,2590,3820], dagger:[1470,2350,3730,5470], shield:[219,407,773,1560],
 bow:[236,487,920,1720], staff:[308,549,1025,1710], fan:[815,1370,2250,3870],
 ice:[1240,2230,3910,5630], holy:[393,758,1349,2731], astral:[149,303,903,1590],
 fire:[93,126,222,357], lightning:[151,256,1027,2390], wind:[166,244,487,1290],
 shadow:[66,99,231,714]
};
const gameAudio={ctx:null,fx:null,voice:null,output:null,cache:new Map(),active:[],serial:0,userLevel:.92,muted:false,cinema:false};
function initCombatAudio(ctx){
 if(gameAudio.ctx===ctx)return gameAudio;
 const fx=ctx.createGain(),voice=ctx.createGain(),mix=ctx.createGain();
 const limiter=ctx.createDynamicsCompressor();
 limiter.threshold.value=-9;limiter.knee.value=10;limiter.ratio.value=7;
 limiter.attack.value=.003;limiter.release.value=.16;
 const output=ctx.createGain();
 output.gain.value=.88;fx.gain.value=gameAudio.userLevel;voice.gain.value=.79;
 fx.connect(mix);voice.connect(mix);mix.connect(limiter).connect(output).connect(ctx.destination);
 Object.assign(gameAudio,{ctx,fx,voice,output,cache:new Map(),active:[],cinema:false,muted:false});
 return gameAudio;
}
function audioRamp(param,value,duration=.08){
 const now=gameAudio.ctx.currentTime;
 param.cancelScheduledValues(now);
 param.setTargetAtTime(value,now,duration/3);
}
function syncAudioSettings(){
 if(!ac)return;
 const mix=initCombatAudio(ac);
 audioRamp(mix.output.gain,mute?0:.88);
}
function voiceDucking(active){
 if(!ac)return;
 const mix=initCombatAudio(ac);
 audioRamp(mix.fx.gain,mix.userLevel*(active?.59:mix.cinema?.77:1),active?.045:.23);
}
function cinematicMix(active){
 if(!ac)return;
 const mix=initCombatAudio(ac);
 mix.cinema=active;
 voiceDucking(false);
}
function audioHash(s){
 let seed=2166136261;
 for(const c of s)seed=Math.imul(seed^c.codePointAt(0),16777619);
 return seed>>>0;
}
function synthMaterial(kind,material,variant,ctx){
 // Isolated original sound layers. The parameters describe the source, not the skill.
 const lengths={body:.29,ring:.54,armor:.36,swipe:.24,twang:.33,charge:.74,blast:.62,
  trail:.40,step:.17,gift:.71,entry:.56,win:.81};
 const sr=ctx.sampleRate,length=lengths[kind],buffer=ctx.createBuffer(1,Math.ceil(sr*length),sr);
 const wave=buffer.getChannelData(0),m=timbres[material]||timbres.steel;
 const spread=.934+variant*.043;
 let state=audioHash(kind+material+variant),low=0,residue=0,phase=0;
 let peak=0;
 for(let i=0;i<wave.length;i++){
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  const u=i/sr,a=u/length,n=(state/2147483648)-1;
  low+=(n-low)*(.045+.095*sin(PI*a));
  residue+=(low-residue)*.043;
  const high=n-low,mid=low-residue;
  phase+=2*PI*(m[0]*spread)/sr*(1.7-.86*a);
  const body=sin(2*PI*(61*u+2.1*(1-Math.exp(-55*u))))*Math.exp(-28*u);
  let ring=0;
  for(let j=0;j<m.length;j++){
   ring+=sin(2*PI*m[j]*spread*u+sin(u*770)*Math.exp(-75*u)*.28)*Math.exp(-(8+j*9)*u)/(2+j*1.28);
  }
  const open=sin(PI*a)**1.55;
  let v=0;
  switch(kind){
   case 'body': v=.58*body+(mid*1.4+high*.21)*Math.exp(-35*u);break;
   case 'ring': v=(.17*high*Math.exp(-145*u)+ring*.79);break;
   case 'armor': v=.44*body+(high*.37+mid*.7)*Math.exp(-52*u)+.19*ring;break;
   case 'swipe': v=(high*(.32+.28*a)+mid*1.05+sin(phase)*.15)*open;break;
   case 'twang': v=sin(phase)*Math.exp(-26*u)*.62+ring*.34+high*.16*Math.exp(-78*u);break;
   case 'charge': v=(sin(phase*.49+sin(phase*.7)*1.4)*.35+mid*.91+ring*.2)*open*(.81+.18*sin(phase*.051));break;
   case 'blast': v=.63*body+(high*.37+mid*1.36)*Math.exp(-11*u)*(material==='lightning'?(.25+.75*abs(sin(531*u))):1)+.46*ring;break;
   case 'trail': v=(ring*.34+mid*.92+sin(phase*.86)*.2)*open;break;
   case 'step': v=.46*body+(mid*.89+high*.12)*Math.exp(-33*u);break;
   case 'gift': v=ring*.88 + (u>.12?sin((u-.12)*PI*2*m[2]*.76)*Math.exp(-13*(u-.12))*.32:0);break;
   case 'entry': v=(body*.17+mid*.6+sin(phase*.66)*.28)*open;break;
   case 'win': v=ring*.60+sin(2*PI*125*u)*Math.exp(-9*u)*.32;break;
  }
  const head=min(1,u/(kind==='body'?.002:.004));
  const tail=min(1,(length-u)/.025);
  wave[i]=v*head*tail;
  peak=max(peak,abs(wave[i]));
 }
 const scale=peak>.85?.85/peak:1;
 if(scale!==1)for(let i=0;i<wave.length;i++)wave[i]*=scale;
 return buffer;
}
function soundLayer(kind,material,gain,delay=0,shift=1,priority=1,texture=null){
 return {kind,material,gain,delay,shift,priority,texture};
}
function cueRecipe(hero,skill,phase){
 const {weapon,magic,pitch}=hero;
 const isWeapon=weaponShapes.has(skill.fx)&&!skill.self;
 const ranged=skill.fx==='arrow'||(skill.fx==='volley'&&weapon==='bow');
 const basic=skill.mp===0&&!skill.self;
 const big=skill.mp>=60;
 const identity=audioHash(skill.name);
 const tuning=pitch*(.89+(identity%19)/100);
 const L=(kind,material,gain,delay=0,priority=1,texture=null)=>soundLayer(kind,material,gain,delay,tuning,priority,texture);
 switch(phase){
  case 'windup':
   return basic?[L('swipe',weapon,.14)]:[L('charge',isWeapon?weapon:magic,big?.46:.28,0,big?5:2)];
  case 'release':
   return isWeapon?
    [L(ranged?'twang':'swipe',weapon,basic?.63:.53,0,3,ranged?'bow-release':weapon==='fan'?'fan-swing':'blade-swing'),
     ...(!basic?[L('trail',magic,.24,.035,2)]:[])]:
    [L(big?'blast':'trail',magic,big?.60:.46,0,big?6:3),
     L('swipe',weapon,big?.32:.14,.018,2)];
  case 'hit':
   return [L('body',weapon,big?.67:.49,0,big?7:5,isWeapon?(ranged?'arrow-hit':'blade-hit'):null),
    isWeapon?L('armor',weapon,.42,.009,4):L('blast',magic,big?.72:.49,.006,big?7:4,magic),
    ...(!basic&&isWeapon?[L('trail',magic,.28,.036,3)]:[]),
    ...(big?[L('ring',magic,.29,.095,4)]:[])];
  case 'block': case 'ward':
   return [L(phase==='ward'?'blast':'armor',phase==='ward'?magic:'shield',.60,0,5,phase==='ward'?null:'shield-hit'),
    L('ring',phase==='ward'?magic:weapon,.25,.023,3)];
  case 'parry': case 'counter':
   return [L('ring','steel',.64,0,6,'blade-clash'),L('body','shield',.26,.011,4),
    L('twang',magic,.28,.048,4)];
  case 'evade': return [L('swipe','fan',.33,0,2,'sidestep'),L('step','dagger',.19,.065,1)];
  case 'miss': return [L('swipe',weapon,.22,0,2),L('trail',magic,.13,.05,1)];
  case 'self':
   return skill.status==='retreat'?[L('swipe','fan',.38,0,3,'sidestep')]:
    [L('ring',magic,.37,0,3),L('trail',magic,.22,.043,2)];
  default:return [];
 }
}
const eventRecipes={
 gift:[soundLayer('gift','holy',.42,0,1,4,'gift-chime'),soundLayer('ring','astral',.17,.055,1.13,3)],
 entry:[soundLayer('entry','wind',.34,0,1,2),soundLayer('step','shield',.19,.20,1,2)],
 win:[soundLayer('win','holy',.35,0,.92,4),soundLayer('ring','holy',.19,.23,1.22,3)],
 foot:[soundLayer('step','shield',.12,0,1,0)]
};
const textureBuffers=new Map();
async function loadSoundTextures(ctx){
 for(const [name,url] of Object.entries(soundTextures)){
  try{
   const response=await fetch(url);if(!response.ok)continue;
   textureBuffers.set(name,await ctx.decodeAudioData(await response.arrayBuffer()));
  }catch{ /* The designed procedural layer is still playable. */ }
 }
}
function playLayers(layers,position=.0,variation=0){
 if(!ac||mute)return;
 const mixer=initCombatAudio(ac);
 const variant=variation%3;
 const pan=max(-.48,min(.48,position/6.7));
 for(const layer of layers){
  if(mixer.active.length>=18){
   const drop=mixer.active.reduce((a,b)=>a.priority<=b.priority?a:b);
   if(drop.priority>layer.priority)continue;
   drop.gain.gain.setTargetAtTime(0,ac.currentTime,.006);
   drop.source.stop(ac.currentTime+.025);
   mixer.active.splice(mixer.active.indexOf(drop),1);
  }
  const key=layer.kind+'|'+layer.material+'|'+variant;
  let buffer=mixer.cache.get(key);
  if(!buffer){
   buffer=synthMaterial(layer.kind,layer.material,variant,ac);
   if(mixer.cache.size>=96)mixer.cache.delete(mixer.cache.keys().next().value);
   mixer.cache.set(key,buffer);
  }
  const texture=textureBuffers.get(layer.texture);
  playVoice(buffer,layer,texture?.45:1);
  if(texture&&mixer.active.length<18)playVoice(texture,layer,.74);
 }
 function playVoice(buffer,layer,blend){
  const source=ac.createBufferSource(),gain=ac.createGain(),panner=ac.createStereoPanner();
  source.buffer=buffer;source.playbackRate.value=layer.shift;
  gain.gain.value=layer.gain*blend;panner.pan.value=pan;
  source.connect(gain).connect(panner).connect(mixer.fx);
  const entry={source,gain,priority:layer.priority};
  mixer.active.push(entry);
  source.onended=()=>{
   const idx=mixer.active.indexOf(entry);if(idx>=0)mixer.active.splice(idx,1);
   source.disconnect();gain.disconnect();panner.disconnect();
  };
  source.start(ac.currentTime+layer.delay);
 }
}
function combatSound(p,skill,phase,target=p){
 recordReplayCue(p,skill,phase,target);
 if(replayBuilding)return;
 playLayers(cueRecipe(soundFamilies[p.el],skill,phase),target.x,gameAudio.serial++);
}
function arenaSound(event,side){
 playLayers(eventRecipes[event]||[],typeof side==='number'?crew[side]?.x||0:0,gameAudio.serial++);
}
function soundActionBeat(p,elapsed){
 const act=p.act;
 if(!act||act.soundReleased||act.n)return;
 const lead=act.k===3?.37:act.skill.self?.065:.107;
 if(elapsed+1e-6<act.skill.hit-lead)return;
 act.soundReleased=true;
 combatSound(p,act.skill,'release');
}
function prepareAudioLab(){
 const hero=$('#audio-hero'),skill=$('#audio-skill'),outcome=$('#audio-outcome');
 hero.replaceChildren(...roster.map((p,i)=>new Option(p.name+' · '+heroRoles[i],i)));
 function listMoves(){
  skill.replaceChildren(...roster[+hero.value].moves.map((m,i)=>new Option(m.name,i)));
 }
 hero.onchange=listMoves;listMoves();
 let previewTimers=[];
 const play=$('#audio-audition');
 play.onclick=()=>{
  unlock();
  for(const id of previewTimers)clearTimeout(id);
  previewTimers=[];
  const index=+hero.value,move=roster[index].moves[+skill.value],fighter={el:index,x:-1.35};
  if(mute){$('#audio-result').textContent='Bật âm để nghe thử.';return}
  const result=move.self?'self':outcome.value;
  combatSound(fighter,move,'windup');
  previewTimers.push(setTimeout(()=>combatSound(fighter,move,'release'),max(0,(move.hit-(move.mp>=60?.37:.107))*1000)));
  previewTimers.push(setTimeout(()=>combatSound(fighter,move,result,{x:result==='self'?-1.35:1.35}),move.hit*1000));
  $('#audio-result').textContent=move.name+' · '+(move.self?'Tự cường hóa':outcome.selectedOptions[0].textContent);
 };
 const gain=$('#audio-sfx');
 gain.oninput=()=>{gameAudio.userLevel=Number(gain.value)/100;voiceDucking(false)};
}
