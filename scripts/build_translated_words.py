"""
Construit la liste de mots d'un theme dans une autre langue a partir de la
liste francaise (assets/data/themes/<theme>/words.json) et d'un fichier de
correspondance scripts/translations/<langue>/<theme>.json :

    {
      "translations": { "<mot francais>": "<traduction>" | null, ... },
      "extra": ["<mot ajoute>", ...]
    }

- null retire un mot trop lie au francais (petanque, cassoulet...) ou qui
  ferait doublon une fois traduit (chouette / hibou -> owl).
- "extra" ajoute des mots propres a la langue cible, pour que le theme garde
  au moins autant de mots que la version francaise.

Ecrit assets/data/themes/<theme>/words.<langue>.json (dedupliquee) et affiche
le bilan par theme. Echoue si un mot francais n'a pas d'entree : une mise a
jour de la liste francaise doit etre repercutee dans la traduction.

Relancer ensuite generate_similarity_data.py --lang <langue> (ou
generate_movie_similarity_data.py --lang <langue> pour les films).

Usage:
    python build_translated_words.py --lang en [--theme general]
"""

import argparse
import json
import os
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
THEMES_DIR = os.path.join(SCRIPT_DIR, "..", "assets", "data", "themes")
TRANSLATIONS_DIR = os.path.join(SCRIPT_DIR, "translations")


def build_theme(theme: str, lang: str) -> bool:
    with open(os.path.join(THEMES_DIR, theme, "words.json"), encoding="utf-8") as f:
        source_words = json.load(f)
    with open(os.path.join(TRANSLATIONS_DIR, lang, f"{theme}.json"), encoding="utf-8") as f:
        mapping = json.load(f)
    translations = mapping["translations"]
    extra = mapping.get("extra", [])

    untranslated = [w for w in source_words if w not in translations]
    stale = [w for w in translations if w not in set(source_words)]
    if untranslated:
        print(f"[{theme}] ERREUR : {len(untranslated)} mot(s) sans traduction : {untranslated}")
    if stale:
        print(f"[{theme}] ATTENTION : traduction(s) de mots absents de la liste francaise : {stale}")

    words, seen, duplicates = [], {}, []
    candidates = [(translations[w], w) for w in source_words if translations.get(w)]
    candidates += [(w, "extra") for w in extra]
    for word, origin in candidates:
        key = word.strip().lower()
        if key in seen:
            duplicates.append(f"{word} ({origin} / {seen[key]})")
            continue
        seen[key] = origin
        words.append(word.strip())

    removed = sum(1 for w in source_words if w in translations and not translations[w])
    out_path = os.path.join(THEMES_DIR, theme, f"words.{lang}.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False, indent=2)

    gap = len(words) - len(source_words)
    print(
        f"[{theme}] fr: {len(source_words)} | retires: {removed} | ajoutes: {len(extra)} | "
        f"doublons ignores: {len(duplicates)} | {lang}: {len(words)} ({gap:+d})"
    )
    if duplicates:
        print(f"[{theme}]   doublons : {', '.join(duplicates)}")
    if gap < 0:
        print(f"[{theme}]   ATTENTION : {-gap} mot(s) de moins qu'en francais")
    return not untranslated


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lang", required=True)
    parser.add_argument("--theme", help="Un seul theme (par defaut : tous ceux traduits)")
    args = parser.parse_args()

    lang_dir = os.path.join(TRANSLATIONS_DIR, args.lang)
    themes = [args.theme] if args.theme else sorted(
        name[:-5] for name in os.listdir(lang_dir) if name.endswith(".json")
    )
    ok = all([build_theme(theme, args.lang) for theme in themes])
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
