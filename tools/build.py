#!/usr/bin/env python3
"""Assemble ARC01 / Winter Arc single-file app from src/.
usage: python3 tools/build.py [--prod] [-o out.html]
--prod : retire le bloc de données démo (src/js/00-demo-seed.js)."""
import re, sys, os, hashlib
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
prod = '--prod' in sys.argv
out = sys.argv[sys.argv.index('-o') + 1] if '-o' in sys.argv else os.path.join(ROOT, 'dist', 'index.html' if prod else 'preview.html')
tpl = open(os.path.join(ROOT, 'src/index.template.html'), encoding='utf-8').read()
def inline(m):
    return open(os.path.join(ROOT, m.group(1)), encoding='utf-8').read()
if prod:
    tpl = re.sub(r'<script><!--@inline:src/js/00-demo-seed\.js--></script>\s*', '', tpl)
html = re.sub(r'<!--@inline:([\w./-]+)-->', inline, tpl)
html = re.sub(r'@data:([\w./-]+)', lambda m: open(os.path.join(ROOT, m.group(1)), encoding='utf-8').read().strip(), html)
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w', encoding='utf-8').write(html)
# Mode fichiers : les images du registre sont servies à côté de index.html
if '--single' not in sys.argv:
    import shutil
    dst = os.path.join(os.path.dirname(out), 'assets', 'arc01')
    if os.path.exists(dst): shutil.rmtree(dst)
    shutil.copytree(os.path.join(ROOT, 'assets', 'arc01'), dst, ignore=shutil.ignore_patterns('_legacy*'))
print(out, len(html.encode()), 'bytes', hashlib.sha256(html.encode()).hexdigest()[:16])
