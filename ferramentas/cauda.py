"""Mostra o volume de cada fala em janelas de 0,1 s, para achar sobra no fim. Uso: cauda.py <pasta/juntos>"""
import sys, glob, subprocess, struct, math
for f in sorted(glob.glob(sys.argv[1]+'/[ef]*.wav')):
    b=subprocess.check_output(['ffmpeg','-v','error','-i',f,'-ar','8000','-ac','1','-f','s16le','-'])
    s=struct.unpack(f'<{len(b)//2}h',b); v=[]
    for i in range(0,len(s)-400,800):
        w=s[i:i+800]; v.append(round(20*math.log10(max(1,math.sqrt(sum(x*x for x in w)/len(w)))/32768)))
    print(f[-7:-4],round(len(s)/8000,2),'s fim:',v[-34:])
