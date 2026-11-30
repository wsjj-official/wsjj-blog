#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 Halo 备份里的「评论区、日志、友链、图库、关于页」等数据导入 Hugo 站点。

输入：tools/extract_halo_db.py 导出的 JSON 目录（默认 E:/hugo/_halo_extract）
输出：
    data/comments.yaml      文章/单页下的历史评论（含回复）
    data/moments.yaml       日志（moments 插件）
    data/friendlinks.yaml   友链（links 插件）
    data/photos.yaml        图库（photos 插件）
    content/about.md        「关于我」的真实正文（Halo 单页，HTML 片段）
    static/upload/*         备份里还留着的本地图片
以及：把 Halo 数据库里已删除/未发布的文章在 content/archives 下标记为 draft。

用法:
    python tools/import_halo_extras.py --src E:/hugo/_halo_extract --attachments "E:/hugo/20261130162259-backup-ocqyfcpt/workdir/attachments/upload"
"""

from __future__ import annotations

import argparse
import json
import pathlib
import shutil
import sys
from collections import defaultdict
from datetime import datetime, timezone, timedelta

ROOT = pathlib.Path(__file__).resolve().parent.parent
CST = timezone(timedelta(hours=8))
sys.path.insert(0, str(ROOT / "tools"))
from halo_snapshot import reconstruct  # noqa: E402


def y(v) -> str:
    return json.dumps(v, ensure_ascii=False)


def load(src: pathlib.Path, name: str):
    p = src / f"{name}.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else []


def local_time(value: str) -> tuple[str, str]:
    """ISO UTC -> (2022-09-06, 2022-09-06 10:47) 北京时间"""
    if not value:
        return "", ""
    try:
        dt = datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(CST)
    except ValueError:
        return value[:10], value[:16]
    return dt.strftime("%Y-%m-%d"), dt.strftime("%Y-%m-%d %H:%M")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default=r"E:\hugo\_halo_extract")
    ap.add_argument("--attachments", default="")
    ap.add_argument("--no-draft-mark", action="store_true")
    args = ap.parse_args()
    src = pathlib.Path(args.src)

    posts = load(src, "posts")
    singlepages = load(src, "singlepages")
    comments = load(src, "comments")
    replies = load(src, "replies")
    moments = load(src, "moments")
    links = load(src, "links")
    linkgroups = load(src, "linkgroups")
    photos = load(src, "photos")
    photogroups = load(src, "photogroups")
    user = (load(src, "user") or [{}])[0].get("spec", {})

    post_slug = {p["metadata"]["name"]: p["spec"].get("slug") for p in posts}
    page_slug = {
        p["metadata"]["name"]: p["spec"].get("slug")
        for p in singlepages
        if not p["spec"].get("deleted")
    }

    # ---------- 评论 ----------
    reply_by_comment = defaultdict(list)
    for r in replies:
        s = r["spec"]
        if s.get("hidden") or not s.get("approved"):
            continue
        reply_by_comment[s.get("commentName")].append(s)

    threads = defaultdict(list)
    for c in comments:
        s = c["spec"]
        ref = s.get("subjectRef") or {}
        if s.get("hidden") or not s.get("approved"):
            continue
        if ref.get("kind") == "Post":
            key = post_slug.get(ref.get("name"))
        elif ref.get("kind") == "SinglePage":
            key = page_slug.get(ref.get("name"))
            key = f"page:{key}" if key else None
        else:
            key = None
        if not key:
            continue
        owner = s.get("owner") or {}
        ann = owner.get("annotations") or {}
        day, stamp = local_time(s.get("creationTime") or "")
        item = {
            "author": owner.get("displayName") or "匿名",
            "avatar": ann.get("avatar") or "",
            "website": ann.get("website") or "",
            "admin": owner.get("kind") == "User",
            "date": day,
            "time": stamp,
            "html": s.get("content") or s.get("raw") or "",
            "replies": [],
        }
        for r in sorted(reply_by_comment.get(c["metadata"]["name"], []), key=lambda x: x.get("creationTime") or ""):
            rowner = r.get("owner") or {}
            rann = rowner.get("annotations") or {}
            rday, rstamp = local_time(r.get("creationTime") or "")
            item["replies"].append(
                {
                    "author": rowner.get("displayName") or "匿名",
                    "avatar": rann.get("avatar") or "",
                    "admin": rowner.get("kind") == "User",
                    "date": rday,
                    "time": rstamp,
                    "html": r.get("content") or r.get("raw") or "",
                }
            )
        threads[key].append(item)

    lines = ["# 由 tools/import_halo_extras.py 生成：Halo 数据库里的历史评论（按文章 slug 分组）", ""]
    total = 0
    for key in sorted(threads, key=lambda k: (-len(threads[k]), k)):
        items = sorted(threads[key], key=lambda x: x["time"])
        total += sum(1 + len(i["replies"]) for i in items)
        lines.append(f"- slug: {y(key)}")
        lines.append(f"  count: {sum(1 + len(i['replies']) for i in items)}")
        lines.append("  items:")
        for it in items:
            lines.append(f"    - author: {y(it['author'])}")
            lines.append(f"      avatar: {y(it['avatar'])}")
            lines.append(f"      website: {y(it['website'])}")
            lines.append(f"      admin: {'true' if it['admin'] else 'false'}")
            lines.append(f"      date: {y(it['date'])}")
            lines.append(f"      time: {y(it['time'])}")
            lines.append(f"      html: {y(it['html'])}")
            if it["replies"]:
                lines.append("      replies:")
                for r in it["replies"]:
                    lines.append(f"        - author: {y(r['author'])}")
                    lines.append(f"          avatar: {y(r['avatar'])}")
                    lines.append(f"          admin: {'true' if r['admin'] else 'false'}")
                    lines.append(f"          date: {y(r['date'])}")
                    lines.append(f"          time: {y(r['time'])}")
                    lines.append(f"          html: {y(r['html'])}")
            else:
                lines.append("      replies: []")
    (ROOT / "data" / "comments.yaml").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"评论：{len(threads)} 个页面 / {total} 条（含回复）")

    # ---------- 日志 ----------
    items = []
    for m in moments:
        s = m["spec"]
        if not s.get("approved") or s.get("visible") not in (None, "PUBLIC"):
            continue
        content = s.get("content") or {}
        html = content.get("html") or content.get("raw") or ""
        day, stamp = local_time(s.get("releaseTime") or "")
        items.append((s.get("releaseTime") or "", day, stamp, html))
    items.sort(reverse=True)
    out = ["# 由 tools/import_halo_extras.py 生成：Halo 日志（moments 插件）", ""]
    for _, day, stamp, html in items:
        out += [f"- date: {y(day)}", f"  time: {y(stamp)}", f"  html: {y(html)}"]
    (ROOT / "data" / "moments.yaml").write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"日志：{len(items)} 条")

    # ---------- 友链 ----------
    groups = {g["metadata"]["name"]: g["spec"] for g in linkgroups}
    order = sorted(groups.items(), key=lambda kv: (kv[1].get("priority") or 0, kv[0]))
    out = ["# 由 tools/import_halo_extras.py 生成：Halo 友链（links 插件）", ""]
    for gname, gspec in order:
        members = [l["spec"] for l in links if (l["spec"].get("groupName") or "") == gname]
        members.sort(key=lambda s: (s.get("priority") or 0, s.get("displayName") or ""))
        if not members:
            continue
        out.append(f"- name: {y(gspec.get('displayName') or gname)}")
        out.append("  links:")
        for l in members:
            out.append(f"    - name: {y((l.get('displayName') or '').strip())}")
            out.append(f"      url: {y((l.get('url') or '').strip())}")
            out.append(f"      logo: {y((l.get('logo') or '').strip())}")
            out.append(f"      description: {y((l.get('description') or '').strip())}")
    (ROOT / "data" / "friendlinks.yaml").write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"友链：{len(links)} 条 / {len(order)} 个分组")

    # ---------- 图库 ----------
    pg = {g["metadata"]["name"]: g["spec"] for g in photogroups}
    out = ["# 由 tools/import_halo_extras.py 生成：Halo 图库（photos 插件）", ""]
    for p in photos:
        s = p["spec"]
        out += [
            f"- name: {y(s.get('displayName') or '')}",
            f"  group: {y(pg.get(s.get('groupName'), {}).get('displayName') or s.get('groupName') or '')}",
            f"  url: {y(s.get('url') or '')}",
            f"  cover: {y(s.get('cover') or '')}",
            f"  description: {y(s.get('description') or '')}",
        ]
    (ROOT / "data" / "photos.yaml").write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"图库：{len(photos)} 张")

    # ---------- 关于页正文 ----------
    snaps = load(src, "snapshots")
    snapmap = {s["metadata"]["name"]: s["spec"] for s in snaps}
    about = [p for p in singlepages if p["spec"].get("slug") == "about" and not p["spec"].get("deleted")]
    if about:
        spec = about[0]["spec"]
        raw = reconstruct(spec.get("releaseSnapshot") or spec.get("headSnapshot"), snapmap, "raw")
        if raw.strip():
            fm = [
                "---",
                f"title: {y(spec.get('title') or '关于')}",
                'url: "/about/"',
                f"description: {y('关于网笙久久的博客与博主。')}",
                "---",
                "",
                "<!-- 正文来自 Halo 数据库里的「关于我」单页（原样保留 HTML） -->",
                "",
                raw.strip(),
                "",
            ]
            (ROOT / "content" / "about.md").write_text("\n".join(fm), encoding="utf-8")
            print(f"关于页：已写入 {len(raw)} 字符（原标题：{spec.get('title')}）")

    # ---------- 已删除/未发布文章 -> draft ----------
    if not args.no_draft_mark:
        live = set()
        for p in posts:
            s = p["spec"]
            if s.get("publish") and not s.get("deleted") and s.get("visible", "PUBLIC") == "PUBLIC":
                live.add(s.get("slug"))
        marked = []
        for f in (ROOT / "content" / "archives").glob("*.md"):
            if f.name.startswith("_"):
                continue
            slug = f.stem
            text = f.read_text(encoding="utf-8")
            is_live = slug in live
            has_draft = "\ndraft: true\n" in text
            if not is_live and not has_draft:
                text = text.replace("---\n", "---\ndraft: true\n", 1) if text.startswith("---\n") else text
                f.write_text(text, encoding="utf-8")
                marked.append(slug)
            elif is_live and has_draft:
                f.write_text(text.replace("draft: true\n", "", 1), encoding="utf-8")
        print(f"未发布/已删除文章：{len(marked)} 篇已标记 draft -> {', '.join(marked) if marked else '无'}")

    # ---------- 本地附件 ----------
    if args.attachments:
        att_dir = pathlib.Path(args.attachments)
        dest = ROOT / "static" / "upload"
        dest.mkdir(parents=True, exist_ok=True)
        copied = []
        for f in att_dir.rglob("*"):
            if not f.is_file():
                continue
            if f.stat().st_size > 20 * 1024 * 1024:
                print(f"跳过过大文件（GitHub 单文件上限 100MB，Pages 也不适合放视频）: {f.name} {f.stat().st_size // 1024 // 1024}MB")
                continue
            target = dest / f.name
            shutil.copy2(f, target)
            copied.append(f.name)
        print(f"本地附件：复制 {len(copied)} 个到 static/upload/ -> {', '.join(copied)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
