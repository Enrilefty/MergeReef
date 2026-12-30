"""Regenerate MergeReef's original pixel-art backgrounds. Requires Pillow.

    python art/paint.py

The site ships PNGs. Neither Python nor Pillow is needed to use or build it.
"""
from math import cos, pi, sin
from pathlib import Path
from random import Random

from PIL import Image, ImageColor, ImageDraw

HERE = Path(__file__).resolve().parent
WATER = {
    'lagoon': ['#71f8dd', '#12bfd0', '#0087b7', '#07579a', '#073a7b', '#102656', '#0b1741'],
    'twilight': ['#ffc78b', '#f48593', '#ae589b', '#71439a', '#3b398a', '#26245a', '#17123c'],
    'abyss': ['#76c7ff', '#3966cd', '#283891', '#151f65', '#111550', '#0c113b', '#070b28'],
}
STONE = {
    'lagoon': ['#081335', '#112358', '#1c3c74', '#265894', '#318aac', '#51c4bf'],
    'twilight': ['#170e33', '#302256', '#573770', '#854880', '#c96688', '#ffb87d'],
    'abyss': ['#080729', '#13113b', '#231e6b', '#393497', '#6356c0', '#86a2eb'],
}


def color(value):
    return ImageColor.getrgb(value) if isinstance(value, str) else value


def blend(a, b, t):
    t = min(1, max(0, t))
    return tuple(round(x * (1 - t) + y * t) for x, y in zip(color(a), color(b)))


class Reef:
    def __init__(self, theme, narrow):
        self.narrow = narrow
        self.w, self.h = (240, 228) if narrow else (480, 204)
        self.rng = Random(714)
        self.img = Image.new('RGB', (self.w, self.h))
        self.d = ImageDraw.Draw(self.img)
        self.theme = theme
        self.sea = list(map(color, WATER[theme]))
        self.rock = STONE[theme]

    def water(self):
        w, h, r = self.w, self.h, self.rng
        # Striated sunlight fans out from the water line. Quantize the light
        # bands to keep the scene legible when magnified by an integer scale.
        rays = [(r.uniform(-30, w+30), r.uniform(2, 27), r.uniform(.03, .18))
                for _ in range(w // 16)]
        for y in range(h):
            t = (y / h)**.72 * 5.99
            level = int(t)
            base = blend(self.sea[level], self.sea[level+1], t - level)
            for x in range(w):
                u = (x + .24 * y) / (1 + y / h * .42)
                light = sum(k * min(1, max(0, (width - abs(u-c)) * .32))
                            for c, width, k in rays)
                light = int(light * 24) / 24 * (1-y/h)**1.65
                shade = abs(x/w-.5) ** 2 * .65 * (1 - y/h)
                self.d.point((x, y), blend(blend(base, self.sea[-1], shade), self.sea[0], light))
        # A broken surface of flat, staggered diamonds.
        for _ in range(w * 2):
            x = r.randrange(-12, w)
            y = int(r.random() ** 2 * 18)
            length = r.randint(1, 16)
            ink = blend(self.sea[1], '#faffef', r.uniform(.08, .85) * (1-y/19))
            self.d.line((x, y, x+length, y), ink)
            if r.random() < .4:
                self.d.line((x+length, y+1, x+length+4, y+1), ink)
        for _ in range(w // 2):
            x, y = r.randrange(w), r.randrange(15, h-26)
            self.d.point((x, y), blend(self.img.getpixel((x, y)), self.sea[0], r.uniform(.06, .47)))

    def rocks(self, x, base, width, height, pal):
        """An angular boulder with a stepped face, ledge and reflected light."""
        d, r = self.d, self.rng
        x, base, width, height = map(int, (x, base, width, height))
        a, b, c, e, f, g = pal
        edge = base-height
        left = x-width//2
        right = x+width//2
        ltop = left + r.randint(1, max(1, width//3))
        rtop = right - r.randint(1, max(1, width//3))
        front = edge+int(height*.32)
        shoulder = edge+int(height*.53)
        cut = x + r.randint(-width//5, width//4)
        d.polygon([(left, base), (left-1, shoulder), (ltop, edge), (rtop, edge),
                   (right, front), (right+1, base)], a)
        d.polygon([(left, shoulder), (ltop, edge), (rtop, edge),
                   (right, front), (cut, shoulder+1), (left+1, base-2)], b)
        d.polygon([(cut, shoulder+1), (rtop, edge), (right, front),
                   (right-2, shoulder+1), (x+1, base)], c)
        d.polygon([(left, shoulder), (ltop, edge), (rtop, edge),
                   (right-1, front), (cut, front+1), (left+3, shoulder)], e)
        d.line([(ltop-1, edge+1), (ltop, edge), (rtop, edge), (rtop+2, edge+1)], f)
        d.line((ltop+1, edge, min(rtop, ltop+width//4), edge), g)
        if height > 10:
            for _ in range(max(2, width//4)):
                u, v = r.randint(left+2, right-2), r.randint(shoulder, base-1)
                d.line((u, v, u+r.randint(0, 2), v), r.choice([a, b, c]))

    def grass(self, x, y, height, pal, blades=6):
        d, r = self.d, self.rng
        for _ in range(blades):
            span, tilt = r.randint(height//2, height), r.uniform(-.47, .47)
            amp, phase = r.uniform(.02, .13), r.uniform(0, pi)
            k = r.randint(0, len(pal)-3)
            for i in range(span+1):
                t = i/span
                u = round(x + t*(tilt*span + amp*span*sin(8*t+phase)))
                half = int((1-t)**.6*span*.07)
                d.line((u-half, y-i, u+half+1, y-i), pal[k])
                d.line((u, y-i, u+half, y-i), pal[k+1])
                if i > span*.65:
                    d.point((u, y-i), pal[k+2])

    def kelp(self, x, y, height, pal, sign):
        r, d = self.rng, self.d
        path = [(x+sign*round(5*sin(i/9)+i*.18), y-i) for i in range(height)]
        d.line(path, pal[0], 3)
        d.line(path, pal[1])
        for j, (u, v) in enumerate(path[::6]):
            side = 1 if j % 2 else -1
            size = r.randint(6, 13)
            end = u+side*size
            mid = u+side*(size//2)
            d.polygon([(u, v), (mid, v-6), (end, v-size), (end-side, v-5),
                       (mid, v-1)], pal[1+j % 2])
            d.line([(u, v), (mid, v-4), (end, v-size)], pal[2+j % 2])
            d.line((end, v-size, end-side, v+3-size), pal[-1])

    def coral(self, x, y, size, pal):
        """Antler coral. Paint shadow, body and cap as separate passes."""
        d, r = self.d, self.rng
        paths = []

        def arm(u, v, length, direction, level):
            mx, my = round(u+length*direction), v-round(length*.55)
            ex, ey = mx + r.randint(-1, 1), v-length
            paths.append(([(u, v), (mx, my), (ex, ey)], level))
            if level:
                arm(ex, ey+1, max(3, int(length*r.uniform(.54, .83))), r.uniform(-.4, .4), level-1)
                arm(mx, my, max(3, int(length*.78)), r.choice([-1, 1])*r.uniform(.46, .98), level-1)

        for direction in [-.88, .02, .85]:
            arm(x, y, size+r.randint(-2, 3), direction, 2)
        for path, level in paths:
            d.line(path, pal[0], level+4, joint='curve')
        for path, level in paths:
            d.line(path, pal[1], level+2, joint='curve')
            d.line([(u-1, v) for u, v in path], pal[2], 1)
            u, v = path[-1]
            d.rectangle((u-1, v, u, v+1), pal[3])

    def tubes(self, x, y, height, pal):
        r, d = self.rng, self.d
        for i in range(5):
            u, v = x+(i-2)*4, y+r.randint(-2, 2)
            k = r.randint(height//2, height)
            path = [(u, v), (u+i-2, v-k)]
            d.line(path, pal[0], 8)
            d.line(path, pal[1], 6)
            d.line([(a-1, b) for a, b in path], pal[2], 2)
            u += i-2
            d.ellipse((u-4, v-k-2, u+3, v-k+1), pal[-1])
            d.ellipse((u-2, v-k-1, u+1, v-k), pal[0])

    def distance(self):
        r, w, h = self.rng, self.w, self.h
        for layer in range(3):
            tone = self.sea[3+layer]
            pal = [blend(tone, self.sea[6], a) for a in [.45, .4, .36, .3, .23, .19]]
            for x in range(-6, w+20, 10):
                falloff = abs(x/w-.5)*2
                y = int(h*(.75+layer*.062) - (57-layer*7)*falloff**2 + 6*cos(x/32+layer))
                if r.random() < .47:
                    self.grass(x, y, r.randint(8, 34), pal)
                self.rocks(x, h+23, r.randint(22, 52), h-y+18+r.randint(0, 11), pal)
        # Small shoals in the distance leave most of the water open.
        for x, y, sign in [(int(w*.19), int(h*.31), 1), (int(w*.74), int(h*.49), -1)]:
            for _ in range(9):
                u, v = x+r.randint(-24, 24), y+r.randint(-9, 9)
                ink = blend(self.img.getpixel((u, v)), self.sea[-1], .34)
                width = r.randint(2, 4)
                self.d.line((u, v, u+width*sign, v), ink)
                self.d.point((u+2*sign, v-1), ink)
                self.d.point((u-sign, v-1), ink)
                self.d.point((u-sign, v+1), ink)

    def floor(self):
        w, h, d, r = self.w, self.h, self.d, self.rng
        # A path of illuminated sand behind the foreground shelves.
        for i in range(37):
            yy = h - 37 + i
            spread = round(w*.22 + (w*.4*i/37))
            center = w//2 + int(9*sin(i*.2))
            ink = blend(self.sea[3], self.sea[6], i/37)
            d.line((center-spread, yy, center+spread, yy), ink)
            for _ in range(18):
                left = r.randint(center-spread, center+spread)
                d.line((left, yy, left+r.randint(1, 8), yy),
                       blend(ink, r.choice([self.sea[6], self.sea[1]]), r.uniform(.07, .31)))
        for _ in range(40):
            self.rocks(r.randrange(w), h-r.randint(1, 28), r.randint(5, 16), r.randint(3, 7), self.rock)

    def foreground(self):
        h, w, r = self.h, self.w, self.rng
        teal = ['#062b50','#07536d','#078792','#1bd3b5','#9ef1bf']
        emerald = ['#08294a','#14596d','#159475','#52c866','#ccf477']
        blue = ['#0d1949','#15316e','#125886','#198faf','#78dfe2']
        red = ['#731c5b','#d93c65','#ff795f','#ffcf91']
        pink = ['#57165f','#a73687','#ff67a5','#ffc89a']
        violet = ['#341551','#6b3eae','#aa6bfa','#f3b6ff']
        if self.theme == 'abyss':
            teal, emerald, red = blue, teal, ['#155179','#42a3bb','#77fcea','#fffac0']
        if self.theme == 'twilight':
            teal, emerald = blue, ['#38205e','#853170','#b35673','#ff9676','#ffe187']
        for sign in [1, -1]:
            def edge(offset):
                return offset if sign > 0 else w-1-offset
            span = round(w * (.33 if sign > 0 else .29))
            for offset in range(1, span, 13):
                base = h-24-int(36*(1-offset/span)**1.8)
                self.grass(edge(offset), base+1, r.randint(18, 43), blue, 8)
                self.rocks(edge(offset), h+9, r.randint(28, 49), h-base+10, self.rock)
            self.kelp(edge(6), h-43, 69 if sign > 0 else 63, teal, sign)
            self.kelp(edge(28), h-33, 51, emerald if sign > 0 else blue, sign)
            self.coral(edge(19), h-31, 15, red if sign > 0 else pink)
            self.tubes(edge(43), h-33, 17, violet)
            if not self.narrow:
                self.grass(edge(64), h-21, 50, teal, 10)
                self.coral(edge(97 if sign > 0 else 133), h-16, 9, pink if sign > 0 else red)
                self.grass(edge(115 if sign > 0 else 150), h-12, 25, emerald, 6)
                self.tubes(edge(130 if sign > 0 else 65), h-9, 13, pink if sign > 0 else red)
            for offset in range(0, span, 14):
                size = int(27*(1-offset/span)) + r.randint(5, 14)
                self.rocks(edge(offset), h+5, r.randint(21, 36), size, self.rock)
            self.grass(edge(6), h, 33, teal, 9)
            self.grass(edge(31), h+8, 25, emerald, 9)
            self.coral(edge(67 if not self.narrow else 45), h+2, 8, red if sign > 0 else violet)
        for x in range(0, w+10, 12):
            self.rocks(x, h+5, r.randint(15, 29), r.randint(6, 11), self.rock)
        self.chest(w-(72 if self.narrow else 107), h-20)
        self.star(round(w*.34), h-13)

    def star(self, x, y):
        points = []
        for i in range(10):
            a = i*pi/5 - 1.66
            radius = 8 if i % 2 == 0 else 3
            points.append((x+round(cos(a)*radius), y+round(sin(a)*radius*.75)))
        self.d.polygon(points, '#ff7961', '#b33954')
        self.d.line((x, y-4, x, y), '#ffb552')
        self.d.line((x-5, y-1, x+3, y-1), '#ffe39a')

    def chest(self, x, y):
        rows = [
            '...1111111111111111..',
            '..182222222222222281.',
            '.18373333333333337381',
            '.18372222222222227381',
            '.18272222222222227281',
            '.11111111111111111111',
            '...1156611111665111..',
            '..156757665668667661.',
            '.17777777777777777771',
            '.1828333388833338281.',
            '.1828222881882228281.',
            '.1828222881882228281.',
            '.1828111188811118281.',
            '.1828333333333338281.',
            '.1777777777777777771.',
            '..11111111111111111..',
        ]
        pal = ['#11112e','#823a40','#d2784c','#ff6454','#fffbad','#ffd45c','#e9903c','#ffc04a']
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch != '.':
                    self.d.point((x+i-10, y+j-15), pal[int(ch)-1])
        for dx, dy in [(-12,-9), (8,-21), (12,-1)]:
            self.d.line((x+dx, y+dy-2, x+dx, y+dy+2), '#fffbad')
            self.d.line((x+dx-1, y+dy, x+dx+1, y+dy), '#fff7a0')

    def save(self):
        self.water()
        self.distance()
        self.floor()
        self.foreground()
        name = self.theme + ('-small' if self.narrow else '') + '.png'
        self.img.save(HERE / name, optimize=True)


if __name__ == '__main__':
    for theme in WATER:
        for narrow in [False, True]:
            Reef(theme, narrow).save()
