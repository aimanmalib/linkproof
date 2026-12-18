#!/usr/bin/env python3
"""Crop the real in-Jira captures into video/assets (boxes in video/potong.json). Idempotent."""
import json, os, sys
from PIL import Image

V = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(V)

def main():
    cfg = json.load(open(os.path.join(V, "potong.json"), encoding="utf-8"))
    for p in cfg["potong"]:
        src = Image.open(os.path.join(REPO, p["sumber"])).convert("RGB")
        box = tuple(p["kotak"])
        if box[2] > src.width or box[3] > src.height:
            sys.exit("%s: box %s outside %sx%s" % (p["sumber"], box, src.width, src.height))
        out = os.path.join(V, p["keluar"])
        src.crop(box).save(out, optimize=True)
        print(p["keluar"], box[2] - box[0], "x", box[3] - box[1])

if __name__ == "__main__":
    main()
