// Une seule partie de demonstration, la meme sur toutes les captures :
// memes joueurs, memes roles, meme paire de mots (une vraie paire de niveau 3
// des donnees de l'app, dans les deux langues).
const PARAMS = new URLSearchParams(location.search);
export const LANG = PARAMS.get('lang') || 'en';
export const SCREEN = PARAMS.get('screen') || 'menu';

const NAMES = {
  fr: ['Léa', 'Hugo', 'Inès', 'Lucas', 'Chloé', 'Nathan'],
  en: ['Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan'],
};
// Paires de niveau 3 des donnees de l'app ; `?pair=` choisit la paire
// (captures v2 : shoot-v2.mjs).
const PAIRS = {
  pharmacien: {
    fr: { citoyen: 'pharmacien', imposteur: 'docteur' },
    en: { citoyen: 'pharmacist', imposteur: 'doctor' },
  },
  repas: {
    fr: { citoyen: 'raclette', imposteur: 'fondue' },
    en: { citoyen: 'pizza', imposteur: 'hamburger' },
  },
  dessert: {
    fr: { citoyen: 'crêpe', imposteur: 'gaufre' },
    en: { citoyen: 'pancake', imposteur: 'waffle' },
  },
};
const WORDS = Object.fromEntries(
  Object.keys(NAMES).map((lang) => [lang, (PAIRS[PARAMS.get('pair')] || PAIRS.pharmacien)[lang]]),
);
// Repartition par defaut de l'app pour 6 joueurs : 1 imposteur, 1 fantome, 4 citoyens.
// `?roles=` la remplace, une lettre par joueur (c, i, f) : `?roles=iicccc`.
const LETTERS = { c: 'citoyen', i: 'imposteur', f: 'fantome' };
const ROLE_IDS = [...(PARAMS.get('roles') || 'ccficc')].map((letter) => LETTERS[letter]);

export const SHOW_ROLES = !PARAMS.has('hidden');
export const REVEALED = !PARAMS.has('covered');
export const names = NAMES[LANG];
const words = WORDS[LANG];

export const game = {
  players: names.map((name, id) => {
    const roleId = ROLE_IDS[id];
    return { id, name, roleId, word: roleId === 'fantome' ? null : words[roleId] };
  }),
  wordPair: { ...words, similarityLevel: 3, similarityScore: null },
  themeId: ['repas', 'dessert'].includes(PARAMS.get('pair')) ? 'nourriture' : 'general',
  themeIds: ['general'],
  similarity: 3,
  showRoles: SHOW_ROLES,
  isReplay: false,
  startedAt: 0,
};

// Joueur montre sur l'ecran de decouverte du mot : un citoyen par defaut
// (`?player=` : 2 = fantome, 3 = imposteur). `?hidden` masque les roles,
// `?covered` montre l'ecran d'avant la decouverte (passer le telephone).
export const REVEAL_INDEX = Number(PARAMS.get('player') ?? 1);

// Eliminations rejouees par shoot.mjs (clics) : partie en cours, puis
// victoire de l'imposteur (plus aucun citoyen).
export const ELIMINATIONS = {
  playing: [names[2], names[0]],
  end: [names[2], names[0], names[1], names[4], names[5]],
};
