"""Set the production origin in canonical, social, JSON-LD, and sitemap URLs."""
from pathlib import Path
from urllib.parse import urlparse
import json
import sys

root = Path(__file__).resolve().parents[1]
if len(sys.argv) != 2:
    raise SystemExit("Usage: python3 tools/configure_seo.py https://your-domain.example")
origin = sys.argv[1].rstrip("/")
parsed = urlparse(origin)
if parsed.scheme not in ("http", "https") or not parsed.netloc or parsed.path:
    raise SystemExit("Please supply an HTTP(S) origin without a path.")
config = root / ".site-origin"
previous = config.read_text().strip() if config.exists() else "http://localhost:8000"
files = list(json.loads((root / "reference/routes.json").read_text()).values())
for filename in files + ["sitemap.xml", "robots.txt"]:
    target = root / filename
    target.write_text(target.read_text().replace(previous, origin))
config.write_text(origin + "\n")
print(f"Updated metadata for {len(files)} pages and sitemap/robots to {origin}")
