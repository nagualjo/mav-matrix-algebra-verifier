"""Generate the local PWA icons using only the Python standard library."""

from pathlib import Path
from functools import lru_cache
import struct
import zlib

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "web" / "icons"


def color(x: int, y: int, maskable: bool) -> tuple[int, int, int, int]:
    # Coordinates are in the SVG's 1000-unit view box.
    corner_x = max(180 - x, x - 820, 0)
    corner_y = max(180 - y, y - 820, 0)
    if not maskable and corner_x * corner_x + corner_y * corner_y > 180 * 180:
        return (0, 0, 0, 0)
    left = 259 <= x <= 291 and 244 <= y <= 756
    right = 709 <= x <= 741 and 244 <= y <= 756
    tips = (259 <= x <= 381 or 619 <= x <= 741) and (244 <= y <= 276 or 724 <= y <= 756)
    dots = (390 <= x < 450 or 550 <= x < 610) and any(a <= y < a + 60 for a in (340, 470, 600))
    return (184, 162, 255, 255) if left or right or tips or dots else (33, 24, 53, 255)


@lru_cache(maxsize=None)
def png(size: int, maskable: bool) -> bytes:
    rows = bytearray()
    samples = 2
    for py in range(size):
        rows.append(0)
        for px in range(size):
            values = [color(((px * samples + sx) * 1000) // (size * samples),
                            ((py * samples + sy) * 1000) // (size * samples), maskable)
                      for sy in range(samples) for sx in range(samples)]
            rows.extend(sum(value[channel] for value in values) // (samples * samples) for channel in range(4))

    def chunk(kind: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xffffffff)

    header = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(bytes(rows), 9)) + chunk(b"IEND", b"")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for size, maskable, name in ((192, False, "mav-192.png"), (512, False, "mav-512.png"),
                                 (512, True, "mav-maskable-512.png")):
        (OUT / name).write_bytes(png(size, maskable))
        print(name)
    desktop_icon = ROOT / "desktop" / "mav.ico"
    image = png(256, False)
    desktop_icon.write_bytes(struct.pack("<HHH", 0, 1, 1) +
                             struct.pack("<BBBBHHII", 0, 0, 0, 0, 1, 32, len(image), 22) + image)
    android = ROOT / "android" / "app" / "src" / "main" / "res"
    for density, size in (("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)):
        directory = android / ("mipmap-" + density)
        directory.mkdir(parents=True, exist_ok=True)
        for name in ("ic_launcher.png", "ic_launcher_round.png"):
            (directory / name).write_bytes(png(size, False))
