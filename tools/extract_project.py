#!/usr/bin/env python3
"""Extract Farty Dog monolithic HTML into modular project structure."""
import base64
import os
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "Farty Dog.html")


def decode_data_uri(uri):
    header, data = uri.split(",", 1)
    return base64.b64decode(data)


def ext_from_uri(uri):
    mime = uri.split(";")[0].split(":")[1]
    return {"image/webp": ".webp", "audio/mpeg": ".mp3"}.get(mime, ".bin")


def write_binary(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data)


def extract_css(content):
    m = re.search(r"<style>\s*(.*?)\s*</style>", content, re.DOTALL)
    css = m.group(1).strip() + "\n"
    path = os.path.join(ROOT, "css", "style.css")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(css)
    return path


def extract_body_html(content):
    body = re.search(r"<body>\s*(.*?)\s*<script>", content, re.DOTALL).group(1).strip()
    logo_uri = re.search(r'<img class="logoImg" src="(data:[^"]+)"', body).group(1)
    logo_path = "assets/images/logo.webp"
    if not os.path.exists(os.path.join(ROOT, logo_path)):
        write_binary(os.path.join(ROOT, logo_path), decode_data_uri(logo_uri))
    body = body.replace(logo_uri, logo_path)
    return body


def extract_theme_images(content):
    script = re.search(r"<script>\s*(.*?)\s*</script>", content, re.DOTALL).group(1)
    theme_paths = {}

    def repl_graveyard(m):
        key = m.group(1)
        uri = m.group(2)
        rel = f"assets/images/graveyard/{key.replace('Image', '').replace('Ball', 'ball').replace('bgSky', 'bg-sky').replace('bgMid', 'bg-mid').replace('bgFore', 'bg-fore')}.webp"
        # normalize names
        name_map = {
            "ballImage": "ball.webp",
            "cheeseBallImage": "cheese-ball.webp",
            "bgSkyImage": "bg-sky.webp",
            "bgMidImage": "bg-mid.webp",
            "bgForeImage": "bg-fore.webp",
            "cheeseImage": "cheese.webp",
            "pupImage": "pup.webp",
            "hoopImage": "hoop.webp",
        }
        fname = name_map.get(key, key + ext_from_uri(uri))
        rel = f"assets/images/graveyard/{fname}"
        write_binary(os.path.join(ROOT, rel), decode_data_uri(uri))
        theme_paths[("graveyard", key)] = rel
        return f'{key}: "{rel}",'

    graveyard_block = re.search(r"graveyard:\s*\{(.*?)\n\s*\},\s*\nsuburb:", script, re.DOTALL).group(1)
    for m in re.finditer(r"(ballImage|cheeseBallImage|bgSkyImage|bgMidImage|bgForeImage|cheeseImage|pupImage|hoopImage):\s*\"(data:[^\"]+)\"", graveyard_block):
        repl_graveyard(m)

    suburb_block = re.search(r"suburb:\s*\{(.*?)\n\s*\}\s*\};", script, re.DOTALL).group(1)
    suburb_map = {"bgSkyImage": "bg-sky.webp", "bgMidImage": "bg-mid.webp", "bgForeImage": "bg-fore.webp"}
    for m in re.finditer(r"(bgSkyImage|bgMidImage|bgForeImage):\s*\"(data:[^\"]+)\"", suburb_block):
        key, uri = m.group(1), m.group(2)
        rel = f"assets/images/suburb/{suburb_map[key]}"
        write_binary(os.path.join(ROOT, rel), decode_data_uri(uri))
        theme_paths[("suburb", key)] = rel

    return theme_paths


def build_themes_js():
    return '''/* ============================================================
   ===  RESKIN HERE — everything visual lives in THEME  =======
   Swap colors, or drop in your own art via image URLs.
   ballImage: square PNG w/ transparent background (min 128px)
   ============================================================ */
/* ============================================================
   ===  LEVELS — each entry is a full reskin  =================
   The app selects a level via URL: index.html?level=graveyard
   Add a new level = add a new entry. Game code never changes.
   ============================================================ */
const THEMES = {
graveyard: {
  ballImage: "assets/images/graveyard/ball.webp",
  cheeseBallImage: "assets/images/graveyard/cheese-ball.webp",
  bgTop:     "#12061f",
  bgBottom:  "#2c0f4e",
  bgSkyImage: "assets/images/graveyard/bg-sky.webp",
  bgMidImage: "assets/images/graveyard/bg-mid.webp",
  bgForeImage: "assets/images/graveyard/bg-fore.webp",
  skyline:   "rgba(255,255,255,.05)",
  stars:     "rgba(255,255,255,.35)",
  rim:       "#ff5c2b",
  rimLight:  "#ffa06b",
  rimDark:   "#a83a12",
  rimGlow:   "rgba(255,92,43,.45)",
  ballFill:  "#ff8a3d",
  ballSeam:  "#4a1f08",
  scoreText: "#ffffff",
  popupSwish:"#ffd166",
  popupNice: "#9be7ff",
  fartCore:  "rgba(182,242,122,.85)",
  fartEdge:  "rgba(104,200,60,0)",
  treatBase: "#e8d5ae",
  treatLight:"#fdf3dc",
  treatDark: "#b8934f",
  cheeseImage: "assets/images/graveyard/cheese.webp",
  pupImage: "assets/images/graveyard/pup.webp",
  hoopImage: "assets/images/graveyard/hoop.webp",
  hoopRatio: 1.271,
  midFrac: 0.74, foreFrac: 0.20,
},
suburb: {
  bgSkyImage: "assets/images/suburb/bg-sky.webp",
  bgMidImage: "assets/images/suburb/bg-mid.webp",
  bgForeImage: "assets/images/suburb/bg-fore.webp",
  bgTop: "#57aef0", bgBottom: "#8fd0fa",
  midFrac: 0.42, foreFrac: 0.22,
}
};
'''


def extract_audio(content):
    script = re.search(r"<script>\s*(.*?)\s*</script>", content, re.DOTALL).group(1)

    # TAP_FART_BUNDLES
    bundles = {}
    for folder in ("folder1", "folder2"):
        block = re.search(rf"{folder}:\s*\[(.*?)\],", script, re.DOTALL).group(1)
        uris = re.findall(r'"(data:audio[^"]+)"', block)
        paths = []
        for i, uri in enumerate(uris):
            rel = f"assets/audio/farts/{folder}/{i}.mp3"
            write_binary(os.path.join(ROOT, rel), decode_data_uri(uri))
            paths.append(rel)
        bundles[folder] = paths

    cheese_m = re.search(r'const CHEESE_FART_SRC = "(data:audio[^"]+)"', script)
    cheese_rel = "assets/audio/farts/cheese.mp3"
    write_binary(os.path.join(ROOT, cheese_rel), decode_data_uri(cheese_m.group(1)))

    sfx = {}
    sfx_block = re.search(r"const SFX_SRC = \{(.*?)\};", script, re.DOTALL).group(1)
    for m in re.finditer(r'(\w+):\s*"(data:audio[^"]+)"', sfx_block):
        key, uri = m.group(1), m.group(2)
        rel = f"assets/audio/sfx/{key}.mp3"
        write_binary(os.path.join(ROOT, rel), decode_data_uri(uri))
        sfx[key] = rel

    return bundles, cheese_rel, sfx


def build_audio_assets_js(bundles, cheese_rel, sfx):
    def arr(items):
        return "[\n    " + ",\n    ".join(f'"{p}"' for p in items) + "\n  ]"

    sfx_lines = ",\n  ".join(f'{k}: "{v}"' for k, v in sfx.items())
    return f'''const TAP_FART_BUNDLES = {{
  folder1: {arr(bundles["folder1"])},
  folder2: {arr(bundles["folder2"])},
}};
let TAP_BUNDLE = "folder2";
const CHEESE_FART_SRC = "{cheese_rel}";
const SFX_SRC = {{
  {sfx_lines}
}};
'''


def js_slice(lines, start, end):
    return "\n".join(lines[start - 1 : end]) + "\n"


def write_js(rel_path, content, header=""):
    path = os.path.join(ROOT, rel_path)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        if header:
            f.write(header + "\n")
        f.write(content)


def patch_audio_loader(audio_js):
    audio_js = audio_js.replace(
        "function b64ToBuf(uri) {\n  const raw = atob(uri.split(\",\")[1]);\n  const arr = new Uint8Array(raw.length);\n  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);\n  return arr.buffer;\n}",
        "function fetchAudioBuf(url) {\n  return fetch(url).then(r => r.arrayBuffer());\n}",
    )
    audio_js = audio_js.replace(
        "AC.decodeAudioData(b64ToBuf(",
        "fetchAudioBuf(",
    )
    audio_js = audio_js.replace(
        "for (const src of TAP_FART_BUNDLES[bn]) fetchAudioBuf(src)).then(b => fartBufs[bn].push(b)).catch(()=>{});",
        "for (const src of TAP_FART_BUNDLES[bn]) fetchAudioBuf(src).then(buf => AC.decodeAudioData(buf)).then(b => fartBufs[bn].push(b)).catch(()=>{});",
    )
    audio_js = audio_js.replace(
        "fetchAudioBuf(CHEESE_FART_SRC)).then(b => cheeseBuf = b).catch(()=>{});",
        "fetchAudioBuf(CHEESE_FART_SRC).then(buf => AC.decodeAudioData(buf)).then(b => cheeseBuf = b).catch(()=>{});",
    )
    audio_js = audio_js.replace(
        "fetchAudioBuf(SFX_SRC[k])).then(b => sfxBufs[k] = b).catch(()=>{});",
        "fetchAudioBuf(SFX_SRC[k]).then(buf => AC.decodeAudioData(buf)).then(b => sfxBufs[k] = b).catch(()=>{});",
    )
    return audio_js


def build_index_html(body_html):
    scripts = [
        "js/managers/themes.js",
        "js/core/config.js",
        "js/managers/trio.js",
        "js/core/canvas.js",
        "js/managers/level.js",
        "js/core/state.js",
        "js/entities/world.js",
        "js/managers/audio-assets.js",
        "js/managers/audio.js",
        "js/managers/music.js",
        "js/ui/game-flow.js",
        "js/ui/input.js",
        "js/ui/controls.js",
        "js/systems/update.js",
        "js/systems/render.js",
        "js/core/loop.js",
    ]
    script_tags = "\n".join(f'  <script src="{s}"></script>' for s in scripts)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>Farty Dog</title>
<link rel="stylesheet" href="css/style.css">
</head>
<body>
{body_html}
{script_tags}
</body>
</html>
'''


def main():
    with open(SRC, "r", encoding="utf-8") as f:
        content = f.read()

    extract_css(content)
    body_html = extract_body_html(content)
    extract_theme_images(content)
    bundles, cheese_rel, sfx = extract_audio(content)

    write_js("js/managers/themes.js", build_themes_js())
    write_js("js/managers/audio-assets.js", build_audio_assets_js(bundles, cheese_rel, sfx))

    script = re.search(r"<script>\s*(.*?)\s*</script>", content, re.DOTALL).group(1)
    lines = script.split("\n")

    write_js("js/core/config.js", js_slice(lines, 50, 52), "/* Level selection — runs after themes.js */")
    write_js("js/managers/trio.js", js_slice(lines, 54, 77))
    write_js("js/core/canvas.js", js_slice(lines, 79, 108))
    write_js("js/managers/level.js", js_slice(lines, 110, 139))
    write_js("js/core/state.js", js_slice(lines, 141, 161))
    write_js("js/entities/world.js", js_slice(lines, 163, 241))
    write_js("js/ui/game-flow.js", js_slice(lines, 243, 275))
    write_js("js/managers/audio.js", patch_audio_loader(js_slice(lines, 305, 387)))
    write_js("js/managers/music.js", js_slice(lines, 389, 423))
    write_js("js/ui/input.js", js_slice(lines, 425, 442))
    write_js("js/ui/controls.js", js_slice(lines, 444, 563))
    write_js("js/systems/update.js", js_slice(lines, 566, 758))
    write_js("js/systems/render.js", js_slice(lines, 760, 996))
    write_js("js/core/loop.js", js_slice(lines, 998, 1012))

    # Music paths -> assets/music/
    music_dir = os.path.join(ROOT, "assets", "music")
    os.makedirs(music_dir, exist_ok=True)
    old_music = os.path.join(ROOT, "music")
    if os.path.isdir(old_music):
        for name in os.listdir(old_music):
            shutil.copy2(os.path.join(old_music, name), os.path.join(music_dir, name))

    music_js_path = os.path.join(ROOT, "js/managers/music.js")
    with open(music_js_path, "r", encoding="utf-8") as f:
        music_js = f.read()
    music_js = music_js.replace('"music/track1.mp3"', '"assets/music/track1.mp3"')
    music_js = music_js.replace('"music/track2.mp3"', '"assets/music/track2.mp3"')
    with open(music_js_path, "w", encoding="utf-8") as f:
        f.write(music_js)

    index_path = os.path.join(ROOT, "index.html")
    with open(index_path, "w", encoding="utf-8") as f:
        f.write(build_index_html(body_html))

    print("Extraction complete.")
    print(f"  index.html")
    print(f"  css/style.css")
    print(f"  js/ ({len(os.listdir(os.path.join(ROOT, 'js')))} top-level dirs)")
    print(f"  assets/")


if __name__ == "__main__":
    main()
