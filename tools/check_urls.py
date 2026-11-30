#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""对比「旧站 sitemap 里的 URL」与「Hugo 构建产物里的页面 URL」，确认收录地址没有变化。

用法:
    python tools/check_urls.py
    python tools/check_urls.py --sitemap tools/reference/halo_sitemap_urls.txt --public public
"""

from __future__ import annotations

import argparse
import pathlib
import urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent


def load_old(path: pathlib.Path):
    urls = set()
    for line in path.read_text(encoding="utf-8-sig").split():
        line = line.strip().lstrip("\ufeff")
        if not line:
            continue
        p = urllib.parse.unquote(urllib.parse.urlparse(line).path)
        if not p.endswith("/"):
            p += "/"
        urls.add(p)
    return urls


def load_new(pub: pathlib.Path):
    urls = set()
    for f in pub.rglob("index.html"):
        rel = f.parent.relative_to(pub).as_posix()
        urls.add("/" if rel == "." else "/" + rel + "/")
    return urls


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--sitemap", default=str(ROOT / "tools" / "reference" / "halo_sitemap_urls.txt"))
    ap.add_argument("--public", default=str(ROOT / "public"))
    args = ap.parse_args()

    old = load_old(pathlib.Path(args.sitemap))
    new = load_new(pathlib.Path(args.public))
    ok = True

    for label, prefix in (("文章", "/archives/"), ("分类", "/categories/"), ("标签", "/tags/")):
        o = {u for u in old if u.startswith(prefix)}
        n = {u for u in new if u.startswith(prefix)}
        missing = sorted(o - n)
        extra = [u for u in sorted(n - o) if "/page/" not in u or u.endswith("/page/1/") is False]
        print(f"[{label}] 旧站 {len(o)} / 新站 {len(n)} / 缺失 {len(missing)} / 新增 {len(n - o)}")
        for m in missing[:20]:
            print("   缺失:", m)
            ok = False
        # 分页页面的新增属于预期，单独提示
        paged = [u for u in sorted(n - o) if "/page/" in u]
        for u in sorted(set(extra) - set(paged))[:20]:
            print("   新增:", u)
        if paged:
            print(f"   （另有 {len(paged)} 个分页页 /page/N/，旧站也有，只是没写进 sitemap）")

    print("\n结论:", "旧站所有 URL 均已覆盖 ✅" if ok else "存在缺失 URL ❌")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
