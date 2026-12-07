"""Make as many Garden plates as possible via rembg.

1) Posts with opaque fin(s) and no root img → copy fin→img, rembg fin, tag cutout
2) Posts with img-only → rembg to fin, keep img, tag cutout
3) Posts with fin+img but no cutout tag → rembg fins in place, tag cutout
4) data/img-ref/*.webp → data/cutouts/img-NN + fin-NN pairs

Skips: meme, upscale, upscale-source, already-alpha fins, logos/propaganda assets.
"""
from __future__ import annotations

import re
import shutil
from io import BytesIO
from pathlib import Path

from PIL import Image
from rembg import new_session, remove

GARDEN = Path(__file__).resolve().parents[1]
CONTENT = GARDEN / "content"
DATA = GARDEN / "data"
MAX_EDGE = 2048
WEBP_Q = 95
SKIP_TAGS = {"meme", "upscale", "upscale-source"}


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


def has_alpha(path: Path) -> bool:
    try:
        return Image.open(path).mode in ("RGBA", "LA") or (
            "transparency" in Image.open(path).info
        )
    except OSError:
        return False


def rembg_to_webp(src: Path, dest: Path, session) -> None:
    raw = fit(Image.open(src))
    buf = BytesIO()
    raw.save(buf, format="PNG")
    cut = remove(buf.getvalue(), session=session)
    plate = fit(Image.open(BytesIO(cut)).convert("RGBA"))
    save_webp(plate, dest)


def ensure_cutout_tag(post_dir: Path) -> None:
    tags_path = post_dir / "tags.md"
    text = tags_path.read_text(encoding="utf-8") if tags_path.exists() else ""
    tags = [t.strip().lstrip("#").lower() for t in re.split(r"[\n,]", text) if t.strip()]
    if "cutout" not in tags:
        tags.append("cutout")
        tags_path.write_text("\n".join(tags) + "\n", encoding="utf-8")


def root_images(post_dir: Path) -> tuple[list[Path], list[Path]]:
    fins, imgs = [], []
    for p in sorted(post_dir.iterdir()):
        if not p.is_file() or p.suffix.lower() != ".webp":
            continue
        if re.match(r"^fin-\d+\.webp$", p.name, re.I):
            fins.append(p)
        elif re.match(r"^img-\d+\.webp$", p.name, re.I):
            imgs.append(p)
    return fins, imgs


def write_fin_thumbs(post_dir: Path, fin: Path) -> None:
    tdir = post_dir / "thumbs"
    tdir.mkdir(exist_ok=True)
    im = Image.open(fin).convert("RGBA")
    display = im.copy()
    display.thumbnail((1400, 1400), Image.Resampling.LANCZOS)
    display.save(tdir / fin.name, format="WEBP", quality=78, method=4)
    mini = im.copy()
    mini.thumbnail((320, 320), Image.Resampling.LANCZOS)
    side = 320
    bg = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    bg.paste(mini, ((side - mini.size[0]) // 2, (side - mini.size[1]) // 2), mini)
    bg.save(tdir / f"mini-{fin.name}", format="WEBP", quality=70, method=4)


def write_img_thumb(post_dir: Path, img: Path) -> None:
    tdir = post_dir / "thumbs"
    tdir.mkdir(exist_ok=True)
    im = Image.open(img).convert("RGBA")
    im.thumbnail((320, 320), Image.Resampling.LANCZOS)
    side = 320
    bg = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    bg.paste(im, ((side - im.size[0]) // 2, (side - im.size[1]) // 2), im)
    bg.save(tdir / img.name, format="WEBP", quality=70, method=4)


def process_posts(session) -> tuple[int, int]:
    done = 0
    skipped = 0
    for post_dir in sorted(p for p in CONTENT.iterdir() if p.is_dir()):
        tags_path = post_dir / "tags.md"
        tags = []
        if tags_path.exists():
            tags = [
                t.strip().lstrip("#").lower()
                for t in re.split(r"[\n,]", tags_path.read_text(encoding="utf-8"))
                if t.strip()
            ]
        if SKIP_TAGS.intersection(tags):
            skipped += 1
            continue
        if post_dir.name.startswith("custom-rh-upscale"):
            skipped += 1
            continue

        fins, imgs = root_images(post_dir)
        if not fins and not imgs:
            skipped += 1
            continue

        changed = False

        # Case A: fin-only → archive fins as imgs, rembg new fins
        if fins and not imgs:
            for fin in fins:
                if has_alpha(fin):
                    continue
                m = re.match(r"^fin-(\d+)\.webp$", fin.name, re.I)
                num = m.group(1) if m else "01"
                img = post_dir / f"img-{num}.webp"
                if not img.exists():
                    shutil.copy2(fin, img)
                    write_img_thumb(post_dir, img)
                rembg_to_webp(img, fin, session)
                write_fin_thumbs(post_dir, fin)
                changed = True
                print(f"  post fin-only {post_dir.name}/{fin.name}")

        # Case B: img-only → rembg to fin
        elif imgs and not fins:
            for i, img in enumerate(imgs, start=1):
                fin = post_dir / f"fin-{i:02d}.webp"
                if fin.exists() and has_alpha(fin):
                    continue
                rembg_to_webp(img, fin, session)
                write_fin_thumbs(post_dir, fin)
                changed = True
                print(f"  post img-only {post_dir.name}/{fin.name}")

        # Case C: fin+img present, maybe missing cutout tag / opaque fin
        else:
            for fin in fins:
                if has_alpha(fin):
                    continue
                # rembg using the fin pixels (subject); keep existing img as corner
                tmp_src = post_dir / f".src-{fin.name}"
                shutil.copy2(fin, tmp_src)
                try:
                    rembg_to_webp(tmp_src, fin, session)
                finally:
                    tmp_src.unlink(missing_ok=True)
                write_fin_thumbs(post_dir, fin)
                changed = True
                print(f"  post rembg-fin {post_dir.name}/{fin.name}")

        if changed or (fins and imgs and "cutout" not in tags):
            # only stamp cutout if we now have a plate fin
            fins2, imgs2 = root_images(post_dir)
            if fins2 and (imgs2 or changed):
                ensure_cutout_tag(post_dir)
                done += 1
            else:
                skipped += 1
        else:
            skipped += 1

    return done, skipped


def process_data_img_ref(session) -> int:
    src_dir = DATA / "img-ref"
    out_dir = DATA / "cutouts"
    if not src_dir.is_dir():
        return 0
    out_dir.mkdir(parents=True, exist_ok=True)
    files = sorted(
        p for p in src_dir.iterdir()
        if p.is_file() and p.suffix.lower() in {".webp", ".png", ".jpg", ".jpeg"}
        and not p.name.startswith(".")
        and "thumbs" not in str(p)
    )
    # only top-level img-ref files
    files = [p for p in files if p.parent == src_dir]
    n = 0
    for i, src in enumerate(files, start=1):
        img_out = out_dir / f"img-{i:02d}.webp"
        fin_out = out_dir / f"fin-{i:02d}.webp"
        if fin_out.exists() and has_alpha(fin_out) and img_out.exists():
            continue
        full = fit(Image.open(src))
        save_webp(full, img_out)
        rembg_to_webp(img_out, fin_out, session)
        n += 1
        print(f"  data cutout {fin_out.name} ← {src.name}")
    return n


def main() -> None:
    session = new_session()
    print("posts…")
    done, skipped = process_posts(session)
    print(f"posts changed≈{done} skipped_or_unchanged≈{skipped}")
    print("data/img-ref…")
    data_n = process_data_img_ref(session)
    print(f"data cutouts made={data_n}")
    print("done")


if __name__ == "__main__":
    main()
