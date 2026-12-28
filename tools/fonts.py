import json,os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
W,H,U=236,72,10
INDEX=json.load(open('frames.json')); F=open('frames.bin','rb').read(); OUT='fonts'; os.makedirs(OUT,exist_ok=True)
def rects(on,w,h):
    """Greedy rectangles: runs that repeat on the next row become one box."""
    live,done={},[]
    for y in range(h+1):
        runs=set()
        if y<h:
            x=0
            while x<w:
                if on(x,y):
                    s=x
                    while x<w and on(x,y): x+=1
                    runs.add((s,x))
                else: x+=1
        for r in list(live):
            if r not in runs: done.append((*r,live.pop(r),y))
        for r in runs: live.setdefault(r,y)
    return done
def glyph(boxes,h,v):
    p=TTGlyphPen(None)
    for a,b,t,u in boxes:
        l,r,top,bot=a*U,b*U,h*U-t*v,h*U-u*v
        p.moveTo((l,bot)); p.lineTo((l,top)); p.lineTo((r,top)); p.lineTo((r,bot)); p.closePath()
    return p.glyph()
def make(family,w,h,chars,path,v=U):
    # GPUI skips a font with no 'm', so an empty one is included.
    names=['.notdef','space','m']+[f'u{c:04X}' for c in chars]
    fb=FontBuilder(h*U,isTTF=True); fb.setupGlyphOrder(names)
    fb.setupCharacterMap({32:'space',109:'m',**{c:f'u{c:04X}' for c in chars}})
    e=TTGlyphPen(None).glyph(); fb.setupGlyf({'.notdef':e,'space':e,'m':e,**{f'u{c:04X}':glyph(b,h,v) for c,b in chars.items()}})
    g=fb.font['glyf']; fb.setupHorizontalMetrics({n:(w*U,getattr(g[n],'xMin',0) if g[n].numberOfContours else 0) for n in names})
    fb.setupHorizontalHeader(ascent=h*U,descent=0); fb.setupOS2(sTypoAscender=h*U,sTypoDescender=0,sTypoLineGap=0,usWinAscent=h*U,usWinDescent=0,usWeightClass=400,fsSelection=0x40)
    fb.setupNameTable({'familyName':family,'styleName':'Regular','uniqueFontIdentifier':family+' 1','fullName':family,'psName':family.replace(' ','')+'-Regular','version':'Version 1.000'}); fb.setupPost(); fb.save(path)
    print(family,len(chars),'glyphs',os.path.getsize(path)//1024,'KB')
# Rows are half dots. The first glyph of each reel; make.py names the same ones.
FIRST={'idle':0xE000,'working':0xE100,'body':0xE200,'eyeLines':0xE240,'eyes':0xE280,'done':0xE2C0}
chars={}; at=0
for name,n in INDEX:
    for i in range(n):
        p=F[at:at+W*H*2]; at+=W*H*2; chars[FIRST[name]+i]=rects(lambda x,y:p[y*W+x],W,H*2)
make('ONI Plate',W,H,chars,OUT+'/ONIPlate.ttf',U//2)
bars=lambda n:[(i*5,i*5+3,0,8) for i in range(n)]
make('ONI Mark',14,8,{ord('A'):bars(1),ord('B'):bars(2),ord('C'):bars(3)},OUT+'/ONIMark.ttf')
v=TTFont('fontsrc/Archivo.ttf'); s=instancer.instantiateVariableFont(v,{'wdth':125,'wght':800})
for r in list(s['name'].names):
    if r.nameID in(16,17,21,22,25): s['name'].removeNames(nameID=r.nameID)
for i,t in {1:'Archivo Expanded',2:'Regular',4:'Archivo Expanded ExtraBold',6:'ArchivoExpanded-ExtraBold'}.items(): s['name'].setName(t,i,3,1,0x409); s['name'].setName(t,i,1,0,0)
s['OS/2'].usWeightClass=800; s['OS/2'].fsSelection=0x40; s['head'].macStyle=0; s.save(OUT+'/ArchivoExpanded-ExtraBold.ttf'); print('Archivo',os.path.getsize(OUT+'/ArchivoExpanded-ExtraBold.ttf')//1024,'KB')
g=instancer.instantiateVariableFont(TTFont('fontsrc/GeistMono.ttf'),{'wght':700})
for r in list(g['name'].names):
    if r.nameID in(16,17,21,22,25): g['name'].removeNames(nameID=r.nameID)
for i,t in {1:'Geist Mono',2:'Bold',4:'Geist Mono Bold',6:'GeistMono-Bold'}.items(): g['name'].setName(t,i,3,1,0x409); g['name'].setName(t,i,1,0,0)
g['OS/2'].usWeightClass=700; g['OS/2'].fsSelection=0x20; g['head'].macStyle=1; g.save(OUT+'/GeistMono-Bold.ttf'); print('Geist Mono Bold',os.path.getsize(OUT+'/GeistMono-Bold.ttf')//1024,'KB')
