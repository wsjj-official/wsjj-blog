#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 Halo 导出的 Markdown 文章转换成 Hugo 内容结构（URL 与原站完全一致）。

用法:
    python tools/import_halo.py --src "E:/hugo/博客所有文章" --dry-run
    python tools/import_halo.py --src "E:/hugo/博客所有文章"

要点:
* 文章 URL 沿用 Halo 的 /archives/<slug>，由 content/archives/<slug>.md 文件名保证。
* 分类/标签的 name/slug 取自 data/categories.yaml、data/tags.yaml（抓自原站）。
  文章 front matter 里的值可能是"名称"，也可能是"slug"，两种都能解析。
* 生成的每个分类/标签页都写了显式 url，保证与原站 /categories/<slug>、/tags/<slug> 一致。
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CST = timezone(timedelta(hours=8))
FM_RE = re.compile(r"^(?:\ufeff)?---\r?\n(.*?)\r?\n---\r?\n?", re.S)


def urlize(name: str) -> str:
    s = name.strip().lower()
    s = re.sub(r"[^\w\u4e00-\u9fff-]+", "-", s)
    s = re.sub(r"-{2,}", "-", s).strip("-")
    return s or "term"


def yaml_str(value: str) -> str:
    return json.dumps(value, ensure_ascii=False)


def _unquote(value: str) -> str:
    value = value.strip()
    if value[:1] == '"':
        try:
            return json.loads(value)
        except Exception:
            return value.strip('"')
    if value[:1] == "'" and value[-1:] == "'":
        return value[1:-1]
    return value


def load_terms(path: Path):
    """-> [(name, slug), ...]"""
    terms, name = [], None
    if not path.exists():
        return terms
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line.startswith("- name:"):
            name = _unquote(line.split("- name:", 1)[1])
        elif line.startswith("slug:") and name is not None:
            terms.append((name, _unquote(line.split("slug:", 1)[1])))
            name = None
    return terms


def parse_front_matter(text: str):
    m = FM_RE.match(text)
    if not m:
        return None, text
    fm_raw, body = m.group(1), text[m.end():]
    data, key = {}, None
    for raw_line in fm_raw.split("\n"):
        line = raw_line.rstrip("\r")
        if not line.strip():
            continue
        if re.match(r"^[A-Za-z_][\w-]*:", line):
            key, _, val = line.partition(":")
            key, val = key.strip(), val.strip()
            data[key] = val if val else []
        elif line.lstrip().startswith("-") and key is not None:
            item = line.lstrip()[1:].strip()
            if item[:1] in ("'", '"') and item[-1:] == item[:1]:
                item = item[1:-1]
            if not isinstance(data.get(key), list):
                data[key] = []
            data[key].append(item)
    return data, body


def parse_date(value: str):
    value = (value or "").strip()
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d %H:%M", "%Y-%m-%d"):
        try:
            return datetime.strptime(value, fmt).replace(tzinfo=CST)
        except ValueError:
            pass
    try:
        dt = datetime.fromisoformat(value)
        return dt if dt.tzinfo else dt.replace(tzinfo=CST)
    except ValueError:
        return None


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True)
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    src = Path(args.src)
    files = sorted(p for p in src.iterdir() if p.suffix.lower() == ".md")

    cat_terms = load_terms(ROOT / "data" / "categories.yaml")
    tag_terms = load_terms(ROOT / "data" / "tags.yaml")

    def make_lookup(terms):
        by_name, by_slug = {}, {}
        for name, slug in terms:
            by_name[name.strip().casefold()] = slug
            by_slug[slug.strip().casefold()] = slug
        return by_name, by_slug

    cat_by_name, cat_by_slug = make_lookup(cat_terms)
    tag_by_name, tag_by_slug = make_lookup(tag_terms)

    cat_counts, tag_counts = {}, {}
    unmatched_cat, unmatched_tag = set(), set()
    problems = []
    slugs_seen = {}
    date_dups = []
    total = 0

    out_dir = ROOT / "content" / "archives"
    if not args.dry_run:
        out_dir.mkdir(parents=True, exist_ok=True)

    def resolve(value, by_name, by_slug, counts, unmatched):
        key = value.strip().casefold()
        slug = by_name.get(key) or by_slug.get(key)
        if slug is None:
            unmatched.add(value)
            slug = urlize(value)
        counts[slug] = counts.get(slug, 0) + 1
        return slug

    name_of = {}
    for kind_terms in (cat_terms, tag_terms):
        for name, slug in kind_terms:
            name_of[slug] = name

    for path in files:
        text = path.read_text(encoding="utf-8-sig")
        fm, body = parse_front_matter(text)
        if fm is None:
            problems.append(f"缺少 front matter: {path.name}")
            continue
        title = (fm.get("title") or path.stem).strip()
        m = re.match(r"^/archives/(.+?)/?$", (fm.get("permalink") or "").strip())
        if not m:
            problems.append(f"permalink 非 /archives/<slug>: {path.name}")
            continue
        slug = m.group(1)
        if slug in slugs_seen:
            problems.append(f"slug 冲突: {slug} <- {slugs_seen[slug]} / {path.name}")
            continue
        slugs_seen[slug] = path.name

        dt = parse_date(fm.get("date") or "")
        if dt is None:
            problems.append(f"日期无法解析: {path.name}")
            continue

        cats = [c.strip() for c in (fm.get("categories") or []) if c.strip()]
        tags = [t.strip() for t in (fm.get("tags") or []) if t.strip()]
        cat_slugs, tag_slugs = [], []
        for c in cats:
            s = resolve(c, cat_by_name, cat_by_slug, cat_counts, unmatched_cat)
            if s not in cat_slugs:
                cat_slugs.append(s)
        for t in tags:
            s = resolve(t, tag_by_name, tag_by_slug, tag_counts, unmatched_tag)
            if s not in tag_slugs:
                tag_slugs.append(s)

        if re.search(r"\{\{[<%]", body):
            problems.append(f"正文含 Hugo shortcode 语法，需要人工确认: {path.name}")

        total += 1
        if args.dry_run:
            continue

        lines = ["---", f"title: {yaml_str(title)}", f"date: {dt.isoformat()}"]
        pid = (fm.get("id") or "").strip()
        if pid:
            lines.append(f"id: {pid}")
        author = (fm.get("auther") or fm.get("author") or "").strip()
        if author:
            lines.append(f"author: {yaml_str(author)}")
        cover = (fm.get("cover") or "").strip()
        if cover:
            lines.append(f"cover: {yaml_str(cover)}")
        excerpt = (fm.get("excerpt") or "").strip()
        if excerpt:
            lines.append(f"description: {yaml_str(excerpt)}")
        # 分类/标签直接写 slug：Hugo 的 term 页面 URL 就是 /<taxonomy>/<term>/，
        # 因此这里写入原站 slug 后，生成的链接与原站 /categories/<slug>、/tags/<slug> 完全一致。
        if cat_slugs:
            lines.append("categories:")
            lines += [f"  - {yaml_str(s)}" for s in cat_slugs]
        if tag_slugs:
            lines.append("tags:")
            lines += [f"  - {yaml_str(s)}" for s in tag_slugs]
        lines.append("---")
        lines.append("")
        out = "\n".join(lines) + body.lstrip("\n")
        if not out.endswith("\n"):
            out += "\n"
        (out_dir / f"{slug}.md").write_text(out, encoding="utf-8")

    # ---- 分类/标签 term 页面：只提供标题（显示名），URL 由 Hugo 按 term 值生成 ----
    def write_terms(kind: str, terms, counts):
        base = ROOT / "content" / kind
        if not args.dry_run:
            base.mkdir(parents=True, exist_ok=True)
            # 清掉上一次生成、但本次不再需要的 term 目录（保留 _index.md）
            wanted = {slug for _, slug in terms}
            for d in base.iterdir():
                if d.is_dir() and d.name not in wanted:
                    for f in d.glob("*"):
                        f.unlink()
                    d.rmdir()
        if args.dry_run:
            return
        for name, slug in terms:
            d = base / slug
            d.mkdir(parents=True, exist_ok=True)
            fm = ["---", f"title: {yaml_str(name)}", "---", ""]
            (d / "_index.md").write_text("\n".join(fm), encoding="utf-8")

    write_terms("categories", cat_terms, cat_counts)
    write_terms("tags", tag_terms, tag_counts)

    # ---- 模板用的数据文件：slug -> 显示名，以及总览列表 ----
    if not args.dry_run:
        for kind, terms in (("category", cat_terms), ("tag", tag_terms)):
            names = ["# 由 tools/import_halo.py 生成：slug -> 原站显示名", ""]
            for name, slug in sorted(terms, key=lambda t: t[1]):
                names.append(f"{yaml_str(slug)}: {yaml_str(name)}")
            (ROOT / "data" / f"{kind}_names.yaml").write_text("\n".join(names) + "\n", encoding="utf-8")

        rows = []
        for kind, terms, counts in (
            ("categories", cat_terms, cat_counts),
            ("tags", tag_terms, tag_counts),
        ):
            for name, slug in terms:
                rows.append((kind, name, slug, counts.get(slug, 0)))
        rows.sort(key=lambda r: (r[0], -r[3], r[1]))
        lines = ["# 由 tools/import_halo.py 生成：分类/标签总览（名称、URL 段、文章数）"]
        lines.append("")
        for kind, name, slug, cnt in rows:
            lines += [
                f"- kind: {yaml_str(kind)}",
                f"  name: {yaml_str(name)}",
                f"  slug: {yaml_str(slug)}",
                f"  count: {cnt}",
            ]
        (ROOT / "data" / "taxonomy_index.yaml").write_text("\n".join(lines) + "\n", encoding="utf-8")

    empty_cat = [s for _, s in cat_terms if cat_counts.get(s, 0) == 0]
    empty_tag = [s for _, s in tag_terms if tag_counts.get(s, 0) == 0]
    print(f"文章 {total} 篇 / 分类页 {len(cat_terms)} 个（有文章 {len(cat_terms) - len(empty_cat)}）/ 标签页 {len(tag_terms)} 个（有文章 {len(tag_terms) - len(empty_tag)}）")
    if unmatched_cat:
        print("分类值未命中映射（已回退 urlize）:", " | ".join(sorted(unmatched_cat)))
    if unmatched_tag:
        print("标签值未命中映射（已回退 urlize）:", " | ".join(sorted(unmatched_tag)))
    if empty_cat:
        print("原站有、本站暂无文章的分类:", " | ".join(empty_cat))
    if empty_tag:
        print("原站有、本站暂无文章的标签:", " | ".join(empty_tag))
    if problems:
        print("---- 注意 ----")
        for p in problems:
            print(" *", p)
    else:
        print("无异常。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
