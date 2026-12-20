#!/usr/bin/env python3
"""Generate the Jianghu pixel book assets from the locked spec."""

from __future__ import annotations

import os
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

P = {
    "ink": (26, 20, 16, 255),
    "ink2": (74, 64, 54, 255),
    "paper": (243, 234, 216, 255),
    "paper2": (236, 227, 206, 255),
    "paper3": (226, 214, 188, 255),
    "cinnabar": (155, 45, 32, 255),
    "gold": (138, 106, 50, 255),
    "teal": (58, 90, 98, 255),
    "ok": (44, 90, 60, 255),
    "sky": (168, 184, 176, 255),
    "sky2": (196, 206, 190, 255),
    "hill": (90, 110, 88, 255),
    "grass": (74, 106, 62, 255),
    "grass2": (58, 86, 50, 255),
    "dirt": (138, 106, 66, 255),
    "dirt2": (110, 82, 50, 255),
    "wood": (107, 74, 46, 255),
    "wood2": (78, 52, 32, 255),
    "stone": (138, 132, 120, 255),
    "stone2": (98, 94, 86, 255),
    "water": (74, 106, 120, 255),
    "water2": (52, 82, 98, 255),
    "snow": (232, 228, 220, 255),
    "night": (42, 48, 64, 255),
    "fire": (196, 90, 40, 255),
    "fire2": (232, 168, 72, 255),
    "skin": (214, 176, 140, 255),
    "skin2": (176, 132, 100, 255),
    "hair": (42, 32, 28, 255),
    "white": (248, 244, 236, 255),
    "clear": (0, 0, 0, 0),
}


class Pix:
    def __init__(self, w, h, fill="paper"):
        self.w = w
        self.h = h
        c = P[fill] if isinstance(fill, str) else fill
        self.px = [[c for _ in range(w)] for _ in range(h)]

    def p(self, x, y, c):
        if c is None:
            return
        if isinstance(c, str):
            c = P[c]
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[y][x] = c

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.px[y][x]
        return P["clear"]

    def rect(self, x, y, w, h, c):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.p(xx, yy, c)

    def hline(self, x, y, w, c):
        self.rect(x, y, w, 1, c)

    def vline(self, x, y, h, c):
        self.rect(x, y, 1, h, c)

    def box(self, x, y, w, h, c):
        self.hline(x, y, w, c)
        self.hline(x, y + h - 1, w, c)
        self.vline(x, y, h, c)
        self.vline(x + w - 1, y, h, c)

    def fill_poly_row(self, y, x0, x1, c):
        if x0 > x1:
            x0, x1 = x1, x0
        self.hline(x0, y, x1 - x0 + 1, c)

    def disc(self, cx, cy, r, c):
        for y in range(cy - r, cy + r + 1):
            for x in range(cx - r, cx + r + 1):
                if (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r:
                    self.p(x, y, c)

    def blit(self, other, ox, oy):
        for y in range(other.h):
            for x in range(other.w):
                c = other.px[y][x]
                if c[3]:
                    self.p(ox + x, oy + y, c)

    def image(self, scale):
        im = Image.new("RGBA", (self.w, self.h))
        im.putdata([self.px[y][x] for y in range(self.h) for x in range(self.w)])
        if scale != 1:
            im = im.resize((self.w * scale, self.h * scale), Image.NEAREST)
        return im

    def save(self, rel, scale):
        path = os.path.join(ROOT, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        im = self.image(scale)
        if path.endswith(".jpg"):
            im.convert("RGB").save(path, quality=95)
        else:
            im.save(path)
        return path


def frame_page(kind):
    g = Pix(195, 422, "paper")
    g.rect(0, 0, 195, 422, "paper2")
    g.rect(6, 6, 183, 410, "paper")
    g.box(6, 6, 183, 410, "ink")
    g.box(8, 8, 179, 406, "gold")
    # spine
    g.rect(6, 6, 8, 410, "wood2")
    g.vline(14, 8, 406, "gold")
    # corners
    for x, y in ((10, 10), (176, 10), (10, 403), (176, 403)):
        g.rect(x, y, 8, 2, "cinnabar")
        g.rect(x, y, 2, 8, "cinnabar")
    if kind == "cover":
        g.rect(28, 70, 140, 180, "wood")
        g.box(28, 70, 140, 180, "ink")
        g.rect(36, 78, 124, 164, "cinnabar")
        g.box(36, 78, 124, 164, "gold")
        g.rect(86, 130, 24, 24, "gold")
        g.box(86, 130, 24, 24, "ink")
        g.rect(40, 280, 116, 8, "wood2")
    elif kind == "open":
        g.rect(22, 28, 156, 360, "paper")
        g.hline(22, 48, 156, "paper3")
        g.hline(22, 360, 156, "paper3")
    elif kind == "place":
        g.rect(22, 28, 156, 78, "sky")
        g.box(22, 28, 156, 78, "ink")
        g.rect(22, 118, 156, 200, "paper")
        for i in range(6):
            g.hline(30, 132 + i * 16, 140, "paper3")
    elif kind == "roster":
        for i in range(4):
            y = 36 + i * 86
            g.rect(24, y, 36, 48, "paper3")
            g.box(24, y, 36, 48, "ink2")
            g.hline(68, y + 12, 100, "paper3")
            g.hline(68, y + 28, 80, "paper3")
    elif kind == "items":
        for r in range(5):
            for c in range(4):
                x = 26 + c * 40
                y = 40 + r * 52
                g.rect(x, y, 32, 32, "paper2")
                g.box(x, y, 32, 32, "ink2")
    elif kind == "blank":
        g.rect(24, 36, 148, 340, "paper")
    return g


def chrome():
    spine = Pix(8, 64, "wood2")
    spine.vline(0, 0, 64, "ink")
    spine.vline(7, 0, 64, "gold")
    spine.save("img/book/spine.png", 2)

    corner = Pix(12, 12, "clear")
    corner.rect(0, 0, 8, 2, "cinnabar")
    corner.rect(0, 0, 2, 8, "cinnabar")
    corner.save("img/book/corner.png", 2)

    divider = Pix(48, 4, "clear")
    divider.hline(0, 1, 48, "gold")
    divider.hline(0, 2, 48, "ink2")
    divider.save("img/book/divider.png", 2)

    hp = Pix(48, 6, "paper3")
    hp.box(0, 0, 48, 6, "ink")
    hp.rect(1, 1, 30, 4, "cinnabar")
    hp.save("img/book/bar-hp.png", 2)

    mp = Pix(48, 6, "paper3")
    mp.box(0, 0, 48, 6, "ink")
    mp.rect(1, 1, 22, 4, "teal")
    mp.save("img/book/bar-mp.png", 2)

    tab = Pix(40, 16, "paper2")
    tab.box(0, 0, 40, 16, "ink2")
    tab.save("img/book/tab.png", 2)

    tab_on = Pix(40, 16, "paper")
    tab_on.box(0, 0, 40, 16, "cinnabar")
    tab_on.hline(8, 2, 24, "cinnabar")
    tab_on.save("img/book/tab-on.png", 2)


def templates():
    for kind in ("cover", "open", "place", "roster", "items", "blank"):
        frame_page(kind).save("img/book/%s.png" % kind, 2)
    chrome()


def sky_ground(g, sky="sky", ground="dirt", horizon=46):
    g.rect(0, 0, g.w, horizon, sky)
    g.rect(0, horizon, g.w, g.h - horizon, ground)
    g.hline(0, horizon, g.w, "ink2")


def hills(g, y, color="hill"):
    for x in range(g.w):
        h = 6 + ((x * 7) % 9)
        g.vline(x, y - h, h, color)


def house(g, x, y, w, h, wall="paper2", roof="cinnabar"):
    g.rect(x, y, w, h, wall)
    g.box(x, y, w, h, "ink")
    for i in range(w // 2 + 2):
        g.hline(x - 1 + i, y - i, w + 2 - i * 2, roof)
    g.rect(x + w // 2 - 2, y + h - 8, 4, 8, "wood2")
    g.rect(x + 3, y + 4, 4, 4, "teal")


def tree(g, x, y, dark=False):
    trunk = "wood2" if dark else "wood"
    leaf = "grass2" if dark else "grass"
    g.rect(x, y, 2, 10, trunk)
    g.disc(x + 1, y - 2, 5, leaf)
    g.p(x - 2, y - 4, "ok")


def water_band(g, y, h=10):
    g.rect(0, y, g.w, h, "water")
    for x in range(0, g.w, 6):
        g.hline(x, y + 3, 3, "sky2")


def place_scene(key):
    g = Pix(180, 84, "sky")
    if key == "town":
        sky_ground(g, "sky2", "stone", 40)
        hills(g, 40, "hill")
        g.rect(0, 58, 180, 26, "dirt")
        house(g, 12, 42, 36, 28, "paper", "ok")
        house(g, 70, 38, 40, 32, "paper2", "cinnabar")
        house(g, 128, 44, 38, 26, "paper", "wood")
        g.rect(78, 48, 8, 6, "fire2")
        g.disc(148, 36, 3, "cinnabar")
    elif key == "clinic":
        g.rect(0, 0, 180, 84, "paper2")
        g.rect(0, 62, 180, 22, "wood")
        g.rect(10, 12, 50, 46, "wood2")
        for r in range(3):
            for c in range(3):
                g.rect(14 + c * 14, 16 + r * 12, 10, 8, "paper")
                g.p(18 + c * 14, 19 + r * 12, "ok")
        g.rect(80, 28, 70, 34, "wood")
        g.rect(88, 20, 18, 12, "ok")
        g.disc(130, 24, 6, "cinnabar")
    elif key == "smith":
        g.rect(0, 0, 180, 84, "stone2")
        g.rect(0, 60, 180, 24, "dirt2")
        g.rect(20, 36, 40, 24, "stone")
        g.rect(28, 28, 24, 10, "ink")
        g.rect(90, 40, 50, 16, "wood2")
        g.rect(108, 22, 8, 20, "stone")
        g.disc(70, 48, 8, "fire")
        g.disc(70, 46, 4, "fire2")
    elif key == "inn":
        g.rect(0, 0, 180, 84, "wood")
        g.rect(0, 58, 180, 26, "wood2")
        g.rect(16, 18, 60, 8, "paper3")
        g.rect(100, 18, 60, 8, "paper3")
        g.rect(24, 40, 28, 18, "wood2")
        g.rect(110, 40, 28, 18, "wood2")
        g.disc(150, 16, 5, "fire2")
        g.rect(148, 20, 4, 10, "cinnabar")
    elif key == "path":
        sky_ground(g, "sky", "grass", 42)
        hills(g, 42)
        g.rect(78, 42, 24, 42, "dirt")
        tree(g, 30, 48)
        tree(g, 140, 50)
        g.rect(86, 28, 8, 16, "stone")
    elif key == "road":
        sky_ground(g, "sky2", "grass", 44)
        g.rect(0, 50, 180, 18, "dirt")
        g.hline(0, 58, 180, "dirt2")
        tree(g, 20, 46)
        tree(g, 150, 48)
        house(g, 70, 34, 28, 18, "paper2", "wood")
    elif key == "slope":
        sky_ground(g, "sky", "grass", 36)
        for i in range(8):
            g.rect(0, 36 + i * 6, 180, 3, "grass2" if i % 2 else "grass")
        g.rect(70, 36, 18, 48, "dirt")
        tree(g, 24, 50, True)
        tree(g, 140, 46)
        g.rect(120, 30, 10, 18, "stone")
    elif key == "gate":
        sky_ground(g, "sky2", "stone", 38)
        hills(g, 38, "hill")
        g.rect(50, 28, 80, 40, "paper2")
        g.box(50, 28, 80, 40, "ink")
        g.rect(78, 42, 24, 26, "wood2")
        g.rect(40, 22, 100, 8, "cinnabar")
        g.rect(46, 16, 88, 6, "gold")
        tree(g, 16, 52, True)
        tree(g, 156, 52, True)
    elif key == "court":
        sky_ground(g, "sky2", "dirt", 40)
        g.rect(20, 30, 140, 40, "paper2")
        g.box(20, 30, 140, 40, "ink")
        g.rect(78, 46, 24, 24, "wood")
        g.disc(40, 50, 6, "cinnabar")
        g.disc(140, 50, 6, "gold")
    elif key == "backhill":
        sky_ground(g, "sky", "grass2", 34)
        hills(g, 40, "ok")
        tree(g, 20, 48, True)
        tree(g, 50, 54, True)
        tree(g, 120, 50, True)
        tree(g, 150, 56)
        g.rect(80, 60, 20, 24, "dirt2")
    elif key == "forest":
        g.rect(0, 0, 180, 84, "grass2")
        g.rect(0, 0, 180, 28, "hill")
        for x in (8, 28, 52, 78, 104, 130, 154):
            tree(g, x, 40 + (x % 7), True)
        g.rect(84, 50, 14, 34, "dirt2")
    elif key == "woods":
        g.rect(0, 0, 180, 84, "ok")
        g.rect(0, 0, 180, 24, "grass2")
        for x in (12, 40, 70, 100, 128, 156):
            tree(g, x, 36 + (x % 5), True)
        g.rect(0, 70, 180, 14, "night")
    elif key == "valley":
        sky_ground(g, "sky2", "grass", 36)
        hills(g, 36, "hill")
        water_band(g, 52, 16)
        g.rect(0, 68, 180, 16, "grass")
        tree(g, 16, 48)
        g.rect(120, 44, 28, 8, "wood")
    elif key == "temple":
        sky_ground(g, "sky", "grass2", 40)
        tree(g, 14, 50, True)
        tree(g, 156, 52, True)
        g.rect(58, 36, 64, 32, "stone")
        g.box(58, 36, 64, 32, "ink")
        g.rect(50, 28, 80, 8, "stone2")
        g.rect(84, 48, 12, 20, "night")
        g.rect(64, 32, 10, 4, "cinnabar")
    elif key == "ferry":
        sky_ground(g, "sky2", "dirt", 34)
        water_band(g, 40, 30)
        g.rect(0, 70, 180, 14, "dirt")
        g.rect(70, 48, 40, 10, "wood")
        g.rect(86, 36, 3, 14, "wood2")
        g.rect(20, 62, 8, 16, "wood")
    elif key == "waste":
        sky_ground(g, "sky", "dirt", 40)
        g.rect(0, 40, 180, 44, "dirt")
        for x in range(10, 170, 18):
            g.vline(x, 48, 8, "dirt2")
        g.disc(150, 22, 8, "fire2")
        g.rect(40, 56, 16, 6, "stone")
    elif key == "fort":
        sky_ground(g, "sky", "dirt", 38)
        g.rect(30, 30, 120, 36, "stone2")
        g.box(30, 30, 120, 36, "ink")
        for x in range(30, 150, 12):
            g.rect(x, 24, 8, 8, "stone")
        g.rect(82, 46, 16, 20, "night")
        g.rect(20, 66, 140, 8, "dirt2")
    elif key == "forbid":
        sky_ground(g, "night", "stone2", 36)
        g.rect(70, 28, 40, 40, "stone")
        g.box(70, 28, 40, 40, "ink")
        g.rect(86, 40, 8, 16, "cinnabar")
        g.disc(30, 50, 4, "fire")
        g.disc(150, 54, 4, "fire")
    elif key == "ravine":
        g.rect(0, 0, 180, 84, "stone2")
        g.rect(0, 0, 50, 84, "stone")
        g.rect(130, 0, 50, 84, "stone")
        g.rect(50, 50, 80, 34, "night")
        g.rect(70, 60, 16, 8, "stone2")
        g.hline(50, 50, 80, "ink")
    elif key == "sanctum":
        g.rect(0, 0, 180, 84, "night")
        g.rect(40, 16, 100, 60, "stone2")
        g.box(40, 16, 100, 60, "ink")
        g.rect(78, 40, 24, 36, "ink")
        g.hline(56, 28, 28, "gold")
        g.hline(96, 32, 24, "gold")
        # keeper stays a dark shape, not a portrait of who is guarded
        g.rect(148, 48, 8, 22, "ink")
        g.disc(152, 44, 4, "ink")
    elif key == "qingwei":
        sky_ground(g, "sky2", "grass", 40)
        hills(g, 40)
        g.rect(60, 30, 60, 36, "paper")
        g.box(60, 30, 60, 36, "ink")
        g.rect(54, 24, 72, 8, "teal")
        g.rect(84, 46, 12, 20, "wood2")
        tree(g, 20, 52)
    elif key == "jianyue":
        sky_ground(g, "sky", "stone", 34)
        g.rect(0, 50, 180, 34, "stone2")
        g.rect(70, 18, 16, 50, "stone")
        g.rect(66, 14, 24, 6, "gold")
        house(g, 100, 36, 40, 28, "paper2", "ink2")
    elif key == "jinding":
        sky_ground(g, "sky2", "stone", 42)
        g.rect(50, 28, 80, 38, "paper")
        g.box(50, 28, 80, 38, "ink")
        g.rect(44, 20, 92, 8, "gold")
        g.rect(84, 46, 12, 20, "wood")
        g.disc(90, 16, 4, "cinnabar")
    elif key == "biyu":
        sky_ground(g, "sky2", "water", 30)
        water_band(g, 40, 28)
        g.rect(0, 68, 180, 16, "wood")
        g.rect(40, 48, 50, 12, "wood2")
        house(g, 110, 36, 36, 28, "paper", "teal")
    elif key == "duzhao":
        sky_ground(g, "hill", "ok", 36)
        g.rect(0, 50, 180, 20, "water2")
        house(g, 60, 32, 50, 28, "wood", "ok")
        g.disc(40, 58, 5, "grass2")
        g.disc(140, 60, 6, "grass2")
    elif key == "liehuo":
        sky_ground(g, "night", "dirt2", 38)
        house(g, 58, 30, 64, 34, "wood2", "cinnabar")
        g.disc(40, 50, 7, "fire")
        g.disc(140, 48, 7, "fire")
        g.disc(40, 48, 3, "fire2")
        g.disc(140, 46, 3, "fire2")
    elif key == "youling":
        g.rect(0, 0, 180, 84, "night")
        g.rect(0, 60, 180, 24, "water2")
        g.rect(60, 28, 60, 36, "stone2")
        g.box(60, 28, 60, 36, "ink")
        g.rect(84, 44, 12, 20, "ink")
        g.disc(30, 20, 2, "snow")
        g.disc(150, 16, 2, "snow")
    elif key == "yunhe":
        sky_ground(g, "sky2", "grass", 40)
        g.rect(0, 28, 180, 20, "snow")
        water_band(g, 56, 12)
        tree(g, 24, 50)
        g.disc(130, 34, 3, "white")
        g.p(134, 32, "white")
        g.rect(128, 36, 2, 6, "gold")
    else:
        sky_ground(g)
    # book edge so the place card reads as a page
    g.box(0, 0, 180, 84, "ink")
    g.box(1, 1, 178, 82, "gold")
    return g


PLACE_FILES = [
    "gate", "path", "backhill", "town", "road", "forest", "slope", "woods",
    "valley", "temple", "ferry", "waste", "fort", "ravine", "forbid", "sanctum",
    "court", "jinding", "qingwei", "jianyue", "biyu", "duzhao", "liehuo",
    "yunhe", "youling", "clinic", "smith", "inn",
]


def badge(kind):
    g = Pix(16, 16, "clear")
    g.disc(8, 8, 7, "paper")
    g.disc(8, 8, 7, "paper")
    for a in range(16):
        g.p(a, 0, "clear")
    g.box(1, 1, 14, 14, "ink")
    g.rect(3, 3, 10, 10, "paper2")
    if kind in ("town", "court", "clinic", "inn"):
        g.rect(5, 7, 6, 5, "cinnabar")
        g.rect(4, 5, 8, 2, "wood")
    elif kind in ("gate", "qingwei", "jinding", "jianyue"):
        g.rect(4, 6, 8, 6, "paper")
        g.rect(3, 4, 10, 2, "cinnabar")
    elif kind in ("forest", "woods", "backhill", "slope", "path"):
        g.rect(7, 8, 2, 4, "wood")
        g.disc(8, 6, 3, "grass")
    elif kind in ("valley", "ferry", "biyu", "yunhe"):
        g.rect(3, 8, 10, 3, "water")
        g.rect(6, 5, 4, 3, "wood")
    elif kind in ("waste", "fort", "forbid", "ravine", "sanctum"):
        g.rect(4, 6, 8, 6, "stone2")
        g.rect(7, 8, 2, 4, "night")
    elif kind in ("duzhao",):
        g.rect(4, 8, 8, 4, "water2")
        g.disc(8, 6, 2, "ok")
    elif kind in ("liehuo",):
        g.disc(8, 8, 3, "fire")
        g.p(8, 6, "fire2")
    elif kind in ("youling",):
        g.rect(5, 5, 6, 7, "night")
        g.p(8, 7, "snow")
    elif kind in ("road", "southroad", "chanroad"):
        g.rect(6, 3, 4, 10, "dirt")
    else:
        g.rect(5, 5, 6, 6, "gold")
    return g


# 27 places. Shared pictures still get their own badge.
BADGES = [
    "path", "chanroad", "chanwu", "backhill", "town", "court", "southroad",
    "jinding", "road", "forest", "slope", "woods", "valley", "temple", "ferry",
    "waste", "fort", "forbid", "ravine", "sanctum", "qingwei", "jianyue",
    "biyu", "duzhao", "liehuo", "youling", "yunhe",
]

# North is up. Town sits near the middle. Hidden gates are drawn, then the
# page hides them until the matching flag is set.
MAP_SPOTS = {
    "sanctum": (88, 10),
    "forbid": (58, 18),
    "fort": (118, 18),
    "liehuo": (36, 26),
    "waste": (140, 28),
    "ravine": (100, 32),
    "temple": (48, 40),
    "ferry": (128, 40),
    "woods": (40, 50),
    "valley": (108, 50),
    "biyu": (148, 52),
    "youling": (22, 58),
    "yunhe": (128, 60),
    "forest": (52, 64),
    "slope": (96, 62),
    "jianyue": (132, 68),
    "qingwei": (150, 78),
    "road": (108, 76),
    "chanwu": (70, 70),
    "chanroad": (70, 80),
    "path": (78, 90),
    "town": (88, 102),
    "court": (62, 104),
    "backhill": (40, 96),
    "southroad": (90, 116),
    "jinding": (90, 130),
    "duzhao": (156, 36),
}


def world_map():
    g = Pix(180, 148, "paper2")
    g.rect(4, 4, 172, 140, "grass")
    # north waste
    g.rect(4, 4, 172, 36, "dirt")
    g.rect(4, 36, 172, 16, "grass2")
    # water
    g.rect(100, 44, 60, 22, "water")
    g.rect(4, 54, 36, 18, "ok")
    # south hills
    g.rect(4, 112, 172, 32, "stone")
    g.box(0, 0, 180, 148, "ink")
    g.box(2, 2, 176, 144, "gold")
    # Marks and names are overlaid by the page, so hidden gates stay off the picture.
    return g


def person(robe, hair="hair", extra=None, skin="skin"):
    g = Pix(32, 48, "clear")
    # outline-friendly body
    g.rect(12, 34, 3, 10, "ink")
    g.rect(17, 34, 3, 10, "ink")
    g.rect(12, 35, 3, 8, "ink2")
    g.rect(17, 35, 3, 8, "ink2")
    g.rect(11, 44, 5, 2, "wood2")
    g.rect(16, 44, 5, 2, "wood2")
    # robe and sleeves
    g.rect(8, 19, 16, 17, "ink")
    g.rect(9, 20, 14, 15, robe)
    g.rect(5, 21, 4, 11, "ink")
    g.rect(23, 21, 4, 11, "ink")
    g.rect(6, 22, 3, 9, robe)
    g.rect(23, 22, 3, 9, robe)
    g.rect(6, 30, 3, 2, skin)
    g.rect(23, 30, 3, 2, skin)
    g.hline(9, 27, 14, "gold")
    g.vline(16, 20, 14, "ink2")
    # head
    g.disc(16, 12, 7, "ink")
    g.disc(16, 12, 6, skin)
    g.rect(10, 6, 12, 5, hair)
    g.rect(9, 9, 3, 6, hair)
    g.rect(20, 9, 3, 6, hair)
    g.p(13, 12, "ink")
    g.p(18, 12, "ink")
    g.p(14, 12, "white")
    g.p(19, 12, "white")
    g.hline(15, 15, 3, "skin2")
    if extra == "bun":
        g.disc(16, 5, 3, "ink")
        g.disc(16, 5, 2, hair)
        g.rect(20, 8, 4, 8, hair)
    elif extra == "scarf":
        g.rect(9, 18, 14, 3, "cinnabar")
        g.rect(20, 20, 3, 6, "cinnabar")
    elif extra == "hat":
        g.rect(8, 6, 16, 3, "ink")
        g.rect(9, 6, 14, 2, "wood2")
        g.rect(12, 3, 8, 3, "wood")
    elif extra == "monk":
        g.rect(10, 6, 12, 4, "gold")
        g.rect(9, 20, 14, 15, "gold")
        g.hline(9, 27, 14, "cinnabar")
        g.disc(16, 12, 6, skin)
        g.p(13, 12, "ink")
        g.p(18, 12, "ink")
    elif extra == "blade":
        g.rect(26, 16, 2, 18, "ink")
        g.rect(26, 17, 2, 14, "stone")
        g.rect(25, 30, 4, 2, "gold")
    elif extra == "sword":
        g.rect(26, 14, 2, 20, "ink")
        g.rect(26, 15, 2, 16, "white")
        g.rect(25, 30, 4, 2, "gold")
    elif extra == "staff":
        g.rect(26, 10, 2, 32, "wood2")
        g.rect(26, 10, 2, 30, "wood")
    elif extra == "basket":
        g.rect(3, 28, 7, 7, "ink")
        g.rect(4, 29, 5, 5, "wood")
        g.rect(5, 27, 3, 2, "ok")
    elif extra == "veil":
        g.rect(10, 11, 12, 5, "paper")
        g.p(13, 12, "ink")
        g.p(18, 12, "ink")
    elif extra == "fire":
        g.rect(9, 20, 14, 15, "cinnabar")
        g.hline(9, 27, 14, "gold")
        g.p(16, 23, "fire2")
    elif extra == "cold":
        g.rect(9, 20, 14, 15, "teal")
        g.hline(9, 27, 14, "snow")
        g.p(16, 8, "snow")
    elif extra == "apron":
        g.rect(11, 22, 10, 12, "paper")
        g.box(11, 22, 10, 12, "ink2")
        g.hline(11, 26, 10, "ok")
    return g


PEOPLE = {
    "liushuang": ("teal", "hair", "bun"),
    "jiangxian": ("paper2", "hair", "hat"),
    "guqingheng": ("ink2", "hair", "sword"),
    "xuanzheng": ("stone", "white", "bun"),
    "helianshuo": ("wood", "hair", "blade"),
    "hanli": ("dirt2", "hair", "scarf"),
    "huichen": ("gold", "hair", "monk"),
    "suqingluo": ("ok", "hair", "basket"),
    "luchenzhou": ("ink2", "white", "sword"),
    "jingci": ("paper", "hair", "veil"),
    "yanzhao": ("cinnabar", "hair", "fire"),
    "mingshu": ("wood", "hair", "bun"),
    "yaopu": ("ok", "hair", "apron"),
    "smith": ("dirt2", "hair", "apron"),
    "inn": ("wood", "hair", "apron"),
    "rumor": ("paper3", "hair", "hat"),
    "veteran": ("stone2", "white", "blade"),
    "herb": ("grass", "hair", "basket"),
    "merchant": ("gold", "hair", "hat"),
    "keeper": ("stone", "hair", "staff"),
    "gatekeeper": ("ink2", "hair", "staff"),
    "master-chanwu": ("gold", "hair", "monk"),
    "master-qingwei": ("teal", "white", "bun"),
    "master-jianyue": ("ink2", "hair", "sword"),
    "master-yunyou": ("cinnabar", "hair", "scarf"),
    "master-youling": ("teal", "hair", "cold"),
    "master-duzhao": ("ok", "hair", "basket"),
    "master-liehuo": ("cinnabar", "hair", "fire"),
    "master-biyu": ("water", "hair", "bun"),
    "master-yunhe": ("paper", "white", "staff"),
    "master-jinding": ("paper2", "hair", "veil"),
}


def beast(kind):
    g = Pix(32, 48, "clear")
    if kind == "wolf":
        g.rect(8, 24, 16, 10, "stone2")
        g.rect(20, 20, 8, 8, "stone")
        g.p(26, 22, "ink")
        g.rect(6, 32, 3, 8, "stone2")
        g.rect(20, 32, 3, 8, "stone2")
        g.rect(4, 22, 4, 3, "stone2")
    elif kind == "dog":
        g.rect(8, 26, 14, 8, "dirt")
        g.rect(20, 22, 7, 7, "dirt2")
        g.p(25, 24, "ink")
        g.rect(9, 33, 3, 7, "dirt")
        g.rect(18, 33, 3, 7, "dirt")
    elif kind == "tiger":
        g.rect(6, 22, 18, 12, "fire")
        g.rect(20, 18, 9, 9, "fire2")
        g.p(26, 21, "ink")
        g.hline(8, 26, 12, "ink")
        g.rect(8, 33, 3, 8, "fire")
        g.rect(18, 33, 3, 8, "fire")
    elif kind == "snake":
        g.rect(4, 32, 20, 5, "ink")
        g.rect(5, 33, 18, 3, "ok")
        g.rect(20, 22, 5, 12, "ok")
        g.disc(23, 20, 4, "grass")
        g.p(24, 19, "cinnabar")
        g.p(26, 20, "ink")
    elif kind == "bug":
        g.disc(16, 28, 7, "ink")
        g.disc(16, 28, 6, "ok")
        g.rect(6, 26, 5, 2, "ink")
        g.rect(21, 26, 5, 2, "ink")
        g.rect(14, 20, 4, 4, "cinnabar")
        g.p(16, 18, "ink")
    else:
        g.rect(10, 20, 12, 16, "ink2")
    return g


FOE_LOOK = {
    "dog": ("beast", "dog"),
    "wolf": ("beast", "wolf"),
    "tiger": ("beast", "tiger"),
    "snake": ("beast", "snake"),
    "bug": ("beast", "bug"),
    "bandit": ("wood", "hair", "blade"),
    "bandit-boss": ("wood2", "hair", "blade"),
    "scavenger": ("stone2", "hair", "basket"),
    "soldier": ("stone", "hair", "blade"),
    "captain": ("ink2", "hair", "blade"),
    "cultist": ("night", "hair", "scarf"),
    "tomb": ("ink", "ink", None),
    "liehuo": ("cinnabar", "hair", "fire"),
    "chanwu": ("gold", "hair", "monk"),
    "jinding": ("paper", "hair", "veil"),
    "duzhao": ("ok", "hair", "basket"),
    "yunyou": ("cinnabar", "hair", "scarf"),
    "jianyue": ("ink2", "hair", "sword"),
    "youling": ("teal", "hair", "cold"),
    "biyu": ("water", "hair", "bun"),
    "porter": ("dirt", "hair", "staff"),
    "drunk": ("wood", "hair", "hat"),
    "taxhand": ("teal", "hair", "hat"),
    "zhou": ("wood2", "hair", "blade"),
    "chen": ("ok", "hair", "basket"),
    "qiao": ("dirt2", "hair", "staff"),
    "he": ("paper2", "hair", "sword"),
    "peiheng": ("stone", "hair", "hat"),
    "lougan": ("ok", "hair", "basket"),
    "yechi": ("ink2", "white", "sword"),
    "hs-hate": ("wood", "hair", "blade"),
    "gq-hate": ("ink2", "hair", "sword"),
    "lu-hate": ("ink2", "white", "sword"),
}


def item_icon(kind):
    g = Pix(16, 16, "clear")
    g.rect(1, 1, 14, 14, "paper")
    g.box(1, 1, 14, 14, "ink2")
    if kind.startswith("sword") or kind.startswith("soft"):
        g.rect(7, 3, 2, 9, "white" if "soft" not in kind else "teal")
        g.rect(5, 11, 6, 2, "gold")
        if "jiuxuan" in kind or "zhen" in kind:
            g.p(8, 4, "cinnabar")
    elif kind.startswith("blade"):
        g.rect(6, 3, 4, 8, "stone")
        g.rect(5, 11, 6, 2, "wood")
    elif kind.startswith("staff"):
        g.rect(7, 2, 2, 12, "wood")
        g.rect(6, 2, 4, 2, "wood2")
    elif kind.startswith("fist"):
        g.rect(4, 6, 8, 6, "wood")
        g.rect(5, 4, 6, 3, "skin")
    elif kind.startswith("needle"):
        g.rect(7, 3, 1, 10, "stone")
        g.rect(9, 4, 1, 8, "stone2")
    elif kind.startswith("rope"):
        g.disc(8, 8, 4, "wood")
        g.disc(8, 8, 2, "paper")
    elif kind.startswith("music"):
        g.rect(7, 3, 2, 10, "ok")
        g.p(8, 3, "gold")
    elif kind in ("cloth", "robe", "silk", "silk-cold", "leather", "heart"):
        color = {"cloth": "dirt", "robe": "teal", "silk": "gold", "silk-cold": "water", "leather": "wood", "heart": "stone2"}[kind]
        g.rect(4, 4, 8, 9, color)
        g.rect(6, 3, 4, 2, color)
    elif kind in ("yao", "liao", "du", "qi", "dan", "yangqi", "peiyuan", "pill"):
        color = {"yao": "cinnabar", "liao": "ok", "du": "teal", "qi": "gold", "dan": "cinnabar", "yangqi": "teal", "peiyuan": "gold", "pill": "fire"}[kind]
        g.disc(8, 8, 4, color)
        g.p(8, 7, "white")
    elif kind == "xiang":
        g.rect(7, 4, 2, 8, "wood")
        g.p(8, 3, "fire2")
    elif kind in ("pelt", "tiger"):
        g.rect(4, 5, 8, 7, "dirt" if kind == "pelt" else "fire")
    elif kind in ("bone",):
        g.rect(4, 7, 8, 2, "snow")
        g.disc(4, 8, 2, "snow")
        g.disc(12, 8, 2, "snow")
    elif kind == "sand":
        g.rect(4, 8, 8, 4, "gold")
    elif kind == "poisonbag":
        g.rect(5, 5, 6, 7, "ok")
        g.p(8, 4, "cinnabar")
    elif kind == "coldiron":
        g.rect(5, 6, 6, 5, "teal")
    elif kind == "cao":
        g.rect(7, 4, 2, 8, "ok")
        g.p(5, 6, "grass")
        g.p(10, 5, "grass")
    elif kind == "page":
        g.rect(4, 3, 8, 10, "paper2")
        g.hline(6, 6, 4, "ink2")
        g.hline(6, 8, 4, "ink2")
    elif kind == "blood":
        g.disc(8, 8, 4, "cinnabar")
    elif kind == "token":
        g.rect(5, 4, 6, 8, "gold")
        g.box(5, 4, 6, 8, "ink")
    elif kind == "plate":
        g.rect(4, 5, 8, 7, "stone2")
    elif kind in ("manual-can", "manual-full"):
        g.rect(4, 3, 8, 10, "wood" if kind == "manual-can" else "cinnabar")
        g.hline(6, 6, 4, "paper")
    elif kind in ("jade", "charm", "sachet", "fang"):
        color = {"jade": "ok", "charm": "gold", "sachet": "cinnabar", "fang": "stone"}[kind]
        g.disc(8, 8, 3, color)
    else:
        g.rect(5, 5, 6, 6, "gold")
    return g


ITEMS = [
    "blood", "bone", "cao", "charm", "cloth", "blade-common", "blade-mid",
    "token", "xiang", "yangqi", "yao", "silk", "soft-common", "soft-mid",
    "staff-common", "staff-mid", "sword-common", "sword-jiuxuan", "sword-mid",
    "sword-zhen", "tiger", "rope-mid", "sachet", "sand", "silk-cold", "qi",
    "robe", "rope-common", "peiyuan", "pelt", "pill", "plate", "poisonbag",
    "manual-can", "manual-full", "music-common", "music-mid", "needle-common",
    "needle-mid", "page", "fist-common", "fist-mid", "heart", "jade", "leather",
    "liao", "coldiron", "dan", "du", "fang",
]


def stage_page(n):
    g = Pix(90, 120, "paper")
    g.box(0, 0, 90, 120, "ink")
    g.box(2, 2, 86, 116, "gold")
    sky = ["sky2", "sky", "sky", "hill", "night", "night"][n - 1]
    g.rect(8, 8, 74, 70, sky)
    robe = ["paper2", "teal", "ok", "gold", "cinnabar", "ink2"][n - 1]
    fig = person(robe, "white" if n >= 5 else "hair", "sword" if n >= 3 else None)
    # stamp a smaller figure by sampling
    for y in range(48):
        for x in range(32):
            c = fig.get(x, y)
            if c[3]:
                g.p(29 + x, 28 + y, c)
    g.rect(8, 84, 74, 28, "paper2")
    g.hline(16, 94, 58, "paper3")
    g.hline(16, 102, 46, "paper3")
    return g


def emit_places(keys=None):
    for key in keys or PLACE_FILES:
        place_scene(key).save("img/places/%s.png" % key, 2)


def emit_people(keys=None):
    for key in keys or PEOPLE:
        robe, hair, extra = PEOPLE[key]
        person(robe, hair, extra).save("img/people/%s.png" % key, 4)


def emit_foes(keys=None):
    for key in keys or FOE_LOOK:
        look = FOE_LOOK[key]
        if look[0] == "beast":
            beast(look[1]).save("img/foes/%s.png" % key, 4)
        else:
            spr = person(look[0], look[1], look[2])
            if key == "tomb":
                # dark watcher only; no second figure
                dark = Pix(32, 48, "clear")
                dark.rect(12, 18, 8, 20, "ink")
                dark.disc(16, 14, 5, "ink")
                dark.save("img/foes/tomb.png", 4)
            else:
                spr.save("img/foes/%s.png" % key, 4)


def emit_items(keys=None):
    for key in keys or ITEMS:
        item_icon(key).save("img/items/%s.png" % key, 4)


def emit_badges():
    for key in BADGES:
        badge(key).save("img/badges/%s.png" % key, 4)
    world_map().save("img/map/jianghu.png", 2)


def emit_stages():
    for n in range(1, 7):
        stage_page(n).save("img/stage-%d.png" % n, 3)


def main():
    import sys
    cmd = sys.argv[1] if len(sys.argv) > 1 else "all"
    if cmd in ("templates", "all"):
        templates()
    if cmd in ("town", "all"):
        emit_places(["town", "clinic", "smith", "inn"])
        emit_people(["yaopu"])
        emit_items(["yao"])
        badge("town").save("img/badges/town.png", 4)
    if cmd in ("places", "all"):
        emit_places()
        emit_badges()
    if cmd in ("cast", "all"):
        emit_people()
        emit_foes()
        emit_items()
    if cmd in ("stages", "all"):
        emit_stages()
    print("wrote", cmd)


if __name__ == "__main__":
    main()
