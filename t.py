# accuracy and speed of an open Yiddish speech model on short public Yiddish audio
import subprocess, time, os
from faster_whisper import WhisperModel
A='https://archive.org/download/'
S=[A+'NRY150609Shelach/NRY-15-06-09-Shelach.mp3', A+'NRY150629BolokGiluyArayos/NRY-15-06-29-Bolok_Giluy_Arayos.mp3', A+'NRY150616Korach/NRY-15-06-16-Korach.mp3']
clips=[]
for n,u in enumerate(S):
    for t in (60,300,700,1100):
        f='c%d_%d.wav'%(n,t)
        if subprocess.run(['timeout','90','ffmpeg','-loglevel','error','-y','-ss',str(t),'-t','7','-i',u,'-ac','1','-ar','16000',f]).returncode==0: clips.append(f)
import wave, numpy as np
def load(f):
    with wave.open(f) as w: return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768.0
out=['# Yiddish STT test','']
t=time.time(); m=WhisperModel('ivrit-ai/yi-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8'); out.append('model load %.0fs, %d cores'%(time.time()-t,os.cpu_count()))
for f in clips:
    for beam in (5,):
        a=load(f); t=time.time(); s,i=m.transcribe(a,language='yi',beam_size=beam,condition_on_previous_text=False); x=' '.join(g.text.strip() for g in s)
        out.append('- %s | %.0fs audio | %.1fs | %s'%(f,i.duration,time.time()-t,x))
    open('results.md','w').write('\n'.join(out)+'\n'); print(out[-1],flush=True)
