#!/usr/bin/env python3
"""Run before publishing to refresh CSS/JS and gallery manifest URLs whenever their contents change."""
import hashlib
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1]
page = root / 'index.html'
html = page.read_text()
for asset in ('style.css', 'script.js'):
    version = hashlib.sha256((root / asset).read_bytes()).hexdigest()[:12]
    html, count = re.subn(
        rf'((?:href|src)="){re.escape(asset)}(?:\?v=[^"\s]*)?(")',
        rf'\g<1>{asset}?v={version}\g<2>', html,
    )
    if count != 1:
        raise SystemExit(f'Expected exactly one reference to {asset}, found {count}')
def version_manifest(match):
    asset = match.group(1)
    version = hashlib.sha256((root / asset).read_bytes()).hexdigest()[:12]
    return f'data-manifest="{asset}?v={version}"'

html = re.sub(r'data-manifest="([^"?]+)(?:\?v=[^"]*)?"', version_manifest, html)
page.write_text(html)
