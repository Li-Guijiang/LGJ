# -*- coding: utf-8 -*-
"""UTF-8-safe production build for Dream Space.

Usage (from repo root):  python scripts/build-space.py [--no-tar]

Temporarily strips next/font/google imports because the build machine may not
reach Google Fonts, then restores app/layout.tsx byte-for-byte. Output goes to
space/.nextbuild-lgj-final-<ts> and is packed to .tmp/lgj-next-final.tgz.
"""
import hashlib
import os
import re
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPACE = os.path.join(ROOT, "space")
OUT = os.path.join(ROOT, ".tmp")
os.makedirs(OUT, exist_ok=True)
layout = os.path.join(SPACE, "app", "layout.tsx")
log = os.path.join(OUT, "space-build.log")

orig_bytes = open(layout, "rb").read()
orig_hash = hashlib.sha256(orig_bytes).hexdigest()
t = orig_bytes.decode("utf-8")

t2 = re.sub(r'import \{[^}]*\} from "next/font/google";\r?\n', "", t, count=1)
t2 = re.sub(r"const geistSans = Geist\(\{.*?\}\);\r?\n\r?\n", "", t2, count=1, flags=re.S)
t2 = re.sub(r"const geistMono = Geist_Mono\(\{.*?\}\);\r?\n\r?\n", "", t2, count=1, flags=re.S)
t2 = re.sub(r"const notoSerifSC = Noto_Serif_SC\(\{.*?\}\);\r?\n\r?\n", "", t2, count=1, flags=re.S)
old = 'className={`${geistSans.variable} ${geistMono.variable} ${notoSerifSC.variable} h-full antialiased`}'
assert old in t2, "font class pattern not found"
t2 = t2.replace(old, 'className="h-full antialiased"')
open(layout, "wb").write(t2.encode("utf-8"))

stamp = int(time.time())
build_dir = f".nextbuild-lgj-final-{stamp}"
env = os.environ.copy()
env["NEXT_DIST_DIR"] = build_dir
env["NEXT_TELEMETRY_DISABLED"] = "1"
env["NODE_OPTIONS"] = "--max-old-space-size=4096"
start = time.time()
rc = 1
try:
    with open(log, "wb") as f:
        p = subprocess.run(
            ["node", r".\node_modules\next\dist\bin\next", "build", "--webpack"],
            cwd=SPACE, env=env, stdout=f, stderr=subprocess.STDOUT, timeout=1200)
    rc = p.returncode
    print("build_rc", rc, "elapsed", round(time.time() - start), "s")
finally:
    open(layout, "wb").write(orig_bytes)
    print("layout restored:", hashlib.sha256(open(layout, "rb").read()).hexdigest() == orig_hash)

if rc != 0:
    print(open(log, encoding="utf-8", errors="replace").read()[-3000:])
    sys.exit(1)

bd = os.path.join(SPACE, build_dir)
print("BUILD_ID", open(os.path.join(bd, "BUILD_ID"), encoding="utf-8").read().strip())
for rel in ["server/app/projects.html", "server/app/developer.html", "server/app/about.html"]:
    p = os.path.join(bd, rel)
    if os.path.exists(p):
        h = open(p, encoding="utf-8", errors="replace").read()
        m = re.search(r"<title>(.*?)</title>", h, re.S)
        print(rel, "title:", m.group(1) if m else "?")
if "--no-tar" not in sys.argv:
    tgz = os.path.join(OUT, "lgj-next-final.tgz")
    if os.path.exists(tgz):
        os.remove(tgz)
    subprocess.run(["tar", "-czf", tgz, "--exclude", "cache", "-C", build_dir, "."], cwd=SPACE, check=True)
    print("tarball", tgz, round(os.path.getsize(tgz) / 1048576, 2), "MB")
