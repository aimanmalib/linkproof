#!/usr/bin/env python3
"""Crop the real in-Jira captures into video/assets (boxes in video/potong.json); blur the «kabur» boxes (faces) first. Idempotent."""
import json, os, sys
from PIL import Image, ImageFilter

BLUR_PX = 14  # same radius as the D71 avatar blur

V = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(V)

def main():
    cfg = json.load(open(os.path.join(V, "potong.json"), encoding="utf-8"))
    for p in cfg["potong"]:
        src = Image.open(os.path.join(REPO, p["sumber"])).convert("RGB")
        box = tuple(p["kotak"])
        if box[2] > src.width or box[3] > src.height:
            sys.exit("%s: box %s outside %sx%s" % (p["sumber"], box, src.width, src.height))
        for k in p.get("kabur", []):
            k = tuple(k)
            src.paste(src.crop(k).filter(ImageFilter.GaussianBlur(BLUR_PX)), k[:2])
        out = os.path.join(V, p["keluar"])
        src.crop(box).save(out, optimize=True)
        print(p["keluar"], box[2] - box[0], "x", box[3] - box[1])

if __name__ == "__main__":
    main()
