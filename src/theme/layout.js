import { useMemo } from "react";
import { StyleSheet, useWindowDimensions } from "react-native";
import { colors } from "./theme";

// Maquette de reference : telephone portrait typique (iPhone 14).
// wp/hp convertissent les pixels de cette maquette en tailles proportionnelles
// a l'ecran reel, pour que l'UI s'adapte aux petits et grands telephones.
export const BASE_WIDTH = 390;
export const BASE_HEIGHT = 844;

function createLayout(width, height) {
  const wp = (value) => (width / BASE_WIDTH) * value;
  const hp = (value) => (height / BASE_HEIGHT) * value;
  // Polices, icones et elements carres : on prend le ratio le plus petit
  // pour rester lisible sur un ecran large et bas, ou etroit et haut.
  const fs = (value) => Math.min(wp(value), hp(value));

  // Ombre « en relief » des boutons de jeu : un bord plein sous le bouton,
  // plus une ombre portee douce.
  const raised = (edgeColor, depth = 5) => ({
    boxShadow: `0px ${hp(depth)}px 0px ${edgeColor}, 0px ${hp(12)}px ${hp(22)}px rgba(0,0,0,0.28)`,
  });

  const shadows = {
    raised,
    button: raised(colors.primaryShadow),
    card: {
      boxShadow: `0px ${hp(10)}px ${hp(26)}px rgba(0,0,0,0.30)`,
    },
  };

  // Espacement commun des ecrans a titre + sous-titre, pour que le bloc
  // descende sous le bouton retour et laisse de l'air avant le contenu.
  const page = {
    paddingTop: hp(56),
    paddingHorizontal: wp(24),
    subtitleMarginTop: hp(4),
    sectionGap: hp(40),
  };

  return { width, height, wp, hp, fs, shadows, page };
}

export function useLayout() {
  const { width, height } = useWindowDimensions();
  return useMemo(() => createLayout(width, height), [width, height]);
}

export function useStyles(factory) {
  const layout = useLayout();
  const styles = useMemo(() => StyleSheet.create(factory(layout)), [layout]);
  return { styles, ...layout };
}
