"""
Script one-shot : ajoute au theme "films" une liste choisie de grands succes
du box-office mondial (et de sorties recentes tres attendues), absents de la
selection automatique de fetch_movies_tmdb.py.

Comme fetch_french_movies_tmdb.py, chaque titre est recherche sur TMDb (titre
+ annee, pour eviter les homonymes), regroupe par licence (un James Bond ou un
Fast & Furious = une seule entree), puis FUSIONNE dans
scripts/raw_movies_tmdb.json. La liste francaise
(assets/data/themes/films/words.json) est reecrite, et le titre anglais de
chaque nouvelle licence est ajoute a scripts/translations/en/films.json.

Une licence deja presente (meme nom) n'est pas dupliquee : dedupe_by_title
garde la plus connue.

Usage:
    python fetch_extra_movies_tmdb.py
    puis : python build_translated_words.py --lang en --theme films
           python generate_movie_similarity_data.py
           python generate_movie_similarity_data.py --lang en
"""

import json
import os

from movie_licences import canonicalize_licence, dedupe_by_title, merge_licence
from tmdb_client import get_movie_details, search_movie

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
RAW_PATH = os.path.join(SCRIPT_DIR, "raw_movies_tmdb.json")
WORDS_OUTPUT = os.path.join(SCRIPT_DIR, "..", "assets", "data", "themes", "films", "words.json")
EN_TRANSLATIONS = os.path.join(SCRIPT_DIR, "translations", "en", "films.json")

# (titre recherche, annee de sortie, nom anglais de la licence dans le jeu)
CANDIDATE_TITLES = [
    ("The Odyssey", 2026, "The Odyssey"),
    ("Barbie", 2023, "Barbie"),
    ("Oppenheimer", 2023, "Oppenheimer"),
    ("Top Gun: Maverick", 2022, "Top Gun"),
    ("Furious 7", 2015, "Fast & Furious"),
    ("Mission: Impossible - Fallout", 2018, "Mission: Impossible"),
    ("Skyfall", 2012, "James Bond"),
    ("Transformers", 2007, "Transformers"),
    ("Despicable Me", 2010, "Despicable Me"),
    ("Dune", 2021, "Dune"),
    ("Raiders of the Lost Ark", 1981, "Indiana Jones"),
    ("Jaws", 1975, "Jaws"),
    ("E.T. the Extra-Terrestrial", 1982, "E.T."),
    ("Ghostbusters", 1984, "Ghostbusters"),
    ("The Terminator", 1984, "Terminator"),
    ("Rocky", 1976, "Rocky"),
    ("Moana", 2016, "Moana"),
    ("Kung Fu Panda", 2008, "Kung Fu Panda"),
    ("Ice Age", 2002, "Ice Age"),
    ("Aladdin", 1992, "Aladdin"),
    ("Beauty and the Beast", 1991, "Beauty and the Beast"),
    ("Jumanji", 1995, "Jumanji"),
    ("Men in Black", 1997, "Men in Black"),
    ("Home Alone", 1990, "Home Alone"),
    ("The Super Mario Bros. Movie", 2023, "Super Mario Bros."),
    ("Wicked", 2024, "Wicked"),
    ("How to Train Your Dragon", 2010, "How to Train Your Dragon"),
    ("Twilight", 2008, "Twilight"),
    ("Lilo & Stitch", 2002, "Lilo & Stitch"),
]


def main():
    with open(RAW_PATH, "r", encoding="utf-8") as f:
        existing = json.load(f)
    existing_titles = {licence["title"].strip().lower() for licence in existing}

    movies_by_licence = {}
    english_by_licence = {}
    not_found = []
    for query, year, english_title in CANDIDATE_TITLES:
        movie_id = search_movie(query, year)
        if movie_id is None:
            not_found.append(f"{query} ({year})")
            continue
        details = get_movie_details(movie_id)
        details["licence_key"], details["licence_name"] = canonicalize_licence(
            details["licence_key"], details["licence_name"]
        )
        movies_by_licence.setdefault(details["licence_key"], []).append(details)
        english_by_licence.setdefault(details["licence_key"], english_title)
        print(
            f"  {query} ({year}) -> '{details['title']}' sorti le {details['release_date']}, "
            f"{details['vote_count']} votes, licence '{details['licence_name']}'"
        )

    if not_found:
        print(f"Introuvables sur TMDb : {', '.join(not_found)}")

    new_licences = []
    translations_to_add = {}
    for licence_key, movies in movies_by_licence.items():
        licence = merge_licence(movies)
        if licence["title"].strip().lower() in existing_titles:
            print(f"  deja present, ignore : {licence['title']}")
            continue
        new_licences.append(licence)
        translations_to_add[licence["title"]] = english_by_licence[licence_key]

    combined = dedupe_by_title(existing + new_licences)
    with open(RAW_PATH, "w", encoding="utf-8") as f:
        json.dump(combined, f, ensure_ascii=False, indent=2)
    print(f"{len(new_licences)} licences ajoutees, {len(combined)} au total dans {RAW_PATH}")

    titles = [licence["title"] for licence in combined]
    with open(WORDS_OUTPUT, "w", encoding="utf-8") as f:
        json.dump(titles, f, ensure_ascii=False, indent=2)

    with open(EN_TRANSLATIONS, "r", encoding="utf-8") as f:
        mapping = json.load(f)
    mapping["translations"].update(translations_to_add)
    with open(EN_TRANSLATIONS, "w", encoding="utf-8") as f:
        json.dump(mapping, f, ensure_ascii=False, indent=2)
        f.write("\n")
    for french, english in translations_to_add.items():
        print(f"  {french} -> {english}")


if __name__ == "__main__":
    main()
