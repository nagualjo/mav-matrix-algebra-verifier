"""Check that every shipped web asset matches the source in a release APK."""

import argparse
import hashlib
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("apk", type=Path)
    args = parser.parse_args()
    files = sorted(path for path in WEB.rglob("*") if path.is_file())
    with ZipFile(args.apk) as archive:
        for path in files:
            name = "assets/public/" + path.relative_to(WEB).as_posix()
            if archive.read(name) != path.read_bytes():
                raise SystemExit(f"APK asset mismatch: {name}")
    digest = hashlib.sha256(args.apk.read_bytes()).hexdigest()
    print(f"Verified {len(files)} web assets. APK SHA-256 {digest}")


if __name__ == "__main__":
    main()
