"""Draws the puruworld icons and share picture into assets/brand/.

Run from the repository root:  python3 _docs/brand-tools/make_brand.py assets/brand
Needs Pillow and the Outfit font files named Outfit-400.ttf, Outfit-600.ttf and
Outfit-800.ttf in _docs/brand-tools/fonts/ (or set OUTFIT_DIR).
"""
import sys
from PIL import Image, ImageDraw, ImageFont
import os
# Outfit font files (SIL Open Font License, free for commercial use) from https://fonts.google.com/specimen/Outfit
F=os.environ.get('OUTFIT_DIR', os.path.join(os.path.dirname(__file__), 'fonts')) + '/'
OUT=sys.argv[1]
C1=(0x8b,0x5c,0xf6); C2=(0x63,0x66,0xf1)
def grad(w,h):
    g=Image.new('RGB',(w,h)); px=g.load()
    for y in range(h):
        for x in range(w):
            t=(x/w+y/h)/2
            px[x,y]=tuple(int(C1[i]+(C2[i]-C1[i])*t) for i in range(3))
    return g
def icon(size, rounded=True):
    S=size*4
    img=Image.new('RGBA',(S,S),(0,0,0,0))
    mask=Image.new('L',(S,S),0); d=ImageDraw.Draw(mask)
    if rounded: d.rounded_rectangle([0,0,S-1,S-1],radius=int(S*0.22),fill=255)
    else: d.rectangle([0,0,S,S],fill=255)
    img.paste(grad(S,S),(0,0),mask)
    f=ImageFont.truetype(F+'Outfit-800.ttf',int(S*0.72))
    d2=ImageDraw.Draw(img)
    bb=d2.textbbox((0,0),'P',font=f)
    w=bb[2]-bb[0]; h=bb[3]-bb[1]
    d2.text(((S-w)/2-bb[0],(S-h)/2-bb[1]),'P',font=f,fill=(255,255,255,255))
    return img.resize((size,size),Image.LANCZOS)
for s in (512,192,32,16):
    icon(s).save(f'{OUT}/icon-{s}.png')
icon(180,rounded=False).convert('RGB').save(f'{OUT}/apple-touch-icon.png')
icon(48).save(f'{OUT}/favicon.ico',sizes=[(16,16),(32,32),(48,48)])
def gradient_text(text, font, pad=0):
    tmp=ImageDraw.Draw(Image.new('L',(1,1)))
    bb=tmp.textbbox((0,0),text,font=font)
    w=bb[2]-bb[0]+pad*2; h=bb[3]-bb[1]+pad*2
    m=Image.new('L',(w,h),0); ImageDraw.Draw(m).text((pad-bb[0],pad-bb[1]),text,font=font,fill=255)
    out=Image.new('RGBA',(w,h),(0,0,0,0)); out.paste(grad(w,h),(0,0),m); return out
wm=gradient_text('puruworld', ImageFont.truetype(F+'Outfit-800.ttf',200), pad=20)
wm.save(f'{OUT}/wordmark.png')
# share image
W,H=1200,630
og=Image.new('RGB',(W,H),(11,15,25)); d=ImageDraw.Draw(og)
ic=icon(140); og.paste(ic,(120,170),ic)
w2=gradient_text('puruworld', ImageFont.truetype(F+'Outfit-800.ttf',150))
og.paste(w2,(300,170+(140-w2.size[1])//2-10),w2)
f2=ImageFont.truetype(F+'Outfit-600.ttf',52)
d.text((120,370),'Free browser games and handy web tools',font=f2,fill=(241,245,249))
f3=ImageFont.truetype(F+'Outfit-400.ttf',38)
d.text((120,450),'Play free, no download. Made by puruworld.com',font=f3,fill=(167,139,250))
og.save(f'{OUT}/share.png',optimize=True)
print('done')
