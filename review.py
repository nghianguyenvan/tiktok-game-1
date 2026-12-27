import pathlib, shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':390,'height':844})
 errors=[]
 a.on('pageerror',lambda e:errors.append(str(e)))
 a.route('http://game.test/**',lambda r:r.fulfill(path=str(pathlib.Path(__file__).resolve().parent.parent/'Ascension.html')) if r.request.url.endswith('index.html') else r.abort())
 a.goto('http://game.test/index.html',wait_until='domcontentloaded')
 a.wait_for_function('sheets.length===3')
 a.evaluate('window.requestAnimationFrame=()=>{}')
 a.wait_for_timeout(380)
 print(a.evaluate("""()=>{
 mute=true;let moves=new Set(),casts=new Set(),seen=new Set();
 for(let i=0;i<roster.length;i++){
 for(let k=0;k<roster[i].moves.length;k++){
  reset();setHero(crew[0],i);crew[0].x=-.63;crew[1].x=.63;crew[1].ai=90;crew[0].mp=100;
  let p=crew[0],q=crew[1];if(!attack(p,k))throw Error('cannot cast '+i+':'+k);
  const skill=p.act.skill;
  t=skill.hit+.01;resolve(p);draw();
  if(skill.self&&q.hp!==100000)throw Error('self skill hit rival '+i+':'+k);
  if(!skill.self&&(!Number.isFinite(q.hp)||q.hp>=100000))throw Error('did not hit '+i+':'+k);
  moves.add(p.act.skill.name);if(k===3)casts.add(p.act.skill.fx)
 }
 }
 reset();const caster=crew[0],target=crew[1];
 caster.mp=100;caster.x=-1.25;target.x=1.25;
 if(!attack(caster,3))throw Error('Could not start cinematic');
 const frozenTime=t, frozenTarget=[target.x,target.hp,target.mp];
 for(let i=0;i<60;i++)update(1/60);
 if(!ultimateScene||t!==frozenTime||frozenTarget.some((value,i)=>value!==[target.x,target.hp,target.mp][i]))throw Error('Combat advanced through wind-up');
 for(let i=0;i<140&&ultimateScene;i++)update(1/60);
 if(ultimateScene||t!==frozenTime||target.hp>=frozenTarget[1])throw Error('Ultimate did not resolve once');
 if(new Set(Object.keys(skillVoice)).size!==96)throw Error('Missing skill announcements');
 const cueEvents=[],routeAudio=combatSound;
 combatSound=(p,skill,phase,receiver)=>cueEvents.push(phase);
 for(const outcome of ['hit','ward','block','parry','evade','miss']){
  reset();cueEvents.length=0;
  const p=crew[0],q=crew[1];
  p.x=-.5;q.x=.5;attack(p,0);
  t=p.act.skill.hit+.01;
  q.x=outcome==='miss'?3.2:.5;
  q.evade=outcome==='evade'?t+1:0;
  q.ward=outcome==='ward'?t+1:0;
  q.block=['block','parry'].includes(outcome);
  q.guard=outcome==='parry'?t-.12:t-.52;
  resolve(p);resolve(p);
  if(cueEvents.join()!==['windup','release',outcome].join())throw Error('Incorrect audio route '+outcome+': '+cueEvents);
 }
 combatSound=routeAudio;
 const used=roster.map(()=>new Set());
 const execute=attack;
 attack=(p,k)=>{const ok=execute(p,k);if(ok)used[p.el].add(k);return ok};
 room();for(let i=0;i<52;i++)receive({userId:i+1,name:'Warrior '+i,comment:'join '+(1+i%roster.length)});
 for(let i=0;i<250000&&round<32;i++){update(1/60);seen.add(worldId)}
 draw();
 if(moves.size!==96||casts.size!==8||round!==32||queue.length!==19||seen.size!==4)throw Error('Unexpected roster or queue result');
 return {moves:moves.size,ultimates:casts.size,round,queued:queue.length,worlds:[...seen],autoVariety:used.map(k=>k.size)}
 }"""))
 assert not errors, errors
 a.evaluate("""()=>{reset();setHero(crew[0],0);setHero(crew[1],5);$('#stage').value=1;crew[0].x=-1.17;crew[1].x=1.27;attack(crew[0],3);t=1.46;draw()}""")
