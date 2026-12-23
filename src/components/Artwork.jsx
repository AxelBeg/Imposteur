import { Image, StyleSheet, View } from "react-native";
import { useI18n } from "../i18n";
import { getRole } from "../services/roles";

// Illustrations des roles et des themes, et noms des roles dessines
// (lettrage). Les sources vectorielles sont dans scripts/illustrations.
const ROLE_IMAGES = {
  imposteur: require("../../assets/illustrations/roles/imposteur.png"),
  citoyen: require("../../assets/illustrations/roles/citoyen.png"),
  fantome: require("../../assets/illustrations/roles/fantome.png"),
};

const THEME_IMAGES = {
  general: require("../../assets/illustrations/themes/general.png"),
  animaux: require("../../assets/illustrations/themes/animaux.png"),
  films: require("../../assets/illustrations/themes/films.png"),
  nourriture: require("../../assets/illustrations/themes/nourriture.png"),
  metiers: require("../../assets/illustrations/themes/metiers.png"),
  sport: require("../../assets/illustrations/themes/sport.png"),
};

// width / height : taille du dessin pour des lettres de meme hauteur d'un mot
// a l'autre (l'accent de « FANTÔME » rend son image plus haute).
const LETTERING = {
  fr: {
    imposteur: { source: require("../../assets/illustrations/lettering/imposteur.fr.png"), width: 340, height: 76 },
    citoyen: { source: require("../../assets/illustrations/lettering/citoyen.fr.png"), width: 257, height: 76 },
    fantome: { source: require("../../assets/illustrations/lettering/fantome.fr.png"), width: 290, height: 86 },
  },
  en: {
    imposteur: { source: require("../../assets/illustrations/lettering/imposteur.en.png"), width: 310, height: 76 },
    citoyen: { source: require("../../assets/illustrations/lettering/citoyen.en.png"), width: 260, height: 76 },
    fantome: { source: require("../../assets/illustrations/lettering/fantome.en.png"), width: 207, height: 76 },
  },
};
const LETTERING_HEIGHT = 76;

// Decoratif : le nom du role est toujours ecrit ou lu a cote.
export function RoleImage({ roleId, size, style }) {
  return (
    <Image
      source={ROLE_IMAGES[roleId]}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
      accessible={false}
    />
  );
}

export function ThemeImage({ themeId, size, style }) {
  const source = THEME_IMAGES[themeId];
  if (!source) return null;
  return (
    <Image
      source={source}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
      accessible={false}
    />
  );
}

export function RoleLettering({ roleId, height, style }) {
  const { language } = useI18n();
  const art = (LETTERING[language] ?? LETTERING.en)[roleId];
  const scale = height / LETTERING_HEIGHT;
  return (
    <Image
      source={art.source}
      style={[{ width: art.width * scale, height: art.height * scale }, style]}
      resizeMode="contain"
      accessible
      accessibilityRole="image"
      accessibilityLabel={getRole(roleId).label}
    />
  );
}

// Bandeau a la couleur du role, en haut d'une carte. Le personnage est pose
// sur le bord du bas et depasse en haut s'il est plus grand que le bandeau :
// la carte ne doit donc pas couper ce qui deborde.
export function RoleBanner({ roleId, height, imageSize, radius, style }) {
  return (
    <View
      style={[
        localStyles.banner,
        {
          height,
          borderTopLeftRadius: radius,
          borderTopRightRadius: radius,
          backgroundColor: getRole(roleId).colors.banner,
        },
        style,
      ]}
    >
      <RoleImage roleId={roleId} size={imageSize} style={localStyles.bannerImage} />
    </View>
  );
}

const localStyles = StyleSheet.create({
  banner: {
    alignSelf: "stretch",
    alignItems: "center",
  },
  bannerImage: {
    position: "absolute",
    bottom: 0,
  },
});
