from pathlib import Path
import base64
import json
import zipfile

project=Path(__file__).resolve().parent
clips={a.stem:'voice/'+a.name for a in (project/'voice').glob('*.mp3')}
textures={a.stem:'sfx/'+a.name for a in (project/'sfx').glob('*.mp3')}
script=(project/'game.js').read_text().replace('/*AUDIO*/','const soundTextures='+json.dumps(textures)+';\n'+(project/'audio.js').read_text())
skill_voice=(project/'skill-voice.json').read_text()
script=script.replace('/*ARSENAL*/','const voices='+json.dumps(clips)+';\nconst skillVoice='+skill_voice+';\n'+(project/'arsenal.js').read_text())
script=script.replace('/*LIVE*/',(project/'live.js').read_text()).replace('/*REPLAY*/',(project/'replay.js').read_text())
(project/'bundle.js').write_text(script)
page=(project/'index.html').read_text().replace('src="game.js"','src="bundle.js"')
(project/'index.html').write_text(page)
for a in [*project.glob('*.png'),*project.glob('*.webp'),*(project/'voice').glob('*.mp3'),*(project/'sfx').glob('*.mp3')]:
    url=a.relative_to(project).as_posix()
    mime='audio/mpeg' if a.suffix=='.mp3' else 'image/'+a.suffix[1:]
    script=script.replace(url,'data:'+mime+';base64,'+base64.b64encode(a.read_bytes()).decode())
lib=(project/'three.js').read_text()
page=page[:page.index('<script src')]+f'<script>{lib}</script><script>{script}</script></html>'
(project.parent/'Ascension.html').write_text(page)
with zipfile.ZipFile(project.parent/'Ascension.zip','w',8) as z:
    files = [*project.iterdir(), *(project/'voice').glob('*.mp3'), *(project/'sfx').glob('*.mp3'), *(project/'docs').rglob('*')]
    for path in files:
        if path.is_file() and not path.name.startswith('.env'):
            z.write(path, 'Ascension/'+path.relative_to(project).as_posix())
