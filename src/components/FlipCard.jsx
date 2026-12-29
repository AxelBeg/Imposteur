import { useEffect, useRef } from "react";
import { Animated, Easing, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { getRole } from "../services/roles";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { useReduceMotion } from "../theme/motion";
import { RoleImage, RoleLettering } from "./Artwork";

// Format de la carte (hauteur / largeur), le meme sur tous les telephones.
export const CARD_RATIO = 1.04;

// Epaisseur de la carte. React Native n'a pas de translateZ : la tranche est
// un empilement de plans, decales selon l'angle comme le serait un vrai bloc.
// Au repos la carte est vue un peu d'en haut (tranche visible en bas) ; de
// profil, c'est toute l'epaisseur qu'on voit.
const SLICES = 9;
const PERSPECTIVE = 1000;
const STEPS = 24;
const TURN = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);

// Valeur suivant l'angle de la carte (0 a PI) pendant qu'elle se retourne.
const byAngle = (flip, fn) =>
  flip.interpolate({ inputRange: TURN, outputRange: TURN.map((t) => fn(t * Math.PI)) });

// Rotation d'un plan de la carte. A mi-course il passe de 90 a -90 degres : la
// meme forme, vue de l'autre cote, donc jamais en miroir.
const HALF_TURN = {
  inputRange: [0, 0.5, 0.5001, 1],
  outputRange: ["0deg", "90deg", "-90deg", "0deg"],
};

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
    Animated.timing(ownFlip, {
      toValue,
      duration: 450,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [revealed, reduce]);

  const { styles, hp } = useStyles(({ fs, hp }) => ({
    front: {
      overflow: "hidden",
      backgroundColor: colors.primary,
      experimental_backgroundImage: "linear-gradient(160deg, #FFDB6E 0%, #FFB21F 100%)",
    },
    // Ombre portee : tourne avec la carte.
    shadow: {
      boxShadow: `0px ${hp(8)}px ${hp(22)}px rgba(0,0,0,0.28)`,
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
      }
    : styles.backNeutral;

  const lip = hp(8);
  const depth = 20 * k;
  const rotateY = flip.interpolate(HALF_TURN);
  // Plan a la profondeur z : 0.5 cote « ? », -0.5 cote role.
  const planeAt = (z) => [
    { perspective: PERSPECTIVE },
    { translateX: byAngle(flip, (angle) => z * depth * Math.sin(angle)) },
    { translateY: byAngle(flip, (angle) => lip * (0.5 - z * Math.cos(angle))) },
    { rotateY },
  ];
  const frontStyle = {
    opacity: flip.interpolate({ inputRange: [0, 0.5, 0.5001, 1], outputRange: [1, 1, 0, 0] }),
    transform: planeAt(0.5),
  };
  const backStyle = {
    opacity: flip.interpolate({ inputRange: [0, 0.5, 0.5001, 1], outputRange: [0, 0, 1, 1] }),
    transform: planeAt(-0.5),
  };
  // Chaque face s'assombrit quand elle se detourne de la lumiere.
  const shade = { opacity: byAngle(flip, (angle) => 0.5 * (1 - Math.abs(Math.cos(angle)))) };
  // La tranche ne prend la couleur du role qu'une fois sa face visible, pour ne
  // pas le trahir avant.
  const edgeFade = (inputRange, outputRange) =>
    flip.interpolate({ inputRange, outputRange, extrapolate: "clamp" });
  // Le jaune s'efface une fois recouvert, sinon il depasse en lisere.
  const edgeFill = (shape) =>
    roleColors ? (
      <>
        <Animated.View
          style={[localStyles.edgeFill, shape, { opacity: edgeFade([0, 0.7, 0.75, 1], [1, 1, 0, 0]) }]}
        />
        <Animated.View
          style={[
            localStyles.edgeFill,
            shape,
            { backgroundColor: roleColors.cardEdge, opacity: edgeFade([0, 0.5, 0.7, 1], [0, 0, 1, 1]) },
          ]}
        />
      </>
    ) : (
      <View style={[localStyles.edgeFill, shape]} />
    );
  // De profil, le bord proche est agrandi par la perspective.
  const profileScale =
    size.height / (size.height - lip) / (1 - (width / 2 - radius.borderRadius) / PERSPECTIVE);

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
      <Animated.View
        style={[localStyles.face, styles.shadow, radius, { transform: planeAt(0) }]}
        pointerEvents="none"
      />
      {/* Exactement de profil, les plans n'ont plus de largeur : cette bande
          garde la tranche pleine. */}
      <Animated.View
        style={[
          localStyles.profile,
          {
            left: (width - depth) / 2,
            width: depth,
            top: lip,
            bottom: 0,
            transform: [
              { scaleX: byAngle(flip, Math.sin) },
              {
                scaleY: flip.interpolate({
                  inputRange: [0, 0.49, 0.5, 0.51, 1],
                  outputRange: [1, 1, profileScale, 1, 1],
                }),
              },
            ],
          },
        ]}
        pointerEvents="none"
      >
        {edgeFill()}
      </Animated.View>
      {Array.from({ length: SLICES }, (_, i) => (
        <Animated.View
          key={i}
          style={[localStyles.face, { transform: planeAt(0.5 - i / (SLICES - 1)) }]}
          pointerEvents="none"
        >
          {edgeFill(radius)}
        </Animated.View>
      ))}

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
        <Animated.View style={[localStyles.edgeFill, shade]} />
      </Animated.View>

      <Animated.View style={[localStyles.face, back, radius, backStyle]} pointerEvents="none">
        {full ? (
          <Image
            source={require("../../assets/illustrations/card-rays.png")}
            style={[localStyles.rays, size, radius, localStyles.raysSoft]}
            resizeMode="cover"
          />
        ) : null}
        {/* Sous le personnage, qui depasse de la carte. */}
        {roleColors ? (
          <Animated.View
            style={[localStyles.edgeFill, radius, { backgroundColor: roleColors.cardEdge }, shade]}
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
  },
  profile: {
    position: "absolute",
  },
  edgeFill: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.primaryShadow,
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
