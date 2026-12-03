"""Safe view hygiene only — strip leftover save() stubs. Do not auto-qualify identifiers."""
from pathlib import Path
import re

root = Path(__file__).resolve().parents[1] / "js"
for name in ("viewsPosts.js", "viewsAssets.js", "viewsPages.js"):
    path = root / name
    text = path.read_text(encoding="utf-8")
    n = len(re.findall(r"save\(\);", text))
    text = re.sub(r"\n[ \t]*save\(\);\n", "\n", text)
    text = re.sub(r"[ \t]*save\(\);\s*", "", text)
    path.write_text(text, encoding="utf-8")
    print(name, "removed save()", n)
