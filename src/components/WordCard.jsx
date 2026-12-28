import { useEffect, useRef } from "react";
import { Animated, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useI18n } from "../i18n";
import { getRole } from "../services/roles";
import { capitalizeWord } from "../services/wordSelector";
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

// Carte du mot d'un joueur, a la distribution et pour revoir son mot. Un appui
// la retourne (onReveal) ; revealed dit quelle face est visible. Le personnage
// depasse en haut de 58/360 de la largeur : laisser la place, toujours la meme
// pour que la carte cachee ne revele rien.
export default function WordCard({ player, showRoles = true, width, revealed, onReveal }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const flip = useRef(new Animated.Value(revealed ? 1 : 0)).current;
  const role = getRole(player.roleId);
  // Roles caches : rien sur la carte ne doit trahir le camp. Le fantome, lui,
  // sait deja qu'il n'a pas de mot.
  const showArt = showRoles || !role.hasWord;

  useEffect(() => {
    const toValue = revealed ? 1 : 0;
    if (reduce) {
      flip.setValue(toValue);
      return;
    }
    Animated.timing(flip, { toValue, duration: 260, useNativeDriver: true }).start();
  }, [revealed, reduce]);

  const { styles } = useStyles(({ fs, shadows }) => ({
    face: {
      ...StyleSheet.absoluteFill,
      alignItems: "center",
      justifyContent: "center",
      backfaceVisibility: "hidden",
    },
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
    backRole: {
      backgroundColor: role.colors.banner,
      experimental_backgroundImage: role.colors.card,
      ...shadows.raised(role.colors.cardEdge, 8),
    },
    rays: {
      position: "absolute",
      top: 0,
      left: 0,
    },
    wordPanel: {
      position: "absolute",
      backgroundColor: colors.card,
      alignItems: "center",
      justifyContent: "center",
    },
    wordLabel: {
      fontWeight: "800",
      color: colors.inkSecondary,
    },
    word: {
      fontFamily: fonts.display,
      color: colors.ink,
      textAlign: "center",
    },
    noWord: {
      fontWeight: "800",
      color: colors.ink,
      textAlign: "center",
    },
    lettering: {
      position: "absolute",
      left: 0,
      right: 0,
      alignItems: "center",
      justifyContent: "flex-end",
    },
  }));

  // Dimensions en points et non en % : sur mobile, un % ignore les marges
  // interieures et les rayons s'arretaient avant le bord.
  const size = { width, height: width * CARD_RATIO };
  // Dessinee sur une carte de 360 de large : k convertit a la taille reelle.
  const k = width / 360;
  const radius = { borderRadius: 34 * k };
  const panel = showArt
    ? { left: 14 * k, right: 14 * k, top: 164 * k, bottom: 14 * k, borderRadius: 22 * k, paddingTop: 26 * k }
    : { left: 0, right: 0, top: 0, bottom: 0, ...radius };
  const word = role.hasWord ? capitalizeWord(player.word).toUpperCase() : "";
  const fit = fitWord(word, 300 * k, (showArt ? 108 : 230) * k, (showArt ? 62 : 74) * k);
  const content = role.hasWord ? `${t("revealYourWord")} ${capitalizeWord(player.word)}` : t("noWord");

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
      disabled={revealed}
      accessibilityRole={revealed ? "text" : "button"}
      accessibilityLabel={
        revealed ? (showArt ? `${role.label}. ${content}` : content) : t("revealTap")
      }
      accessibilityHint={revealed ? undefined : t("revealA11y")}
    >
      <Animated.View style={[styles.face, styles.front, radius, frontStyle]} pointerEvents="none">
        <Image
          source={require("../../assets/illustrations/card-rays.png")}
          style={[styles.rays, size]}
          resizeMode="cover"
        />
        <Image
          source={require("../../assets/illustrations/card-question.png")}
          style={{ width: width * 0.56, height: width * 0.67 }}
          resizeMode="contain"
        />
      </Animated.View>

      <Animated.View
        style={[styles.face, showArt ? styles.backRole : styles.backNeutral, radius, backStyle]}
        pointerEvents="none"
      >
        {showArt ? (
          <RoleImage
            roleId={role.id}
            size={222 * k}
            style={{ position: "absolute", left: 69 * k, top: -58 * k }}
          />
        ) : null}
        <View style={[styles.wordPanel, panel]}>
          {role.hasWord ? (
            <>
              <Text style={[styles.wordLabel, { fontSize: 15 * k, letterSpacing: 2 * k }]}>
                {t("revealYourWord").toUpperCase()}
              </Text>
              <Text
                style={[
                  styles.word,
                  {
                    width: 312 * k,
                    fontSize: fit.size,
                    lineHeight: fit.size * 1.12,
                    paddingTop: fit.size * 0.14,
                  },
                ]}
                numberOfLines={fit.lines}
                adjustsFontSizeToFit
                maxFontSizeMultiplier={1}
              >
                {word}
              </Text>
            </>
          ) : (
            <Text style={[styles.noWord, { fontSize: 23 * k }]}>{t("noWord")}</Text>
          )}
        </View>
        {showArt ? (
          <View style={[styles.lettering, { top: 138 * k, height: 52 * k }]}>
            <RoleLettering roleId={role.id} height={52 * k} />
          </View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}
