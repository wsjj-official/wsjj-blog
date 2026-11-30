#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 Halo 2 备份的 extensions.data 里导出站点内容为普通 JSON（供后续导入 Hugo）。

用法:
    python tools/extract_halo_db.py --src "E:/hugo/20261130162259-backup-ocqyfcpt/extensions.data" --out "E:/hugo/_halo_extract"
"""

from __future__ import annotations

import argparse
import base64
import json
import pathlib
import sys
import time

SEP = b"},{" 

# 只导出真正要用的类型
WANTED = {
    "content.halo.run/posts": "posts",
    "content.halo.run/snapshots": "snapshots",
    "content.halo.run/singlepages": "singlepages",
    "content.halo.run/categories": "categories",
    "content.halo.run/tags": "tags",
    "content.halo.run/comments": "comments",
    "content.halo.run/replies": "replies",
    "moment.halo.run/moments": "moments",
    "core.halo.run/photos": "photos",
    "core.halo.run/photogroups": "photogroups",
    "core.halo.run/links": "links",
    "core.halo.run/linkgroups": "linkgroups",
    "storage.halo.run/attachments": "attachments",
    "settings/system": "settings_system",
    "configmaps/system": "configmap_system",
    "menus/primary": "menu_primary",
    "users/wangshengjj": "user",
}


def kind_of(name: str) -> str:
    parts = [p for p in name.split("/") if p]
    if len(parts) >= 3 and parts[0] == "registry":
        return f"{parts[1]}/{parts[2]}"
    if len(parts) >= 2:
        if parts[0] == "menuitems":
            return "menuitems"
        return f"{parts[0]}/{parts[1]}"
    return name


def iter_extensions(path: pathlib.Path):
    raw = path.read_bytes().strip()
    if raw.startswith(b"["):
        raw = raw[1:]
    if raw.endswith(b"]"):
        raw = raw[:-1]
    parts = raw.split(SEP)
    for i, part in enumerate(parts):
        body = part if i == 0 else b"{" + part
        body = body.rstrip()
        if not body.endswith(b"}"):
            body += b"}"
        try:
            obj = json.loads(body)
        except Exception as exc:  # pragma: no cover
            print("解析失败:", exc, body[:120], file=sys.stderr)
            continue
        yield obj


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    src = pathlib.Path(args.src)
    out = pathlib.Path(args.out)
    out.mkdir(parents=True, exist_ok=True)

    buckets: dict[str, list] = {}
    names: dict[str, str] = {}
    t0 = time.time()
    total = 0
    for obj in iter_extensions(src):
        total += 1
        name = obj.get("name", "")
        k = kind_of(name)
        if k not in WANTED:
            continue
        data = obj.get("data") or ""
        try:
            payload = json.loads(base64.b64decode(data)) if data else {}
        except Exception:
            continue
        key = WANTED[k]
        buckets.setdefault(key, []).append(payload)
        names.setdefault(key, name)

    for k, items in buckets.items():
        (out / f"{k}.json").write_text(
            json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8"
        )
        print(f"{k:16} {len(items):5d} 条")
    print(f"扫描扩展 {total} 个，用时 {time.time() - t0:.1f}s，输出目录 {out}")

    # 打印每类第一条的字段结构，方便核对
    for k, items in buckets.items():
        sample = items[0]
        meta = sample.get("metadata", {})
        spec = sample.get("spec", {})
        print(f"\n== {k} == metadata.keys={sorted(meta)} spec.keys={sorted(spec) if isinstance(spec, dict) else type(spec)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
