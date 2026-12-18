"""Build or verify the scope-independent, content-versioned service worker."""

from pathlib import Path
import argparse
import hashlib
import json

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
TEXT = {".html", ".css", ".js", ".json", ".svg"}


def build() -> str:
    template = (ROOT / "tools" / "sw-template.js").read_text(encoding="utf-8")
    files = sorted(path for path in WEB.rglob("*") if path.is_file() and path != WEB / "sw.js")
    digest = hashlib.sha256(template.encode())
    assets = ["./"]
    for path in files:
        name = "./" + path.relative_to(WEB).as_posix()
        content = path.read_text(encoding="utf-8").encode() if path.suffix in TEXT else path.read_bytes()
        digest.update(name.encode() + b"\0" + hashlib.sha256(content).digest())
        assets.append(name)
    return template.replace("__VERSION__", digest.hexdigest()[:20]).replace("__ASSETS__", json.dumps(assets, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    output = WEB / "sw.js"
    result = build()
    if args.check:
        if not output.exists() or output.read_text(encoding="utf-8") != result:
            raise SystemExit("Service Worker desactualizado. Ejecuta python tools/build_pwa.py.")
        print("Service Worker actualizado.")
    else:
        output.write_text(result, encoding="utf-8", newline="\n")
        print("Service Worker generado.")
