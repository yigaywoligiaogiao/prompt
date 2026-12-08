#!/usr/bin/env python3
"""Convert apimodels/muse-video-prompts data/prompts.json (CC-BY-4.0, 205 entries)
into prompt-library prisma/seed-data.json work entries (modelSlug=muse).

Usage (from repo root):  python3 scripts/convert-muse-video-prompts.py
Idempotent: existing work-muse-* entries are replaced, other works kept.

Rules (documented, no content invented):
- id: work-muse-<MVxxx>; type VIDEO; status PUBLISHED; isFeatured False
- promptZh/promptEn: full original text goes in the field matching its
  language (Chinese/Japanese -> promptZh, English -> promptEn); the other
  field gets the title in that language so the toggle is never blank.
  The "负面提示词" and "用法" sections are stripped from the main prompt
  and negative goes to negativePrompt when a clear header is found.
- breakdown: only sections actually found in the text (line headers like
  人物：/场景：/风格：/运镜：/光线：/机位：), mapped to
  主体/场景/风格/运镜/光线/镜头; empty list when the text is free prose.
- media: video_url/poster_url when present (110/205); otherwise the scene
  placeholder SVG, same as the existing seed works use.
- daysAgo: (2026-12-08 - date).days; sourceNote carries author + original X
  post URL for CC-BY-4.0 attribution.
- scene/style: mapped to the site's existing 6 scenes / 8 styles; the
  original category is always kept as a tag, so no information is lost.
"""
import json, re, sys
from datetime import date
from collections import Counter

import os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data", "muse-video-prompts", "prompts.json")
DST = os.path.join(ROOT, "prisma", "seed-data.json")
REF_DATE = date(2026, 12, 8)

CAT_MAP = {
    "男友 POV": ("character", "film-retro"),
    "多镜头卡点（参考图模板）": ("character", "cinematic"),
    "自拍 / Vlog": ("character", "film-retro"),
    "古风 / 历史": ("guofeng", "ink-chinese"),
    "舞蹈": ("character", "cinematic"),
    "奇幻 / 动画 CG": ("character", "pixar-3d"),
    "时尚人像": ("character", "minimal-commercial"),
    "一句话 / 对话式": ("short-drama", "cinematic"),
    "长视频 / 多段脚本": ("short-drama", "cinematic"),
    "纪实 / 风光": ("architecture", "cinematic"),
    "转场 / 变装": ("short-drama", "cinematic"),
    "电影感 / 剧情": ("short-drama", "cinematic"),
    "ASMR": ("ad-creative", "film-retro"),
}
SCENE_COVER = {
    "ecommerce": "/placeholders/scene-ecommerce.svg",
    "guofeng": "/placeholders/scene-guofeng.svg",
    "character": "/placeholders/scene-character.svg",
    "short-drama": "/placeholders/scene-short-drama.svg",
    "ad-creative": "/placeholders/scene-ad-creative.svg",
    "architecture": "/placeholders/scene-architecture.svg",
}
SECTION_TO_BREAKDOWN = {
    "人物": "主体", "场景": "场景", "风格": "风格",
    "运镜": "运镜", "光线": "光线", "机位": "镜头", "镜头": "镜头",
}
ASPECT_SIZE = {"9:16": (540, 960), "16:9": (960, 540), "4:3": (720, 540), "3:4": (540, 720), "1:1": (720, 720)}

def clean(s):
    return re.sub(r"\s+", " ", s.replace("**", "").strip())

def split_sections(text):
    """Split on line-start headers like '人物：' or '**人物：**'."""
    parts = re.split(r"(?m)^\s*\*?\*?(人物|场景|道具|分镜|运镜|风格|音频|参数|负面提示词|用法|机位|光线|镜头|画面|台词|角色|背景)[：:]\*?\*?\s*", text)
    # re.split with group: [pre, h1, body1, h2, body2, ...]
    sections = {}
    if len(parts) > 1:
        for i in range(1, len(parts), 2):
            h = parts[i]
            body = parts[i + 1] if i + 1 < len(parts) else ""
            if h not in sections:
                sections[h] = body.strip()
    return sections

def convert(x):
    scene, style = CAT_MAP.get(x["category_zh"], ("character", "cinematic"))
    text = x["text"]
    sections = split_sections(text)
    negative = None
    if "负面提示词" in sections:
        negative = clean(sections["负面提示词"])[:800] or None
    # main prompt: strip negative + usage sections (keep the rest verbatim)
    main = text
    for h in ("负面提示词", "用法"):
        if h in sections:
            main = main.split(h, 1)[0]
    main = re.sub(r"\s*\*+\s*$", "", main.strip())
    # breakdown from real sections only
    breakdown = []
    for h, cat in SECTION_TO_BREAKDOWN.items():
        if h in sections and sections[h]:
            t = clean(sections[h])
            if len(t) > 8:
                breakdown.append({"category": cat, "text": t[:180], "note": f"来自原文「{h}」分段"})
        if len(breakdown) >= 6:
            break
    # size
    w = hgt = None
    if x.get("video_url"):
        m = re.search(r"/(\d+)x(\d+)/", x["video_url"])
        if m:
            w, hgt = int(m.group(1)), int(m.group(2))
    aspect = x.get("aspect")
    if not (w and hgt):
        if aspect in ASPECT_SIZE:
            w, hgt = ASPECT_SIZE[aspect]
        else:
            w, hgt = 540, 960
            aspect = "9:16"
    if not aspect:
        aspect = "9:16" if hgt > w else "16:9"
    if x.get("video_url"):
        media, cover, preview = x["video_url"], x.get("poster_url") or x["video_url"], x["video_url"]
    else:
        media = cover = SCENE_COVER[scene]
        preview = None
    lang = x.get("language") or "Chinese"
    if lang.startswith("English"):
        prompt_en, prompt_zh = main, x["title_zh"]
    elif lang.startswith("Chinese"):
        prompt_zh, prompt_en = main, x["title_en"]
    else:  # Japanese / Chinese + English: keep original in promptZh, title in promptEn
        prompt_zh, prompt_en = main, x["title_en"]
    d = date.fromisoformat(x["date"])
    days_ago = max(1, (REF_DATE - d).days)
    seconds = x.get("seconds")
    duration = float(seconds) if isinstance(seconds, (int, float)) else 10.0
    params = {"比例": aspect, "时长": f"{duration:g}s", "模型": "Muse Video", "来源编号": x["id"]}
    if "30fps" in text:
        params["帧率"] = "30fps"
    tags = [x["category_zh"], "Muse Video", aspect]
    if lang != "Chinese":
        tags.append(lang)
    notes = x.get("usage_note") or x.get("structure") or None
    if notes:
        notes = f"原文结构：{notes}" if x.get("structure") and not x.get("usage_note") else notes
    return {
        "id": f"work-muse-{x['id']}",
        "title": x["title_zh"],
        "type": "VIDEO",
        "status": "PUBLISHED",
        "isFeatured": False,
        "mediaUrl": media,
        "coverUrl": cover,
        "previewUrl": preview,
        "width": w,
        "height": hgt,
        "aspectRatio": aspect,
        "duration": duration,
        "modelSlug": "muse",
        "modelVersion": "Muse Video",
        "promptZh": prompt_zh,
        "promptEn": prompt_en,
        "negativePrompt": negative,
        "breakdown": breakdown,
        "params": params,
        "notes": notes,
        "sourceNote": f"来源：apimodels/muse-video-prompts（CC-BY-4.0），作者 {x['author']}，原帖：{x['url']}",
        "daysAgo": days_ago,
        "sceneSlug": scene,
        "styleSlug": style,
        "tags": tags,
        "viewCount": 0,
        "favoriteCount": 0,
        "copyCount": 0,
    }

def main():
    src = json.load(open(SRC))
    existing = [w for w in json.load(open(DST)) if not w["id"].startswith("work-muse-")]
    converted = [convert(x) for x in src]
    assert len(converted) == 205, len(converted)
    assert len({c["id"] for c in converted}) == 205
    assert all(c["promptZh"] and c["title"] and c["modelSlug"] == "muse" for c in converted)
    assert all(c["sceneSlug"] and c["styleSlug"] for c in converted)
    out = existing + converted
    json.dump(out, open(DST, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"total works: {len(out)} (kept {len(existing)} + muse {len(converted)})")
    print("scenes:", Counter(c["sceneSlug"] for c in converted))
    print("styles:", Counter(c["styleSlug"] for c in converted))
    print("with video:", sum(1 for c in converted if c["previewUrl"]))
    print("with negative:", sum(1 for c in converted if c["negativePrompt"]))
    print("with breakdown:", sum(1 for c in converted if c["breakdown"]))
    print("daysAgo range:", min(c["daysAgo"] for c in converted), max(c["daysAgo"] for c in converted))
    print("sample guofeng ids:", [c["id"] for c in converted if c["sceneSlug"] == "guofeng"][:8])

if __name__ == "__main__":
    main()
