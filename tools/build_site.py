"""Подготовка исходников для сайта на MkDocs.

Репозиторий — это и vault, и учебник: markdown лежит в корне и в подпапках.
MkDocs не умеет брать корень репозитория как docs_dir (конфиг должен лежать
рядом, а не внутри), поэтому скрипт собирает зеркало только из нужных файлов
в `.site-src/`. Дальше обычный `mkdocs build` кладёт сайт в `site/`.

Использование:
    python tools/build_site.py          # подготовить .site-src
    python -m mkdocs build             # собрать site/
    python -m mkdocs serve             # локальный предпросмотр
    python tools/build_site.py --serve # подготовить и сразу запустить сервер
"""

from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / ".site-src"

SKIP_DIRS = {
    ".git",
    ".github",
    ".site-src",
    "site",
    "archive",
    "node_modules",
    "__pycache__",
}

COPY_EXT = {
    ".md",
    ".png",
    ".jpg",
    ".jpeg",
    ".svg",
    ".gif",
    ".webp",
    ".ico",
    ".pdf",
    ".css",
    ".js",
}


def should_skip(path: Path) -> bool:
    return any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts)


def main() -> int:
    if DEST.exists():
        shutil.rmtree(DEST)
    DEST.mkdir(parents=True)

    copied = 0
    for src in ROOT.rglob("*"):
        if not src.is_file():
            continue
        if should_skip(src):
            continue
        if src.suffix.lower() not in COPY_EXT:
            continue
        rel = src.relative_to(ROOT)
        dst = DEST / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        if src.suffix.lower() == ".md":
            text = src.read_text(encoding="utf-8")
            # GitHub сам рендерит markdown внутри <details>, MkDocs — только
            # с атрибутом markdown="1" (расширение md_in_html).
            text = text.replace("<details>", '<details markdown="1">')
            dst.write_text(text, encoding="utf-8")
        else:
            shutil.copy2(src, dst)
        copied += 1

    print(f"Подготовлено файлов: {copied} -> {DEST}")

    if "--serve" in sys.argv:
        return subprocess.call([sys.executable, "-m", "mkdocs", "serve"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
