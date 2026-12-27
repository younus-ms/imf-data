#!/usr/bin/env python3
"""Assemble the single-file app: shell + engine + analyses + embedded snapshot."""
import json, os, glob, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = os.path.join(ROOT, "build")

def main():
    shell = open(os.path.join(B, "shell.html"), encoding="utf-8").read()
    app = open(os.path.join(B, "app.js"), encoding="utf-8").read()
    ana = []
    for p in sorted(glob.glob(os.path.join(B, "ana", "*.js"))):
        ana.append("\n/* ---- %s ---- */\n" % os.path.basename(p) + open(p, encoding="utf-8").read())
    app = app.replace("/*__ANALYSES__*/", "\n".join(ana))
    data = open(os.path.join(ROOT, "data", "snapshot.json"), encoding="utf-8").read()
    # keep the JSON safe inside a <script> element
    data = data.replace("</", "<\\/")
    out = shell.replace("/*__DATA__*/", data).replace("/*__APPJS__*/", app)
    os.makedirs(os.path.join(ROOT, "app"), exist_ok=True)
    dst = os.path.join(ROOT, "app", "IMF-Data.html")
    open(dst, "w", encoding="utf-8").write(out)
    print("wrote", dst, "%.1f KB" % (len(out.encode("utf-8")) / 1024))
    print("analyses files:", len(ana))

if __name__ == "__main__":
    main()
