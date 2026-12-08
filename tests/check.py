"""Content and loading checks for the portfolio. Run: python tests/check.py"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent.parent
TEMPLATES = "about photo logos threed shirts video experience certs code contact".split()
VOID = {"meta", "link", "img", "br", "hr", "input", "source"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.errors, self.media, self.eager, self.templates = [], [], [], [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "template":
            self.templates.append(a.get("id"))
        src = a.get("src") or a.get("data-src")
        if src and tag in ("img", "video", "source"):
            self.media.append(unquote(src.split("#")[0]))
            if "template" not in self.stack:
                self.eager.append(src)
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack or self.stack[-1] != tag:
            self.errors.append(f"unbalanced </{tag}> at line {self.getpos()[0]}")
        else:
            self.stack.pop()


page = Page()
page.feed((ROOT / "index.html").read_text(encoding="utf-8"))
fails = list(page.errors)
if page.stack:
    fails.append(f"unclosed tags: {page.stack}")
for folder in ("projects", "certs and achievements", "profile"):
    for f in (ROOT / folder).iterdir():
        path = f"{folder}/{f.name}"
        if f.name != "Doc1.pdf" and path not in page.media:
            fails.append(f"not shown: {path}")
fails += [f"missing file: {m}" for m in page.media if not (ROOT / m).is_file()]
fails += [f"loads before a panel opens: {s}" for s in page.eager]
fails += [f"missing template: tpl-{n}" for n in TEMPLATES if f"tpl-{n}" not in page.templates]
for script in ROOT.glob("*.js"):
    if re.search(r"\bfetch\(|^\s*(import|export)\s", script.read_text(encoding="utf-8"), re.M):
        fails.append(f"{script.name}: fetch or module syntax breaks opening the file directly")

print("\n".join(fails) or "PASS")
sys.exit(1 if fails else 0)
