"""Render cad/stl/print_orientation_preview.png: every print file as it sits on the bed.
Usage (from the repo root):
  uv run --no-project --with pyvista --with matplotlib --with pillow python drives/mg90s/cad/fusion/preview_stl.py
Reads the oriented STLs in cad/stl and the labels from the parts table in cad/stl/README.md (which
orient_stl.py writes), so run it after orient_stl.py. Each part sits on a grey bed with a 10 mm grid,
drawn to its own scale; the grid gives the size."""
import os, re
import numpy as np
import pyvista as pv
from matplotlib import font_manager
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.abspath(__file__))
STL = os.path.abspath(os.path.join(BASE, '..', 'stl'))

GROUPS = [
    ('Rev B (perfboard)', '#4a7fb5', ['Servo_Mount_RevB', 'Control_Pod_RevB', 'Electronics_Cover_RevB', 'Panel_Fit_Coupon_RevB']),
    ('Rev A (loose-wired XIAO)', '#9a9a9a', ['Servo_Mount', 'Control_Pod', 'Panel_Fit_Coupon']),
    ('Both revisions', '#d9a441', [
        'Fit_Test_Coupon', 'Dowel_Gauge_075', 'Dowel_Gauge_0625', 'Dowel_Gauge_025',
        'Adapter_075', 'Adapter_0625', 'Adapter_025', 'Adapter_075_Sleeved',
        'Adapter_Clamp_0625', 'Clamp_0625_cap', 'Adapter_Clamp_025', 'Clamp_025_cap',
        'Bushing_075', 'Bushing_0625', 'Bushing_025',
        'Shim_075_for_19p0mm', 'Shim_075_for_18p5mm', 'Shim_075_for_18p0mm', 'Shim_075_for_17p5mm']),
]
COLS = 5
CELL = (900, 700)

def labels():
    rows = {}
    for line in open(os.path.join(STL, 'README.md'), encoding='utf-8'):
        m = re.match(r'\|\s*(\w+)\s*\|\s*([^|]+?)\s*\|\s*([\d.]+ × [\d.]+ × [\d.]+)\s*\|\s*(\d+)\s*\|', line)
        if m: rows[m[1]] = (m[2], m[3], m[4])
    return rows

def render(name, colour):
    mesh = pv.read(os.path.join(STL, name + '.stl'))
    x0, x1, y0, y1, z0, z1 = mesh.bounds
    half = max(x1 - x0, y1 - y0) / 2 + 4
    half = 10 * np.ceil(half / 10)
    p = pv.Plotter(off_screen=True, window_size=CELL)
    p.set_background('white')
    bed = pv.Box(bounds=(-half, half, -half, half, -1.5, -0.02))
    p.add_mesh(bed, color='#d4d7d9', ambient=0.3)
    ticks = np.arange(-half, half + 0.1, 10)
    for t in ticks:
        p.add_mesh(pv.Line((t, -half, 0), (t, half, 0)), color='#aab0b4', line_width=2)
        p.add_mesh(pv.Line((-half, t, 0), (half, t, 0)), color='#aab0b4', line_width=2)
    p.add_mesh(mesh, color=colour, smooth_shading=False, specular=0.2, ambient=0.15)
    p.add_mesh(mesh.extract_feature_edges(feature_angle=35, boundary_edges=False, non_manifold_edges=False),
               color='#333333', line_width=2)
    p.enable_parallel_projection()
    c = np.array([0, 0, (z1 - z0) / 3])
    p.camera.focal_point = c
    p.camera.position = c + np.array([-1.0, -1.3, 1.0]) * 400
    p.camera.up = (0, 0, 1)
    p.reset_camera()
    p.camera.parallel_scale *= 0.92
    img = p.screenshot(return_img=True)
    p.close()
    return img

def fit(img, w, h):
    """crop a render to its non-white content and scale it to fit w x h, centred"""
    a = np.asarray(img)
    ys, xs = np.where((a[:, :, :3] < 245).any(axis=2))
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    im = Image.fromarray(a)
    k = min(w / im.width, h / im.height)
    im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    out = Image.new('RGB', (w, h), 'white')
    out.paste(im, ((w - im.width) // 2, (h - im.height) // 2))
    return out

def main():
    lab = labels()
    font = lambda size, bold=False: ImageFont.truetype(font_manager.findfont(
        font_manager.FontProperties(family='DejaVu Sans', weight='bold' if bold else 'normal')), size)
    f_name, f_txt, f_head = font(19, True), font(16), font(26, True)
    W, H, T, G, M = 440, 330, 78, 56, 24       # cell picture, text block above it, group heading, margin
    blocks = []
    for title, colour, names in GROUPS:
        rows = [names[i:i + COLS] for i in range(0, len(names), COLS)]
        blocks.append((title, colour, rows))
    height = M + sum(G + len(r) * (T + H + 16) for _, _, r in blocks) + 40
    sheet = Image.new('RGB', (M * 2 + COLS * W, height), 'white')
    d = ImageDraw.Draw(sheet)
    y = M
    for title, colour, rows in blocks:
        d.text((M, y + 10), title, font=f_head, fill=colour)
        d.line((M, y + G - 10, M + COLS * W, y + G - 10), fill=colour, width=3)
        y += G
        for row in rows:
            for c, n in enumerate(row):
                x = M + c * W
                note, size, contact = lab.get(n, ('', '', ''))
                d.text((x + W / 2, y), n, font=f_name, fill='#222222', anchor='ma')
                d.text((x + W / 2, y + 26), note, font=f_txt, fill='#444444', anchor='ma')
                d.text((x + W / 2, y + 48), '%s mm · %s mm² on the bed' % (size, contact), font=f_txt, fill='#666666', anchor='ma')
                sheet.paste(fit(render(n, colour), W - 24, H), (x + 12, y + T))
                print(n)
            y += T + H + 16
    d.text((sheet.width / 2, height - 30), 'Each part on its own scale: the bed grid is 10 mm. Made by cad/fusion/preview_stl.py '
           'from the oriented files in cad/stl.', font=f_txt, fill='#555555', anchor='ma')
    out = os.path.join(STL, 'print_orientation_preview.png')
    sheet.quantize(256, dither=Image.Dither.NONE).save(out, optimize=True)   # a palette keeps the file small
    print('wrote', out, sheet.size)

if __name__ == '__main__':
    main()
