import { useEffect, useRef } from "react";
import { Animated, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { getRole } from "../services/roles";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { useReduceMotion } from "../theme/motion";
import { RoleImage, RoleLettering } from "./Artwork";

// Format de la carte (hauteur / largeur), le meme sur tous les telephones.
export const CARD_RATIO = 1.04;

// Taille du mot : la plus grande qui tient dans le cadre, sans couper un mot en
// deux. 0.64 : largeur moyenne d'une capitale Luckiest Guy, en part du corps.
function fitWord(text, width, height, max) {
  const words = text.split(/\s+/);
  let size = max;
  let lines = 1;
  for (; size > 12; size -= 1) {
    const perLine = Math.floor(width / (size * 0.64));
    let used = 0;
    let fits = true;
    lines = 1;
    for (const word of words) {
      if (word.length > perLine) fits = false;
      if (used && used + 1 + word.length > perLine) {
        lines += 1;
        used = word.length;
      } else {
        used += (used ? 1 : 0) + word.length;
      }
    }
    if (fits && lines * size * 1.12 <= height) break;
  }
  return { size, lines };
}

// Texte principal d'une carte, a la plus grande taille possible. large : la
// carte n'a pas de personnage, le texte a toute la hauteur.
export function CardText({ text, width, large = false }) {
  const k = width / 360;
  const fit = fitWord(text, 300 * k, (large ? 230 : 108) * k, (large ? 74 : 62) * k);
  return (
    <Text
      style={[
        localStyles.text,
        {
          width: 312 * k,
          fontSize: fit.size,
          lineHeight: fit.size * 1.12,
          // Place pour les accents des capitales (É, Î), coupes sinon sur Android.
          paddingTop: fit.size * 0.3,
        },
      ]}
      numberOfLines={fit.lines}
      adjustsFontSizeToFit
      maxFontSizeMultiplier={1}
    >
      {text}
    </Text>
  );
}

// Carte a deux faces : « ? » tant que revealed est faux, puis children sur un
// panneau blanc. roleId : dos aux couleurs du role, avec son personnage et son
// nom ; sans roleId, carte neutre. Sans children, le role prend toute la carte.
// progress : valeur animee (0 cachee, 1 retournee) si le parent mene
// l'animation ; letteringStyle : style anime du nom du role. Sans onReveal, un appui ne fait rien. Le
// personnage depasse en haut de 58/360 de la largeur : laisser la place,
// toujours la meme pour que la carte cachee ne revele rien. Sans
// accessibilityLabel, le lecteur d'ecran ignore la carte.
export default function FlipCard({
  width,
  revealed,
  onReveal,
  roleId,
  progress,
  letteringStyle,
  accessibilityLabel,
  accessibilityHint,
  children,
}) {
  const reduce = useReduceMotion();
  const ownFlip = useRef(new Animated.Value(revealed ? 1 : 0)).current;
  const flip = progress ?? ownFlip;
  const roleColors = roleId ? getRole(roleId).colors : null;

  useEffect(() => {
    if (progress) return;
    const toValue = revealed ? 1 : 0;
    if (reduce) {
      ownFlip.setValue(toValue);
      return;
    }
    Animated.timing(ownFlip, { toValue, duration: 260, useNativeDriver: true }).start();
  }, [revealed, reduce]);

  const { styles, shadows } = useStyles(({ fs, shadows }) => ({
    front: {
      overflow: "hidden",
      backgroundColor: colors.primary,
      experimental_backgroundImage: "linear-gradient(160deg, #FFDB6E 0%, #FFB21F 100%)",
      ...shadows.raised(colors.primaryShadow, 8),
    },
    // Roles caches : carte neutre, la meme pour tous.
    backNeutral: {
      backgroundColor: colors.card,
      boxShadow: `0px 0px 0px ${fs(4)}px ${colors.primary}, 0px 0px ${fs(60)}px rgba(255,197,61,0.35)`,
    },
  }));

  // Dimensions en points et non en % : sur mobile, un % ignore les marges
  // interieures et les rayons s'arretaient avant le bord.
  const size = { width, height: width * CARD_RATIO };
  // Dessinee sur une carte de 360 de large : k convertit a la taille reelle.
  const k = width / 360;
  const radius = { borderRadius: 34 * k };
  const panel = roleId
    ? { left: 14 * k, right: 14 * k, top: 164 * k, bottom: 14 * k, borderRadius: 22 * k, paddingTop: 26 * k }
    : { left: 0, right: 0, top: 0, bottom: 0, ...radius };
  // Role en grand : personnage et nom remplissent la carte.
  const full = Boolean(roleId) && !children;
  const art = full
    ? { size: 324 * k, left: 18 * k, top: -44 * k, letteringTop: 254 * k, lettering: 72 * k }
    : { size: 222 * k, left: 69 * k, top: -58 * k, letteringTop: 138 * k, lettering: 52 * k };
  const back = roleColors
    ? {
        backgroundColor: roleColors.banner,
        experimental_backgroundImage: roleColors.card,
        ...shadows.raised(roleColors.cardEdge, 8),
      }
    : styles.backNeutral;

  const frontStyle = {
    opacity: flip.interpolate({ inputRange: [0, 0.5, 0.501, 1], outputRange: [1, 1, 0, 0] }),
    transform: [
      { perspective: 1000 },
      { rotateY: flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["0deg", "90deg", "90deg"] }) },
    ],
  };
  const backStyle = {
    opacity: flip.interpolate({ inputRange: [0, 0.499, 0.5, 1], outputRange: [0, 0, 1, 1] }),
    transform: [
      { perspective: 1000 },
      { rotateY: flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: ["-90deg", "-90deg", "0deg"] }) },
    ],
  };

  return (
    <Pressable
      style={size}
      onPress={onReveal}
      disabled={revealed || !onReveal}
      accessibilityRole={revealed || !onReveal ? "text" : "button"}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      aria-hidden={!accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? "auto" : "no-hide-descendants"}
    >
      <Animated.View style={[localStyles.face, styles.front, radius, frontStyle]} pointerEvents="none">
        <Image
          source={require("../../assets/illustrations/card-rays.png")}
          style={[localStyles.rays, size]}
          resizeMode="cover"
        />
        <Image
          source={require("../../assets/illustrations/card-question.png")}
          style={{ width: width * 0.56, height: width * 0.67 }}
          resizeMode="contain"
        />
      </Animated.View>

      <Animated.View style={[localStyles.face, back, radius, backStyle]} pointerEvents="none">
        {full ? (
          <Image
            source={require("../../assets/illustrations/card-rays.png")}
            style={[localStyles.rays, size, radius, localStyles.raysSoft]}
            resizeMode="cover"
          />
        ) : null}
        {roleId ? (
          <RoleImage
            roleId={roleId}
            size={art.size}
            style={{ position: "absolute", left: art.left, top: art.top }}
          />
        ) : null}
        {full ? null : <View style={[localStyles.panel, panel]}>{children}</View>}
        {roleId ? (
          <Animated.View
            style={[localStyles.lettering, { top: art.letteringTop, height: art.lettering }, letteringStyle]}
          >
            <RoleLettering roleId={roleId} height={art.lettering} />
          </Animated.View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const localStyles = StyleSheet.create({
  face: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backfaceVisibility: "hidden",
  },
  rays: {
    position: "absolute",
    top: 0,
    left: 0,
  },
  raysSoft: {
    opacity: 0.5,
  },
  panel: {
    position: "absolute",
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  lettering: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  text: {
    fontFamily: fonts.display,
    color: colors.ink,
    textAlign: "center",
  },
});
