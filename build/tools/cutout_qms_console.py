# Cuts the calling application's monitor out of qms-pro-cut.webp (made by cutout_qms.py from catalogue p18) as
# qms-console-cut.webp, for the Calling Applications card on the Queue Management System page.
# The thin light line left at the screen's lower-right corner by the earlier clean-up is painted in the bezel colour.
# Usage: py build/tools/cutout_qms_console.py   (after cutout_qms.py)
import os, json
from PIL import Image, ImageDraw
OUT = os.path.join(os.path.dirname(__file__), '..', 'catalog')
im = Image.open(os.path.join(OUT, 'qms-pro-cut.webp')).convert('RGBA').crop((336, 50, 1032, 684))
ImageDraw.Draw(im).rectangle((676, 555, 686, 590), fill=(12, 12, 14, 255))
im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
im.save(os.path.join(OUT, 'qms-console-cut.webp'), 'WEBP', quality=88, alpha_quality=100, method=6)
p = os.path.join(OUT, 'catalog.json'); m = json.load(open(p))
m['qms-console-cut'] = {'w': im.width, 'h': im.height, 'ground': 'clear', 'source': 'Sygnet QMS.pdf p18 (enlarged 2x)'}
json.dump(m, open(p, 'w'), indent=1)
print(im.size)
