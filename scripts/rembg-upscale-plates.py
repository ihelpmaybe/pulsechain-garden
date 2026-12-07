"""Turn GPT remaster drop into transparent Upscales plates.

For each remaster (mtime order, same as ingest-rh-remaster-drop.mjs):
  - img-ref/ref-NN.webp = full remaster (corner original)
  - fin-NN.webp = rembg plate

Uses rembg Python API (CLI currently broken: missing filetype).
"""
from __future__ import annotations

import re
from pathlib import Path

from PIL import Image
from rembg import new_session, remove
from io import BytesIO

GARDEN = Path(__file__).resolve().parents[1]
DROP = GARDEN / "_codex" / "rh-upscale" / "browser-run" / "remasters"
CONTENT = GARDEN / "content"
FINS_PER_PACK = 7
MAX_EDGE = 2048
WEBP_Q = 95


def is_remaster(name: str) -> bool:
    return Path(name).suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"} and not re.match(
        r"^rh-\d+", name, re.I
    )


def list_remasters() -> list[Path]:
    files = [p for p in DROP.iterdir() if p.is_file() and is_remaster(p.name)]
    return sorted(files, key=lambda p: (p.stat().st_mtime, p.name))


def fit(im: Image.Image) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    scale = min(1.0, MAX_EDGE / max(w, h))
    if scale < 1.0:
        im = im.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.Resampling.LANCZOS)
    return im


def save_webp(im: Image.Image, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, format="WEBP", quality=WEBP_Q, method=5)


def write_thumbs(dir_path: Path, fin_names: list[str], ref_dir: Path, ref_names: list[str]) -> None:
    tdir = dir_path / "thumbs"
    tdir.mkdir(exist_ok=True)
    for name in fin_names:
        im = Image.open(dir_path / name).convert("RGBA")
        display = im.copy()
        display.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
        display.save(tdir / name, format="WEBP", quality=78, method=4)
        mini = Image.open(dir_path / name).convert("RGBA")
        mini.thumbnail((320, 320), Image.Resampling.LANCZOS)
        # cover-ish square
        side = 320
        bg = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        x = (side - mini.size[0]) // 2
        y = (side - mini.size[1]) // 2
        bg.paste(mini, (x, y), mini)
        bg.save(tdir / f"mini-{name}", format="WEBP", quality=70, method=4)

    rthumbs = ref_dir / "thumbs"
    rthumbs.mkdir(exist_ok=True)
    for name in ref_names:
        im = Image.open(ref_dir / name).convert("RGBA")
        im.thumbnail((320, 320), Image.Resampling.LANCZOS)
        side = 320
        bg = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        x = (side - im.size[0]) // 2
        y = (side - im.size[1]) // 2
        bg.paste(im, (x, y), im if im.mode == "RGBA" else None)
        bg.save(rthumbs / name, format="WEBP", quality=70, method=4)


def main() -> None:
    remasters = list_remasters()
    if not remasters:
        raise SystemExit(f"No remasters in {DROP}")

    print(f"remasters={len(remasters)}")
    session = new_session()

    for i, src in enumerate(remasters):
        pack_i = i // FINS_PER_PACK
        slot = (i % FINS_PER_PACK) + 1
        pack_id = f"custom-rh-upscale-{pack_i + 1}"
        pack = CONTENT / pack_id
        if not pack.is_dir():
            raise SystemExit(f"Missing pack {pack_id} — run ingest first")

        fin_name = f"fin-{slot:02d}.webp"
        ref_name = f"ref-{slot:02d}.webp"
        ref_dir = pack / "img-ref"

        print(f"  [{i+1}/{len(remasters)}] {pack_id}/{fin_name} ← {src.name}")
        raw = Image.open(src)
        full = fit(raw)

        # Corner original = full remaster frame
        save_webp(full, ref_dir / ref_name)

        # Plate = rembg of that frame
        buf = BytesIO()
        full.convert("RGBA").save(buf, format="PNG")
        cut = remove(buf.getvalue(), session=session)
        plate = fit(Image.open(BytesIO(cut)).convert("RGBA"))
        save_webp(plate, pack / fin_name)

    # thumbs per pack
    packs = sorted(
        {f"custom-rh-upscale-{(i // FINS_PER_PACK) + 1}" for i in range(len(remasters))}
    )
    for pack_id in packs:
        pack = CONTENT / pack_id
        fins = sorted(p.name for p in pack.glob("fin-*.webp"))
        refs = sorted(p.name for p in (pack / "img-ref").glob("ref-*.webp"))
        write_thumbs(pack, fins, pack / "img-ref", refs)
        print(f"  thumbs {pack_id}: fins={len(fins)} refs={len(refs)}")

    print("done")


if __name__ == "__main__":
    main()
