from PIL import Image
import os,sys
def tint(i): return i.convert('RGB', (1.14,0,-.14,0, 0,.95,.05,0, 0,0,1,0))
B=os.path.dirname(os.path.abspath(__file__))+os.sep; O=B
for n,size in (('wide',(2400,1440)),('tall',(1200,1320))):
    f=B+n+'.png'; tint(Image.open(f).convert('RGB')).resize(size,Image.LANCZOS).save(O+f'hero-{n}.webp',quality=84,method=6); print(f)
a=Image.open(B+'led.png'); box=a.getbbox(); print(a.size,box); a=a.crop(box); a.resize((round(a.width*896/a.height),896),Image.LANCZOS).save(O+'hero-led.webp',quality=90,method=6); print(round(a.width*896/a.height))
