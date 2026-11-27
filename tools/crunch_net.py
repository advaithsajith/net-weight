"""Palette-crunch Net Weight's bakes: python tools/crunch_net.py"""
import os
from PIL import Image, ImageEnhance
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for name, size, cols in (('greta', 128, 32), ('kit', 64, 16)):
    im = Image.open(os.path.join(R, 'tools', 'bakes', 'm_%s_raw.png' % name)).convert('RGB').resize((size, size), Image.BOX)
    im = ImageEnhance.Contrast(im).enhance(1.1).quantize(colors=cols, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    im.save(os.path.join(R, 'assets', 'tex', 'm_%s.png' % name), optimize=True); print(name)
