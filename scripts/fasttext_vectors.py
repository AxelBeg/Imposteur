"""
Lecture des vecteurs FastText publics au format texte (cc.<langue>.300.vec.gz,
https://fasttext.cc/docs/en/crawl-vectors.html) pour les mots d'un theme.

Le fichier texte ne contient pas les sous-mots du binaire .bin : un mot absent
du vocabulaire (2 millions d'entrees) n'a donc pas de vecteur. En contrepartie
il n'y a pas de modele de 7 Go a charger : on parcourt le fichier une fois et
on ne garde que les mots utiles, mis en cache dans scripts/.cache/vectors/.

Les expressions de plusieurs mots ("ice hockey", "high jump") n'existent pas
dans le vocabulaire : leur vecteur est la moyenne des vecteurs (normalises) de
leurs mots porteurs, sans les mots outils ("of", "the"...).
"""

from __future__ import annotations

import gzip
import hashlib
import json
import os
import re

import numpy as np

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
VECTOR_CACHE_DIR = os.path.join(SCRIPT_DIR, ".cache", "vectors")

STOPWORDS = {
    "en": {"of", "the", "a", "an", "and", "in", "on", "to"},
    "fr": {"de", "du", "des", "d", "la", "le", "les", "l", "un", "une", "et", "en", "au", "aux", "a", "à", "sur"},
}


def _normalize(text: str) -> str:
    return text.replace("’", "'").replace("·", " ").strip().lower()


def phrase_tokens(phrase: str, lang: str) -> list[list[str]]:
    """Mots porteurs d'une entree de jeu, chacun avec ses graphies a essayer
    (forme avec tiret d'abord, puis ses morceaux)."""
    stop = STOPWORDS.get(lang, set())
    parts = [p for p in re.split(r"[\s']+", _normalize(phrase)) if p]
    content = [p for p in parts if p not in stop] or parts
    return [[p] + ([p.replace("-", "")] if "-" in p else []) for p in content]


def needed_tokens(phrases, lang: str) -> set[str]:
    tokens = set()
    for phrase in phrases:
        for variants in phrase_tokens(phrase, lang):
            tokens.update(variants)
            for variant in variants:
                tokens.update(v for v in variant.split("-") if v)
    return tokens


def load_vectors(vec_path: str, tokens: set[str]) -> dict[str, np.ndarray]:
    """Vecteurs des tokens demandes (minuscules), lus depuis le .vec.gz.

    La graphie en minuscules est prioritaire ; a defaut on accepte la
    premiere graphie capitalisee rencontree (noms propres : "Batman")."""
    key = hashlib.sha256(
        json.dumps([os.path.abspath(vec_path), sorted(tokens)]).encode("utf-8")
    ).hexdigest()[:16]
    cache_path = os.path.join(VECTOR_CACHE_DIR, f"{key}.npz")
    if os.path.exists(cache_path):
        data = np.load(cache_path)
        return {word: data[word] for word in data.files}

    print(f"Lecture de {vec_path} ({len(tokens)} mots recherches)...")
    found: dict[str, np.ndarray] = {}
    found_exact: set[str] = set()
    with gzip.open(vec_path, "rt", encoding="utf-8", errors="replace") as handle:
        next(handle)  # entete : "<nb mots> <dimension>"
        for line_number, line in enumerate(handle, start=1):
            word, _, rest = line.partition(" ")
            lower = word.lower()
            if lower not in tokens or lower in found_exact:
                continue
            exact = word == lower
            if exact or lower not in found:
                found[lower] = np.array(rest.split(), dtype=np.float32)
                if exact:
                    found_exact.add(lower)
            if line_number % 500_000 == 0:
                print(f"  {line_number} lignes lues, {len(found)}/{len(tokens)} mots trouves")

    os.makedirs(VECTOR_CACHE_DIR, exist_ok=True)
    np.savez(cache_path, **found)
    return found


def phrase_vector(phrase: str, vectors: dict[str, np.ndarray], lang: str):
    """Vecteur d'une entree de jeu, ou None si un de ses mots est inconnu."""
    parts = []
    for variants in phrase_tokens(phrase, lang):
        vector = next((vectors[v] for v in variants if v in vectors), None)
        if vector is None:
            pieces = [p for p in variants[0].split("-") if p]
            if len(pieces) > 1 and all(p in vectors for p in pieces):
                vector = np.mean([vectors[p] / np.linalg.norm(vectors[p]) for p in pieces], axis=0)
        if vector is None:
            return None
        parts.append(vector / (np.linalg.norm(vector) or 1e-8))
    return np.mean(parts, axis=0)


def build_phrase_matrix(words, vectors: dict[str, np.ndarray], lang: str):
    """Matrice de similarite cosinus (en %) entre les entrees, et la liste des
    entrees sans vecteur (a corriger dans la liste de mots).

    vectors : resultat de load_vectors(vec_path, needed_tokens(words, lang)),
    charge une seule fois pour tous les themes (lire le .vec.gz prend
    quelques minutes)."""
    missing = []
    rows = []
    for word in words:
        vector = phrase_vector(word, vectors, lang)
        if vector is None:
            missing.append(word)
            vector = np.zeros(300, dtype=np.float32)
        rows.append(vector)
    matrix = np.array(rows, dtype=np.float32)
    norms = np.linalg.norm(matrix, axis=1, keepdims=True)
    norms[norms == 0] = 1e-8
    normalized = matrix / norms
    return (normalized @ normalized.T) * 100, missing
