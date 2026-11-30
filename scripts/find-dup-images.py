"""Find duplicate images in PulseChain Garden by SHA-256."""
from __future__ import annotations

import hashlib
import json
from collections import defaultdict
from pathlib import Path

GARDEN = Path(__file__).resolve().parents[1]
SKIP = {"node_modules", ".git"}
OUT = GARDEN / "tmp-dup-report.json"


def sha(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> None:
    by_hash: dict[str, list[str]] = defaultdict(list)
    for p in GARDEN.rglob("*"):
        if not p.is_file():
            continue
        if p.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp", ".gif"}:
            continue
        parts = {x.lower() for x in p.parts}
        if parts & SKIP:
            continue
        try:
            by_hash[sha(p)].append(p.relative_to(GARDEN).as_posix())
        except OSError:
            pass

    dups = {h: paths for h, paths in by_hash.items() if len(paths) > 1}
    print(f"unique images: {len(by_hash)}")
    print(f"duplicate groups: {len(dups)}")
    print(f"extra copies: {sum(len(v) - 1 for v in dups.values())}")

    post_dups = []
    bulk_dups = []
    cross = []

    for h, paths in sorted(dups.items(), key=lambda x: -len(x[1])):
        in_content = [p for p in paths if p.startswith("content/")]
        in_data = [p for p in paths if p.startswith("data/")]
        content_posts = sorted(
            {
                p.split("/")[1]
                for p in in_content
                if len(p.split("/")) >= 2
            }
        )
        # drop pure thumb mirrors of a single post (fin + thumbs)
        non_thumb = [p for p in in_content if "/thumbs/" not in p]
        entry = {
            "hash": h[:16],
            "n": len(paths),
            "paths": paths,
            "posts": content_posts,
            "data": in_data,
            "content_non_thumb": non_thumb,
        }
        if len(content_posts) > 1:
            post_dups.append(entry)
        elif len(in_data) > 1 and not in_content:
            bulk_dups.append(entry)
        elif in_data and in_content:
            cross.append(entry)

    print()
    print(f"=== SAME IMAGE IN MULTIPLE POSTS === {len(post_dups)}")
    for e in post_dups:
        print(f"  {e['hash']} x{e['n']} posts={e['posts']}")
        for p in e["content_non_thumb"] + e["data"]:
            print(f"    {p}")

    print()
    print(f"=== DATA-ONLY DUP GROUPS === {len(bulk_dups)}")
    for e in bulk_dups:
        print(f"  {e['hash']} x{e['n']}")
        for p in e["paths"]:
            print(f"    {p}")

    interesting_cross = [e for e in cross if len(e["data"]) > 1]
    print()
    print(f"=== POST MIRRORED TO MULTIPLE DATA FILES === {len(interesting_cross)}")
    for e in interesting_cross[:30]:
        print(f"  {e['hash']} posts={e['posts']}")
        for p in e["data"]:
            print(f"    {p}")

    report = {
        "unique": len(by_hash),
        "dup_groups": len(dups),
        "extra_copies": sum(len(v) - 1 for v in dups.values()),
        "multi_post": [
            {k: e[k] for k in ("hash", "n", "posts", "content_non_thumb", "data")}
            for e in post_dups
        ],
        "data_dups": [
            {k: e[k] for k in ("hash", "n", "paths")} for e in bulk_dups
        ],
        "multi_data_mirror": [
            {k: e[k] for k in ("hash", "posts", "data")} for e in interesting_cross
        ],
    }
    OUT.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"\nwrote {OUT.name}")


if __name__ == "__main__":
    main()
