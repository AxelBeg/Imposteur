# Captures Play Store

Génère les 7 images du Play Store (1080 × 1920, PNG 24 bits) en français et
en anglais, dans `assets/store/screenshots/<langue>/`. Elles sont rendues à
partir des vrais écrans de l'app, sans téléphone.

```bash
cd scripts/store-mockups
npm install          # une fois
npm run all          # build + captures + composition + finition
```

Il faut Google Chrome installé (`C:/Program Files/Google/Chrome/Application/chrome.exe`).

## Les 4 étapes

1. **`build.mjs`** : bundle esbuild de `src/main.jsx`, qui importe les
   écrans tels quels depuis `../../src`. `react-native` est remplacé par
   `react-native-web`, avec les versions de React du projet. Le reste du
   natif est remplacé par des stubs :
   - `stubs/generic.cjs` (objet muet) pour les pubs, PostHog, AsyncStorage,
     expo-* et les services `analytics` et `howToPlay` ;
   - `stubs/localization.js` : langue lue dans l'URL (`?lang=fr`) ;
   - `stubs/safe.jsx` : marges système fixes ;
   - `stubs/purchased.js` : joueur qui a acheté le pack complet, donc aucun
     cadenas sur les thèmes.

   Les achats et les pubs utilisent leurs versions `.web.js` de l'app.
   Polices : Luckiest Guy, Ionicons, et Roboto à la place de la police
   système du navigateur, pour un rendu proche d'Android.
2. **`shoot.mjs`** : Chrome headless (puppeteer-core) en 412 × 915, densité
   2,62 (soit 1080 × 2400). Pour les écrans de partie, les éliminations sont
   de vrais clics sur « Éliminer » puis « Continuer ».
3. **`compose.mjs`** : page HTML 1080 × 1920 avec fond blanc, titre en
   Luckiest Guy violet et téléphone générique en CSS (barre d'état 12:00
   dessinée). Les titres et l'ordre des images sont dans `SHOTS`.
4. **`finish.py`** : conversion en PNG sans transparence (Play la refuse),
   copie dans `assets/store/screenshots/` et planche de relecture
   `out/planche.png`.

## La partie de démonstration

`src/demo.js` contient une seule partie, la même sur toutes les captures :
6 joueurs, 1 imposteur, 1 fantôme, 4 citoyens, et la paire
pharmacien / docteur (pharmacist / doctor en anglais). C'est une vraie paire
de niveau 3 des données de l'app, cohérente avec le réglage « mots très
proches » visible sur la capture des réglages.

## Limite

C'est un rendu navigateur, pas un téléphone : les ombres et le rendu du texte
peuvent différer légèrement. Compare avec l'app sur un vrai téléphone avant
de publier.
