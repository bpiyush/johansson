#!/usr/bin/env python3
"""Refresh CSS/JS, overview media, and gallery manifest URLs before publishing."""
import hashlib
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
page = root / 'index.html'
html = page.read_text()
for asset in ('style.css', 'script.js', 'assets/rbi-teaser.mp4', 'assets/rbi-teaser-poster.jpg'):
    version = hashlib.sha256((root / asset).read_bytes()).hexdigest()[:12]
    html, count = re.subn(
        rf'((?:href|src|poster)="){re.escape(asset)}(?:\?v=[^"\s]*)?(")',
        rf'\g<1>{asset}?v={version}\g<2>', html,
    )
    expected = 2 if asset == 'assets/rbi-teaser.mp4' else 1
    if count != expected:
        raise SystemExit(f'Expected {expected} reference(s) to {asset}, found {count}')
def version_manifest(match):
    asset = match.group(1)
    version = hashlib.sha256((root / asset).read_bytes()).hexdigest()[:12]
    return f'data-manifest="{asset}?v={version}"'

html = re.sub(r'data-manifest="([^"?]+)(?:\?v=[^"]*)?"', version_manifest, html)
page.write_text(html)
