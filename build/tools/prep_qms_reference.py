# Prepares the demo reference pictures for the Basic and Enterprise panels of the Queue Management System page.
# Source: content/qms/reference/NN.png, the pictures sent with the brief of 2026-12-16 (NN = their order in that message).
# They show OTHER makers' equipment and software, not Sygnet's. The page tags each one "Reference image", and
# QMS_REFERENCE_IMAGES in build/data.mjs turns them all off. Brand marks are left as they are: never paint one out.
# Only crops and white grounds made clear; no colour change, no stretch, no enlargement.
# Left out: 07 (dot-matrix LED and a touch kiosk, neither in the Basic nor the Enterprise document), 13 (another maker's
# advert of the display in 12), 15 (a process poster), 23 (a church dashboard), 24 (a person installing a kiosk).
# Usage: python build/tools/prep_qms_reference.py   -> build/qms/img/<tier>/<part>/<name>.webp and build/qms/images.json
import os, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SRC, OUT = os.path.join(ROOT, 'content', 'qms', 'reference'), os.path.join(ROOT, 'build', 'qms', 'img')
# (file, crop box or None for the whole picture less its rounded corners, how, output)
#   clear: the white ground that touches the border becomes transparent; photo: crop only; round: rounded mask, radius
JOBS = [
    (9, None, 'clear', 'basic/token-dispenser/pedestal-ten-buttons'),
    (8, None, 'clear', 'basic/token-dispenser/floor-stand-ten-buttons'),
    (5, None, 'photo', 'basic/token-dispenser/wall-unit-push-buttons'),
    (2, (392, 348, 616, 691), 'clear', 'basic/token-dispenser/thermal-token-printer'),
    (6, None, 'clear', 'basic/calling-pad/desk-keypad'),
    (2, (36, 244, 350, 660), 'clear', 'basic/calling-pad/wireless-keypad'),
    (10, None, 'clear', 'basic/waiting-display/four-row-board-with-keypads'),
    (10, (236, 24, 590, 470), 'clear', 'basic/waiting-display/four-row-board'),
    (4, (236, 70, 796, 672), 'photo', 'basic/waiting-display/three-row-board'),
    (11, None, 'clear', 'basic/waiting-display/two-row-board'),
    (14, None, 'clear', 'basic/waiting-display/one-row-counter-and-token'),
    (2, (100, 0, 600, 336), 'clear', 'basic/counter-display/now-serving-three-digits'),
    (12, None, 'clear', 'basic/counter-display/four-digit-arch'),
    (17, (45, 71, 451, 636), 'round:34', 'enterprise/token-kiosk/tablet-service-list'),
    (25, (70, 8, 261, 685), 'clear', 'enterprise/token-kiosk/tablet-floor-stand'),
    (18, (60, 8, 1062, 662), 'photo', 'enterprise/calling-app/browser-calling-screen'),
    (16, None, 'photo', 'enterprise/waiting-display/patient-queue-screen'),
    (16, (192, 128, 659, 421), 'photo', 'enterprise/waiting-display/patient-queue-tv'),
    (1, None, 'photo', 'enterprise/waiting-display/screens-with-advertisement'),
    (20, None, 'clear', 'enterprise/counter-display/desk-and-ticket-tablet'),
    (22, (8, 6, 1060, 694), 'round:30', 'enterprise/dashboard/queue-dashboard'),
    (21, None, 'photo', 'enterprise/dashboard/branch-summary'),
    (26, None, 'photo', 'enterprise/dashboard/queue-manager-trends'),
    (3, None, 'photo', 'industries/bank-lounge'),
    (19, None, 'photo', 'industries/service-centre'),
]


def clear(im):
    a = np.asarray(im.convert('RGB')).astype(int)
    h, w = a.shape[:2]
    for y, x in ((0, 0), (0, w), (h, 0), (h, w)):               # dark rounded corners of the screenshot
        ys, xs = slice(0, 16) if y == 0 else slice(h - 16, h), slice(0, 16) if x == 0 else slice(w - 16, w)
        if a[min(y, h - 1), min(x, w - 1)].max() < 90: a[ys, xs] = 255
    white = a.min(2) > 236
    lab, _ = ndimage.label(white)
    edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    fg = ndimage.binary_opening(~np.isin(lab, list(edge)), iterations=1)
    lab, n = ndimage.label(fg)
    sizes = ndimage.sum(fg, lab, range(1, n + 1))
    fg = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > .004 * fg.size])
    alpha = ndimage.gaussian_filter(fg.astype(float), .7) * 255
    out = Image.fromarray(np.dstack([a, alpha]).astype('uint8'), 'RGBA')
    return out.crop(out.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())


sizes = {}
for n, box, how, name in JOBS:
    im = Image.open(os.path.join(SRC, f'{n:02d}.png')).convert('RGB')
    if name.endswith('wireless-keypad'): ImageDraw.Draw(im).rectangle((120, 0, im.width, 338), fill='white')   # the display above it in the same picture
    if box: im = im.crop(box)
    elif how == 'photo': im = im.crop((10, 10, im.width - 10, im.height - 10))
    if how == 'clear': im = clear(im)
    elif how.startswith('round'):
        mask = Image.new('L', (im.width * 4, im.height * 4))
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, mask.width - 1, mask.height - 1), int(how[6:]) * 4, fill=255)
        im.putalpha(mask.resize(im.size, Image.LANCZOS))
    f = os.path.join(OUT, name + '.webp')
    os.makedirs(os.path.dirname(f), exist_ok=True)
    im.save(f, quality=86, method=6)
    sizes[name] = {'w': im.width, 'h': im.height, 'source': f'content/qms/reference/{n:02d}.png'}
json.dump(sizes, open(os.path.join(ROOT, 'build', 'qms', 'images.json'), 'w'), indent=1)
print(len(sizes), 'pictures')
