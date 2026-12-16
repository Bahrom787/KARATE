#!/usr/bin/env python3
"""Генерирует public/og.png (1200×630) — изображение для Open Graph.

Однократный вспомогательный скрипт (результат хранится в репозитории).
Нужны Python 3 и Pillow. Шрифты Noto Serif JP и Inter (OFL) скачиваются
с Google Fonts как подмножество только нужных символов.
Запуск: python3 scripts/generate-og.py
"""
import io
import math
import os
import re
import urllib.parse
import urllib.request

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "og.png")
TEXT = "空手道KARATE-DO—Энциклопедия Shotokan и Kyokushinkai松濤館極真会·ИсторятрадицифлсонлдиеЯпкгочмзб.,"


def font(family: str, weight: int, size: int) -> ImageFont.FreeTypeFont:
    q = urllib.parse.quote(TEXT)
    css_url = f"https://fonts.googleapis.com/css2?family={family.replace(' ', '+')}:wght@{weight}&text={q}"
    req = urllib.request.Request(css_url, headers={"User-Agent": "Mozilla/4.0"})  # старый UA → TTF
    css = urllib.request.urlopen(req).read().decode()
    url = re.search(r"url\((https://[^)]+)\)", css).group(1)
    data = urllib.request.urlopen(url).read()
    return ImageFont.truetype(io.BytesIO(data), size)


def main() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), "#EDE6D6")

    # Мягкие пятна цвета (как градиент на главной).
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    for (x, y, r, c) in [(260, 180, 300, (200, 16, 46, 60)), (980, 120, 360, (201, 168, 106, 110)), (700, 640, 380, (23, 23, 23, 30))]:
        g.ellipse((x - r, y - r, x + r, y + r), fill=c)
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    img.paste(glow, (0, 0), glow)

    d = ImageDraw.Draw(img)
    # Энсо справа.
    cx, cy, R = 1050, 290, 125
    for i in range(0, 330):
        t = i / 330
        a = math.radians(-112 + i)
        w = 26 - 17 * t
        x, y = cx + R * math.cos(a), cy + R * math.sin(a)
        d.ellipse((x - w / 2, y - w / 2, x + w / 2, y + w / 2), fill="#C8102E")
    d.ellipse((cx - 12, cy - 12, cx + 12, cy + 12), fill="#C9A86A")

    serif = font("Noto Serif JP", 600, 150)
    serif_small = font("Noto Serif JP", 400, 36)
    sans = font("Inter", 500, 34)

    d.text((90, 120), "空手道", font=serif, fill="#1B1814")
    d.text((96, 318), "— K A R A T E - D O", font=sans, fill="#A30D25")
    d.text((92, 400), "Энциклопедия Shotokan и Kyokushinkai", font=serif_small, fill="#1B1814")
    d.text((92, 460), "松濤館 · 極真会", font=serif_small, fill="#6F531F")
    d.rectangle((92, 548, 192, 551), fill="#C9A86A")

    img.save(OUT, "PNG", optimize=True)
    print(f"{os.path.relpath(OUT, ROOT)}: {os.path.getsize(OUT)} байт")


if __name__ == "__main__":
    main()
