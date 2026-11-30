#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把网易云歌单抓成一份「本站歌单快照」：static/music/playlist.json

这样前台就不用再请求 Meging 接口了（音频仍然只能从网易云 CDN 拉，除非你自己托管 mp3）。
用法:
    python tools/gen_music_playlist.py                 # 默认用 8043180114
    python tools/gen_music_playlist.py --id 1234567
    python tools/gen_music_playlist.py --cover none    # 不写封面（封面也来自外站）
"""

from __future__ import annotations

import argparse
import json
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
API = "https://api.injahow.cn/meting/?server=netease&type=playlist&id={id}"
OUTER = "https://music.163.com/song/media/outer/url?id={song}.mp3"
UA = {"User-Agent": "Mozilla/5.0 (compatible; dsh-bench)"}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--id", default="8043180114")
    ap.add_argument("--cover", default="meting", choices=["meting", "none"])
    ap.add_argument("--out", default=str(ROOT / "static" / "music" / "playlist.json"))
    args = ap.parse_args()

    url = API.format(id=args.id)
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        raw = json.loads(r.read().decode("utf-8"))

    tracks = []
    for item in raw:
        name = item.get("name") or item.get("title") or ""
        artist = item.get("artist") or item.get("author") or ""
        pic = item.get("cover") or item.get("pic") or ""
        link = item.get("url") or ""
        m = re.search(r"[?&]id=(\d+)", link)
        song = m.group(1) if m else ""
        if not song:
            continue
        tracks.append(
            {
                "name": name,
                "artist": artist,
                "url": OUTER.format(song=song),
                "cover": pic if args.cover == "meting" else "",
            }
        )

    out = pathlib.Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    payload = {"playlistId": args.id, "count": len(tracks), "tracks": tracks}
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(tracks)} 首 -> {out}")
    print("启用方式：hugo.toml 里 [params.music] playlist = 'music/playlist.json'")
    return 0


if __name__ == "__main__":
    sys.exit(main())
