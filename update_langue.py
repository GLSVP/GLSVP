#!/usr/bin/env python3
"""Fusionne un fichier source (patch_langue.json) dans langue.json."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LANG_FILE = ROOT / "langue.json"
SOURCE_FILE = ROOT / "patch_langue.json"


def main() -> None:
    if not SOURCE_FILE.exists():
        print(f"Erreur : le fichier source '{SOURCE_FILE.name}' est introuvable à la racine.")
        return

    data = json.loads(LANG_FILE.read_text(encoding="utf-8"))
    updates = json.loads(SOURCE_FILE.read_text(encoding="utf-8"))
    count = 0

    for lang, entries in updates.items():
        if lang in data and isinstance(entries, dict):
            data[lang].update(entries)
            count += len(entries)
        else:
            print(f"Ignoré : langue '{lang}' absente de {LANG_FILE.name}.")

    LANG_FILE.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"OK : {count} traductions fusionnées depuis {SOURCE_FILE.name} vers {LANG_FILE.name}.")


if __name__ == "__main__":
    main()
