"""Generate the skill voice catalog from the roster using Piper and Voicebox."""
import argparse
import base64
import json
import re
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument('--model', required=True)
args = parser.parse_args()

source = (root / 'arsenal.js').read_text()
names = list(dict.fromkeys(re.findall(r"(?:\bmove\(|\bextraMove\('[^']+',)\s*'([^']+)'", source)))
voice = root / 'voice'
voice.mkdir(exist_ok=True)
worker = subprocess.Popen(
    [sys.executable, str(root/'announcer.py'), '--worker', '--model',
     args.model, '--effects', str(root)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True
)
manifest = {}
try:
    for index, name in enumerate(names):
        key = f'skill-{index:03}'
        clip = voice / f'{key}.mp3'
        worker.stdin.write(json.dumps({'text':name+'!', 'style':1}, ensure_ascii=False)+'\n')
        worker.stdin.flush()
        data = worker.stdout.readline().strip()
        if not data or data == '-':
            raise RuntimeError(f'Voicebox worker did not render {name}')
        clip.write_bytes(base64.b64decode(data))
        manifest[name] = key
    for key, name in (('gift-thanks','Cảm ơn bạn đã gửi quà tiếp sức cho chiến binh!'),):
        worker.stdin.write(json.dumps({'text':name,'style':1}, ensure_ascii=False)+'\n')
        worker.stdin.flush()
        (voice/f'{key}.mp3').write_bytes(base64.b64decode(worker.stdout.readline().strip(), validate=True))
    (root/'skill-voice.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+'\n')
finally:
    worker.stdin.close()
    worker.wait()
