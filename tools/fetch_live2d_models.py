#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 Live2D 模型下载到本站 static/live2d/models/，做成「本站文件」而不是依赖外部接口。

模型来自 fghrsh/live2d_api（和旧站 apiPath 指向的是同一套数据），结构保持一致：
    models/model_list.json
    models/model/<模型>/index.json
    models/model/<模型>/textures.cache
    models/model/<模型>/model.moc + textures/*.png ...

用法:
    python tools/fetch_live2d_models.py                     # 默认下载 Pio + 4 个小模型
    python tools/fetch_live2d_models.py --models "Potion-Maker/Pio" "Potion-Maker/Tia"
    python tools/fetch_live2d_models.py --list              # 只看有哪些模型和体积
"""

from __future__ import annotations

import argparse
import json
import pathlib
import sys
import time
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEST = ROOT / "static" / "live2d" / "models"
REPO = "fghrsh/live2d_api"
BRANCH = "master"
JSdelivr = f"https://cdn.jsdelivr.net/gh/{REPO}@{BRANCH}/"
RAW = f"https://raw.githubusercontent.com/{REPO}/{BRANCH}/"

DEFAULT_MODELS = [
    "Potion-Maker/Pio",
    "bilibili-live/22",
    "bilibili-live/33",
    "KantaiCollection/murakumo",
    "ShizukuTalk/shizuku-48",
]

UA = {"User-Agent": "Mozilla/5.0 (compatible; dsh-bench)"}


def api(url: str):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def fetch(path: str) -> bytes:
    last = None
    for base in (JSdelivr, RAW):
        for attempt in range(3):
            try:
                req = urllib.request.Request(base + urllib.parse.quote(path), headers=UA)
                with urllib.request.urlopen(req, timeout=120) as r:
                    return r.read()
            except Exception as exc:  # noqa: BLE001
                last = exc
                time.sleep(1 + attempt)
    raise RuntimeError(f"下载失败 {path}: {last}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--models", nargs="*", default=None)
    ap.add_argument("--list", action="store_true")
    args = ap.parse_args()

    tree = api(f"https://api.github.com/repos/{REPO}/git/trees/{BRANCH}?recursive=1")
    blobs = [t for t in tree["tree"] if t["type"] == "blob"]

    model_list = json.loads(fetch("model_list.json").decode("utf-8"))
    models = model_list["models"]

    sizes = {}
    for name in models:
        if isinstance(name, list):
            total = sum(
                sum(b["size"] for b in blobs if b["path"].startswith(f"model/{m}/"))
                for m in name
            )
            label = f"[{', '.join(name)}]"
        else:
            total = sum(b["size"] for b in blobs if b["path"].startswith(f"model/{name}/"))
            label = name
        sizes[label] = total

    if args.list:
        print("可用模型（fghrsh/live2d_api）：")
        for label, size in sizes.items():
            print(f"  {label:60s} {size / 1024 / 1024:6.1f} MB")
        return 0

    wanted = args.models if args.models else DEFAULT_MODELS
    wanted = [w for w in wanted if w in models]
    if not wanted:
        print("没有匹配到模型，用 --list 看看有哪些", file=sys.stderr)
        return 1

    DEST.mkdir(parents=True, exist_ok=True)
    total_files = 0
    total_bytes = 0
    for name in wanted:
        files = [b for b in blobs if b["path"].startswith(f"model/{name}/")]
        print(f"→ {name}：{len(files)} 个文件 / {sum(f['size'] for f in files) / 1024 / 1024:.1f} MB")
        for b in files:
            rel = b["path"]  # model/<name>/...
            target = DEST / rel
            if target.exists() and target.stat().st_size == b["size"]:
                continue
            target.parent.mkdir(parents=True, exist_ok=True)
            data = fetch(rel)
            target.write_bytes(data)
            total_files += 1
            total_bytes += len(data)
        print(f"   已同步 {name}")

    # 生成只包含本站模型的 model_list.json（顺序决定 modelId）
    indices = [i for i, m in enumerate(models) if m in wanted]
    local_list = {
        "models": [models[i] for i in indices],
        "messages": [model_list["messages"][i] for i in indices],
    }
    (DEST / "model_list.json").write_text(
        json.dumps(local_list, ensure_ascii=False, indent=4), encoding="utf-8"
    )
    print(f"\n新下载 {total_files} 个文件 / {total_bytes / 1024 / 1024:.1f} MB")
    print("model_list.json 顺序：")
    for i, (m, msg) in enumerate(zip(local_list["models"], local_list["messages"])):
        print(f"  modelId {i}: {m} —— {msg}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
