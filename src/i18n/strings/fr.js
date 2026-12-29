// Textes de l'interface. Une fonction sert quand la phrase change avec un nombre (pluriels).
export default {
  // Accueil
  appName: "Imposteur Infini",
  addPlayersTitle: "Ajoutez les joueurs présents autour de la table",
  addPlayerPlaceholder: "Ajouter un joueur",
  maxPlayersReached: "Nombre maximum de joueurs atteint ({max})",
  minPlayersError: "Ajoutez au moins trois joueurs pour commencer",
  next: "Suivant",
  privacyPolicy: "Politique de confidentialité",
  devTestMode: "Mode test (dev)",
  appSettings: "Paramètres",
  language: "Langue",
  contactUs: "Nous contacter",
  defaultPlayerName: "Joueur {n}",

  // Rôles
  role_imposteur: "Imposteur",
  role_citoyen: "Citoyen",
  role_fantome: "Fantôme",
  roleCount: ({ roleId, count }) => {
    const singular = { imposteur: "imposteur", citoyen: "citoyen", fantome: "fantôme" }[roleId];
    return `${count} ${count > 1 ? `${singular}s` : singular}`;
  },
  roleAdd: "Ajouter : {role}",
  roleRemove: "Retirer : {role}",
  rolesTitle: "Les rôles",
  rolesSubtitle: "Répartissez les rôles",
  playersAssigned: "{total} / {count} joueurs assignés",
  rolesMinimum: "Il faut au moins {imposteur} imposteur et {citoyen} citoyens",
  rolesHelpLead:
    "Choisissez combien de joueurs auront chaque rôle. Le total doit correspondre au nombre de joueurs. Les imposteurs et les fantômes ne peuvent pas dépasser la moitié des joueurs.",
  roleHelp_citoyen:
    "Reçoit le mot secret. Doit se reconnaître entre citoyens, sans donner trop d'indices aux autres.",
  roleHelp_imposteur:
    "Reçoit un mot différent, proche de celui des citoyens. Doit se fondre dans la discussion sans se faire démasquer.",
  roleHelp_fantome:
    "Ne reçoit aucun mot. Doit se fondre dans la discussion. S'il est éliminé, il gagne en devinant le mot des citoyens.",

  // Thèmes
  theme_general: "Général",
  theme_animaux: "Animaux",
  theme_films: "Films",
  theme_nourriture: "Nourriture",
  theme_metiers: "Métiers",
  theme_sport: "Sport",
  themeTitle: "Le thème",
  themeSubtitle: "Choisissez un ou plusieurs thèmes",
  themeHelpLead: "Tous les mots de la partie sont tirés dans un même thème.",
  themeHelpCitizensTitle: "Citoyens",
  themeHelpCitizens: "Ils reçoivent le même mot, tiré dans ce thème.",
  themeHelpImpostorTitle: "Imposteur",
  themeHelpImpostor:
    "Il reçoit un autre mot du même thème. Un thème plus large rend les associations plus floues.",
  themeHelpMultiTitle: "Plusieurs thèmes",
  themeHelpMulti:
    "Cochez-en plusieurs : un seul est tiré au hasard à chaque partie, et il reste secret jusqu'à la fin.",
  lockedA11y: "{label}, verrouillé",
  bestOffer: "Meilleure offre",
  unlockAllA11y: "Débloquer tous les thèmes, {price}",
  allThemes: "Tous les thèmes",
  noAdsForever: "Sans pubs, définitif",
  restorePurchases: "Restaurer les achats",
  unlockTitle: "Débloquer {theme}",
  unlockLead:
    "Achetez ce thème pour le débloquer définitivement, ou regardez une pub pour tester une partie.",
  buy: "Acheter {price}",
  watchAd: "Regarder une pub",
  fallbackPrice: "1,99 €",
  fallbackAllThemesPrice: "4,99 €",

  // Achats et publicités
  purchaseFailedTitle: "Achat impossible",
  tryLater: "Réessayez plus tard.",
  paymentPendingTitle: "Paiement en attente",
  paymentPendingText: "Votre thème sera débloqué dès que Google Play aura confirmé le paiement.",
  adUnavailableTitle: "Publicité indisponible",
  adUnavailableText: "La publicité n'a pas pu être affichée. Réessayez ou achetez le thème.",
  restoredTitle: "Achats restaurés",
  restoredText: "Vos thèmes achetés ont été récupérés.",
  nothingToRestoreTitle: "Aucun achat trouvé",
  nothingToRestoreText: "Aucun thème acheté n'est associé à ce compte.",
  restoreFailedTitle: "Restauration impossible",

  // Réglages de la partie
  settingsTitle: "Réglages",
  settingsSubtitle: "Ajustez la difficulté de la partie",
  hiddenRoles: "Rôles cachés",
  hiddenRolesInfo:
    "Si actif, les citoyens et les imposteurs ne savent pas qui ils sont : ils voient seulement leur mot.",
  go: "C'est parti !",
  settingsHelpTitle: "Réglages de la partie",
  settingsHelpLead: "Ajustez la difficulté avant de lancer la distribution des mots.",
  wordProximity: "Proximité des mots",
  wordProximityHelp:
    "Plus les mots sont proches, plus l'imposteur est difficile à démasquer. Plus ils sont éloignés, plus le bluff devient risqué.",
  hiddenRolesHelp:
    "Si actif, les citoyens et les imposteurs voient seulement leur mot : ils ne savent pas s'ils sont du même camp.",
  similarityTitle: "Similarité",
  similaritySubtitle: "Choisissez à quel point les mots seront proches",
  similarity_1: "Faible",
  similarity_2: "Proche",
  similarity_3: "Très proche",
  similarityHint_1: "Mots éloignés",
  similarityHint_2: "Mots proches",
  similarityHint_3: "Mots très proches",
  similarityShort_1: "Éloignés",
  similarityShort_2: "Proches",
  similarityShort_3: "Très proches",
  combinations: ({ count, formatted }) =>
    `${formatted} combinaison${count > 1 ? "s" : ""}`,

  // Distribution des mots
  passPhone: "Passez le téléphone à {name}, puis découvrez votre mot",
  revealWord: "Découvrir votre mot",
  noWord: "Vous n'avez aucun mot !",
  finish: "Terminer",
  nextPlayer: "Joueur suivant",
  leaveConfirm: "Voulez-vous retourner au menu principal ?",
  ok: "Ok",
  yes: "Oui",
  cancel: "Annuler",
  moreInfo: "Plus d'informations",

  // Partie
  citizensWon: "Les citoyens ont gagné !",
  citizensLost: "Les citoyens ont perdu !",
  yourTurn: "À vous de jouer !",
  gameOver: "La partie est terminée",
  speaksFirst: "C'est à {name} de parler en premier",
  decideElimination: "Décidez qui il faut éliminer",
  eliminate: "Éliminer",
  loading: "Chargement...",
  replay: "Rejouer",
  backToMenu: "Retour au menu principal",
  howToPlay: "Comment jouer",
  howToPlayLead:
    "Chacun son tour, dites un mot en rapport avec le vôtre. Au bout de 2 tours, débattez ensemble pour savoir qui éliminer.",
  citizens: "Citoyens",
  citizensHelp:
    "Faites comprendre aux autres citoyens que vous êtes ensemble, sans donner trop d'indices aux autres joueurs.",
  impostorsAndGhosts: "Imposteurs et fantômes",
  impostorsHelp: "Mêlez-vous à la discussion et ne vous faites pas démasquer. Vous gagnez s'il ne reste qu'un citoyen.",
  ghosts: "Fantômes",
  ghostsHelp: "Éliminé, un fantôme a un essai pour écrire le mot des citoyens. S'il trouve, il gagne.",
  continue: "Continuer",

  // Écran de test (dev)
  testSubtitle: "Génère un mot citoyen et un mot imposteur selon la similarité souhaitée",
  generate: "Générer",
  generateAgain: "Générer encore",
  levelBadge: "Niveau {level}/3 · {label}",
  similarityScore: "Score de similarité : {score}",

  // Refonte couleur (décembre 2026)
  playersHeading: "Les joueurs",
  playersCount: ({ count }) => `${count} joueur${count > 1 ? "s" : ""}`,
  minPlayersHint: "{min} joueurs minimum · un seul téléphone pour la table",
  removePlayerA11y: "Retirer {name}",
  addPlayerA11y: "Ajouter le joueur",
  backA11y: "Retour",
  leaveGameA11y: "Quitter la partie",
  yourGame: "Votre partie",
  themeChip: "Thème : {theme}",
  themeSurprise: "surprise ({count})",
  revealTurnOf: "Au tour de",
  revealYourWord: "Votre mot",
  revealA11y: "Affiche votre mot jusqu'au joueur suivant",
  revealNextLocked: "S'active quand vous avez vu votre mot",
  revealNextUnlocked: "Puis passez le téléphone",
  revealLastUnlocked: "Puis lancez la partie",
  peekA11y: "Revoir le mot de {name}",
  peekOnlyYou: "Personne d'autre ne doit regarder.\nPrenez le téléphone, puis touchez «\u00a0Voir mon mot\u00a0».",
  peekShow: "Voir mon mot",
  peekHide: "Cacher",
  speakOrderHint: "Un mot chacun, dans l'ordre indiqué",
  firstSpeakerA11y: "{n}. {name}, parle en premier",
  debateHint: "Après 2 tours, débattez puis votez",
  startVote: "Passer au vote",
  votePick: "Touchez le joueur à éliminer",
  cancelVote: "Annuler le vote",
  eliminatedWas: "était…",
  eliminateConfirm: "Éliminer {name} ?",
  eliminatedSection: "Éliminés",
  eliminatedA11y: "{name}, {role}, éliminé",
  impostorsWin: ({ count }) => (count > 1 ? "Les imposteurs gagnent !" : "L'imposteur gagne !"),
  citizensWin: "Les citoyens gagnent !",
  ghostsWin: ({ count }) => (count > 1 ? "Les fantômes gagnent !" : "Le fantôme gagne !"),
  impostorsAndGhostsWin: ({ impostors, ghosts }) =>
    `${impostors > 1 ? "Les imposteurs" : "L'imposteur"} et ${ghosts > 1 ? "les fantômes" : "le fantôme"} gagnent !`,
  ghostGuessedRight: "{name} a deviné le mot des citoyens",
  ghostGuessLead: "Dernière chance, {name} : écrivez le mot des citoyens pour gagner. Un seul essai !",
  ghostGuessPlaceholder: "Le mot des citoyens",
  ghostGuessSubmit: "Valider",
  ghostGuessWrong: "Raté ! Ce n'est pas « {guess} ».",
  impostorsBluffed: ({ names, count }) => `${names} ${count > 1 ? "ont" : "a"} bluffé jusqu'au bout`,
  impostorsCaught: ({ count }) =>
    count > 1 ? "Les imposteurs ont été démasqués" : "L'imposteur a été démasqué",
  wordsCitizens: "Les citoyens",
  wordsImpostors: ({ count }) => (count > 1 ? "Les imposteurs" : "L'imposteur"),
  ghostNoWord: ({ names, count }) =>
    count > 1
      ? `${names}, les fantômes, n'avaient aucun mot`
      : `${names}, le fantôme, n'avait aucun mot`,
  rolesSection: "Les rôles",
  mainMenu: "Menu principal",
  and: "et",
};
