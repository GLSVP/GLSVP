#!/usr/bin/env python3
"""Extrait les balises data-translate d'une ou plusieurs pages HTML vers langue.json."""

from html.parser import HTMLParser
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
LANG_FILE = ROOT / "langue.json"
EXCLUDED_FILES = {"googleef307a398e12bc6d.html"}


class TranslateExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.extracted: dict[str, str] = {}
        self._current_tag: str | None = None
        self._current_key: str | None = None
        self._buffer: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if self._current_key is not None:
            return
        attr_dict = dict(attrs)
        key = attr_dict.get("data-translate")
        if key:
            self._current_tag = tag
            self._current_key = key
            self._buffer = []

    def handle_data(self, data: str) -> None:
        if self._current_key is not None:
            self._buffer.append(data)

    def handle_endtag(self, tag: str) -> None:
        if self._current_key is not None and tag == self._current_tag:
            text = "".join(self._buffer)
            if text.strip():
                self.extracted[self._current_key] = text
            self._current_tag = None
            self._current_key = None
            self._buffer = []


def extract_from_file(html_path: Path) -> dict[str, str]:
    parser = TranslateExtractor()
    parser.feed(html_path.read_text(encoding="utf-8"))
    return parser.extracted


def main() -> None:
    if not LANG_FILE.exists():
        print(f"Erreur : {LANG_FILE.name} introuvable.")
        return

    if len(sys.argv) > 1:
        targets = [Path(arg).resolve() for arg in sys.argv[1:]]
    else:
        targets = sorted(
            p for p in ROOT.rglob("*.html") if p.name not in EXCLUDED_FILES
        )

    extracted_all: dict[str, str] = {}
    for path in targets:
        if not path.exists():
            print(f"Fichier ignoré (introuvable) : {path}")
            continue
        extracted_all.update(extract_from_file(path))

    data = json.loads(LANG_FILE.read_text(encoding="utf-8"))
    fr_dict = data.setdefault("fr", {})

    added_keys = []
    updated_keys = []

    for key, text in extracted_all.items():
        if key not in fr_dict:
            added_keys.append(key)
        elif fr_dict[key] != text:
            updated_keys.append(key)

        fr_dict[key] = text

        # Ajoute la clé dans les autres langues si elle n'existe pas encore
        # (indispensable pour qu'elle soit modifiable via editor.js)
        for lang, lang_dict in data.items():
            if lang != "fr" and isinstance(lang_dict, dict) and key not in lang_dict:
                lang_dict[key] = text

    LANG_FILE.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(f"Terminé : {len(added_keys)} ajoutée(s), {len(updated_keys)} mise(s) à jour.")
    if added_keys:
        print("Nouvelles clés :", ", ".join(added_keys))


if __name__ == "__main__":
    main()
