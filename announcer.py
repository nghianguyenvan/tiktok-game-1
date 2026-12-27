"""Render Vietnamese announcer clips with Piper and the Voicebox effects module."""
import argparse
import io
import json
import subprocess
import sys
from pathlib import Path
import numpy as np
from piper_tts import PiperVoice

root = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument('--model', type=Path, required=True)
parser.add_argument('--effects', type=Path, required=True)
parser.add_argument('--worker', action='store_true')
args = parser.parse_args()
sys.path.insert(0, str(args.effects))
from effects import apply_effects
voice = PiperVoice.load(args.model)
sr = voice.config.sample_rate
presets = [
    [],
    [('pitch_shift', {'semitones': -2}), ('reverb', {'wet_level': .16, 'dry_level': .9, 'room_size': .36})],
    [('chorus', {'mix': .19, 'rate_hz': 1.8}), ('delay', {'delay_seconds': .115, 'mix': .1, 'feedback': .17})]
]
def render(text, style):
    chunks = [c.audio_float_array for c in voice.synthesize(text)]
    if not chunks:
        return b''
    signal = np.pad(np.concatenate(chunks), (sr//22, sr//6))
    effects = [('highpass', {'cutoff_frequency_hz': 82}), ('compressor', {'threshold_db': -17, 'ratio': 2.7})]
    y = apply_effects(signal, sr, [dict(type=t, params=p) for t,p in effects+presets[style]])
    return subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(sr),'-i','-','-f','mp3','-b:a','64k','-'],input=(.82*y/max(.01,np.abs(y).max())).astype('f').tobytes(),stdout=subprocess.PIPE,check=True).stdout

if args.worker:
    import base64
    for line in sys.stdin:
        try:
            data=json.loads(line)
            result=render(data['text'][:130], max(0,min(2,int(data['style']))))
            print(base64.b64encode(result).decode(), flush=True)
        except Exception:
            print('-',flush=True)
else:
    phrases = {
     'intro':'Độc cô cầu bại. Chào mừng đến lôi đài!',
     'wait':'Bình luận join để ghi danh. Đủ hai người, lôi đài tự mở.',
     'orders':'Một để tấn công, hai để phòng thủ, ba để tụ lực. Lệnh áp dụng ở nhịp tiếp theo.',
     'support':'Để hỗ trợ, hãy bình luận trái hoặc phải trước khi tặng quà.',
     'enter':'Hai chiến binh đang tiến vào lôi đài.',
     'fight':'Khai chiến!',
     'win':'Xin chúc mừng người giữ đài!',
     'realm':'Cổng dịch chuyển đã mở. Lôi đài sắp chuyển sang thế giới kế tiếp.',
     'ultimate':'Tuyệt kỹ thức tỉnh!',
    }
    (root/'voice').mkdir(exist_ok=True)
    for style in range(3):
        for name,text in phrases.items():
            (root/'voice'/f'{style}-{name}.mp3').write_bytes(render(text,style))
