# Two quiet interface sounds, made from scratch: a low body tone, a few data ticks, and a thin glassy tone on top.
import numpy as np, wave
SR=44100
def tone(f0,f1,dur,attack,decay,at,total,detune=0.0):
    n=int(total*SR); t=np.arange(n)/SR-at; on=(t>=0)&(t<dur); u=np.clip(t,0,dur)
    phase=2*np.pi*(f0*u+(f1-f0)*u*u/(2*dur)); wavef=np.sin(phase)+(np.sin(phase*(1+detune)) if detune else 0)
    env=np.minimum(1,u/attack)*np.exp(-u/decay)*np.clip((dur-u)/0.03,0,1)
    return wavef*env*on/(2 if detune else 1)
def ticks(times,total,seed,freq):
    rng=np.random.default_rng(seed); out=np.zeros(int(total*SR)); n=int(0.007*SR); k=np.arange(n)/SR
    for i,at in enumerate(times):
        a=int(at*SR); out[a:a+n]+=(0.6*np.sin(2*np.pi*freq*(1+0.12*rng.standard_normal())*k)+0.4*rng.standard_normal(n))*np.exp(-k/0.0016)
    return out
def room(x,wet,seed):
    n=int(0.45*SR); k=np.arange(n)/SR; ir=np.random.default_rng(seed).standard_normal(n)*np.exp(-k/0.11)
    ir=np.convolve(ir,np.ones(24)/24,'same'); ir/=np.sqrt((ir**2).sum()); size=len(x)+n
    return x+wet*np.fft.irfft(np.fft.rfft(x,size)*np.fft.rfft(ir,size),size)[:len(x)]
def save(name,x,peak):
    x=x-x.mean(); h=int(0.003*SR); x[:h]*=np.linspace(0,1,h); f=int(0.08*SR); x[-f:]*=np.linspace(1,0,f)**2; x*=peak/np.abs(x).max()
    w=wave.open(f'sounds/{name}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
def drift(points,dur,at,total,decay,attack=0.008,wob=0.004,seed=0):
    """A tone that slides through (time, Hz) points and wavers a little, like worn hardware."""
    n=int(total*SR); t=np.arange(n)/SR-at; u=np.clip(t,0,dur); ts,fs=zip(*points)
    slow=np.interp(u,np.linspace(0,dur,9),np.random.default_rng(seed).standard_normal(9))
    f=np.interp(u,ts,fs)*(1+wob*slow); ph=2*np.pi*np.cumsum(f*(t>=0))/SR
    x=np.sin(ph)+0.22*np.sin(2.01*ph)+0.10*np.sin(3.02*ph)
    return x*np.minimum(1,u/attack)*np.exp(-u/decay)*np.clip((dur-u)/0.04,0,1)*((t>=0)&(t<dur))
def grit(x,bits,hold,mix):
    x=x/np.abs(x).max(); held=np.repeat(x[::hold],hold)[:len(x)]; q=np.round(held*2**bits)/2**bits
    return (1-mix)*x+mix*q
T=1.0; thud=lambda at,g:g*0.6*tone(82,68,0.4,0.005,0.12,at,T)
# Done: an uneven burst of data that lands on a low hollow note
b=thud(0.20,1)+0.26*ticks([0,0.022,0.061,0.075,0.118,0.171],T,11,1500)+0.24*drift([(0,311),(0.5,308)],0.65,0.20,T,0.2,seed=3)+0.17*drift([(0,330),(0.5,327)],0.65,0.20,T,0.14,seed=4)
save('oni-done',room(grit(b,5,4,0.5),0.30,2),0.24)
# Needs you: two low pulses with a tense, slightly falling pair of tones.
T=1.15
beat=lambda at,g:g*(0.6*tone(82,68,0.4,0.005,0.12,at,T)+0.26*tone(440,436,0.45,0.010,0.13,at,T,0.0)+0.22*tone(466.2,460,0.45,0.010,0.12,at,T))
save('oni-blocked',room(beat(0.0,1)+beat(0.30,0.8)+0.09*ticks([0.0,0.03,0.30,0.33],T,5,2300),0.30,2),0.24)
