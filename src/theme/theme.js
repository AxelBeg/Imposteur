// Palette de couleurs centralisee : fonds en degrade indigo / bleu nuit
// (univers de l'icone du store), accent jaune (le « ? » de l'icone) pour les
// actions principales, texte clair sur fond sombre. Toute couleur utilisee
// dans les ecrans/composants doit venir d'ici.
export const colors = {
  // Couleur unie sous les degrades (et sur les plateformes qui ne les
  // dessinent pas).
  background: "#1E1670",

  // Surfaces « verre » posees sur le degrade.
  surface: "rgba(255,255,255,0.10)",
  surfaceStrong: "rgba(255,255,255,0.16)",
  border: "rgba(255,255,255,0.16)",
  sheet: "#271D86",

  textPrimary: "#FFFFFF",
  textSecondary: "#D4CEFA",
  textMuted: "#B8B1EE",

  // Accent jaune : boutons principaux, numero du 1er joueur, selection.
  primary: "#FFC53D",
  primaryShadow: "#B86E00",
  primarySoft: "rgba(255,197,61,0.16)",
  primaryText: "#FFD66B",
  onPrimary: "#241F3D",
  title: "#FFE69C",
  disabled: "rgba(255,255,255,0.12)",
  onDisabled: "#B8B1EE",

  // Vote / elimination.
  secondary: "#E03131",
  secondaryShadow: "#8F1C1C",
  secondaryText: "#FF9E9E",

  // Surfaces blanches (carte du mot, duel de fin) et leur texte.
  card: "#FFFFFF",
  ink: "#241F3D",
  inkSecondary: "#67638A",

  // accent : texte du role sur fond sombre. solid : sur carte blanche.
  // banner : fond derriere le personnage. card / cardEdge : degrade et tranche
  // de la carte du mot.
  roles: {
    imposteur: {
      background: "rgba(255,92,92,0.18)",
      border: "rgba(255,140,140,0.45)",
      accent: "#FFB3B3",
      solid: "#C92A2A",
      banner: "#C92A2A",
      card: "linear-gradient(165deg, #D93434 0%, #A81E1E 100%)",
      cardEdge: "#6E1212",
    },
    citoyen: {
      background: "rgba(185,168,255,0.16)",
      border: "rgba(185,168,255,0.40)",
      accent: "#D4CAFF",
      solid: "#5233D6",
      banner: "#35199C",
      card: "linear-gradient(165deg, #5233D6 0%, #35199C 100%)",
      cardEdge: "#1E0D66",
    },
    fantome: {
      background: "rgba(94,224,211,0.14)",
      border: "rgba(94,224,211,0.40)",
      accent: "#8EF0E5",
      solid: "#0F766E",
      banner: "#0F766E",
      card: "linear-gradient(165deg, #14948A 0%, #0B5F58 100%)",
      cardEdge: "#06403B",
    },
  },
};

// Degrades de fond, un par moment de la partie (syntaxe CSS, dessines par
// React Native via backgroundImage).
export const gradients = {
  home:
    "radial-gradient(120% 55% at 50% 0%, rgba(150,110,255,0.6) 0%, rgba(150,110,255,0) 60%), linear-gradient(170deg, #3B2DB8 0%, #241A80 45%, #110C36 100%)",
  setup:
    "radial-gradient(90% 45% at 100% 0%, rgba(150,110,255,0.55) 0%, rgba(150,110,255,0) 70%), linear-gradient(165deg, #3626B0 0%, #20197C 50%, #100D35 100%)",
  night:
    "radial-gradient(70% 40% at 50% 58%, rgba(255,197,61,0.20) 0%, rgba(255,197,61,0) 70%), radial-gradient(100% 45% at 50% 0%, rgba(120,90,255,0.45) 0%, rgba(120,90,255,0) 70%), linear-gradient(180deg, #1F1768 0%, #0F0C33 60%, #08071C 100%)",
  game:
    "radial-gradient(90% 40% at 50% 100%, rgba(214,70,180,0.40) 0%, rgba(214,70,180,0) 70%), radial-gradient(100% 45% at 50% 0%, rgba(150,110,255,0.5) 0%, rgba(150,110,255,0) 65%), linear-gradient(170deg, #3B2DB8 0%, #281B88 50%, #170E46 100%)",
  lost:
    "radial-gradient(50% 18% at 50% 8%, rgba(255,197,61,0.30) 0%, rgba(255,197,61,0) 100%), linear-gradient(172deg, #B8245A 0%, #8A1A4E 40%, #4A1040 70%, #1E0A2A 100%)",
  won:
    "radial-gradient(50% 18% at 50% 8%, rgba(255,197,61,0.30) 0%, rgba(255,197,61,0) 100%), linear-gradient(172deg, #4C3BD6 0%, #2E3FA8 40%, #146C78 75%, #0B2A3A 100%)",
};

// Couleur unie de chaque degrade, pour les plateformes qui ne les dessinent
// pas et pour la barre de navigation.
export const gradientFallbacks = {
  home: "#241A80",
  setup: "#20197C",
  night: "#0F0C33",
  game: "#281B88",
  lost: "#8A1A4E",
  won: "#2E3FA8",
};

// Luckiest Guy n'a qu'un graisse : ne pas combiner avec fontWeight
// (Android substitue alors une police systeme).
export const fonts = {
  display: "LuckiestGuy",
};

// Les ombres scalées selon l'ecran sont construites dans layout.js (useLayout).
