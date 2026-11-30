#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""复原 Halo snapshot 内容。

Halo 的 snapshot.ContentPatch / RawPatch 有两种形态：
1. 根快照（没有 parentSnapshotName）：字段里直接就是完整正文（Markdown 或 HTML 字符串）；
2. 子快照：字段是 JSON 数组，表示相对父快照的行级补丁，
   [{"type":"INSERT","source":{"position":4,"lines":[]},"target":{"position":4,"lines":[...]}}]
   position 为 1 基行号：INSERT 在 target.position 前插入，DELETE 从 source.position 起删除
   len(source.lines) 行，CHANGE 用 target.lines 替换 source.lines。
"""

from __future__ import annotations

import json


def _apply_patch(lines: list[str], patch: list[dict]) -> list[str]:
    for op in patch:
        kind = op.get("type")
        src = op.get("source") or {}
        tgt = op.get("target") or {}
        if kind == "INSERT":
            pos = max(int(tgt.get("position") or 1) - 1, 0)
            lines[pos:pos] = tgt.get("lines") or []
        elif kind == "DELETE":
            pos = max(int(src.get("position") or 1) - 1, 0)
            del lines[pos:pos + len(src.get("lines") or [])]
        elif kind == "CHANGE":
            pos = max(int(src.get("position") or 1) - 1, 0)
            n = len(src.get("lines") or [])
            lines[pos:pos + n] = tgt.get("lines") or []
    return lines


def _parse_patch(value: str):
    if not value:
        return None
    text = value.lstrip()
    if not text.startswith("["):
        return None
    try:
        patch = json.loads(text)
    except Exception:
        return None
    return patch if isinstance(patch, list) and patch and isinstance(patch[0], dict) else None


def reconstruct(snapshot_name: str, snapshots: dict[str, dict], field: str = "raw") -> str:
    """返回快照链路重放后的正文（field='raw' 取 Markdown，'html' 取渲染后的 HTML）。"""
    chain, cur, seen = [], snapshot_name, set()
    while cur and cur not in seen:
        seen.add(cur)
        snap = snapshots.get(cur)
        if snap is None:
            break
        chain.append(snap)
        cur = snap.get("parentSnapshotName") or ""
    chain.reverse()

    key = "rawPatch" if field == "raw" else "contentPatch"
    lines: list[str] = []
    for snap in chain:
        value = snap.get(key)
        patch = _parse_patch(value)
        if patch is not None:
            lines = _apply_patch(lines, patch)
        elif value:
            lines = value.split("\n")
    return "\n".join(lines)
