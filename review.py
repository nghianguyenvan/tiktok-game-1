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
 for(let i=0;i<6;i++){
 for(let k=0;k<5;k++){
  reset();setHero(crew[0],i);crew[0].x=-.63;crew[1].x=.63;crew[1].ai=90;crew[0].mp=100;
  let p=crew[0],q=crew[1];if(!attack(p,k))throw Error('cannot cast '+i+':'+k);
  t=p.act.skill.hit; resolve(p);draw();
  if(!Number.isFinite(q.hp)||q.hp>=100000)throw Error('did not hit '+i+':'+k);
  moves.add(p.act.skill.name);if(k===3)casts.add(p.act.skill.fx)
 }
 }
 room();for(let i=0;i<52;i++)receive({userId:i+1,name:'Warrior '+i,comment:'join '+(1+i%6)});
 for(let i=0;i<250000&&round<32;i++){update(1/60);seen.add(worldId)}
 draw();
 return [moves.size,casts.size,round,queue.length,[...seen],lookImages.map(i=>i.naturalWidth)]
 }"""))
 assert not errors, errors
 a.evaluate("""()=>{reset();setHero(crew[0],0);setHero(crew[1],5);$('#stage').value=1;crew[0].x=-1.17;crew[1].x=1.27;attack(crew[0],3);t=1.46;draw()}""")
