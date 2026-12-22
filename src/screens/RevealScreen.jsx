import { useRef, useState } from "react";
import { Animated, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import BackButton from "../components/BackButton";
import ConfirmModal from "../components/ConfirmModal";
import FadeIn from "../components/FadeIn";
import GradientScreen from "../components/GradientScreen";
import PrimaryButton from "../components/PrimaryButton";
import { useI18n } from "../i18n";
import { trackGameAbandoned } from "../services/analytics";
import { getRole } from "../services/roles";
import { capitalizeWord } from "../services/wordSelector";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { useReduceMotion } from "../theme/motion";

// Distribution des mots, un joueur a la fois. Le mot est sous une carte : il
// ne s'affiche que tant que le joueur garde le doigt dessus, puis la carte se
// retourne. « Joueur suivant » ne s'active qu'une fois le mot vu (revealed).
export default function RevealScreen({
  game,
  playerIndex,
  showRoles = true,
  revealed,
  onReveal,
  onNext,
  onLeave,
}) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const flip = useRef(new Animated.Value(0)).current;
  const player = game.players[playerIndex];
  const role = getRole(player.roleId);
  const total = game.players.length;
  const isLastPlayer = playerIndex === total - 1;

  const { styles, fs, hp } = useStyles(({ wp, hp, fs, shadows, page }) => ({
    container: {
      flex: 1,
      paddingHorizontal: page.paddingHorizontal,
      paddingTop: hp(22),
      alignItems: "center",
    },
    progress: {
      flexDirection: "row",
      alignItems: "center",
      gap: wp(10),
      height: fs(44),
    },
    bars: {
      flexDirection: "row",
      gap: wp(5),
      width: wp(Math.min(160, total * 26)),
    },
    bar: {
      flex: 1,
      height: hp(6),
      borderRadius: hp(3),
    },
    progressText: {
      fontSize: fs(13),
      fontWeight: "700",
      color: colors.textMuted,
    },
    turnOf: {
      marginTop: hp(18),
      fontSize: fs(14),
      fontWeight: "800",
      letterSpacing: wp(2),
      color: colors.textMuted,
      textAlign: "center",
    },
    name: {
      fontFamily: fonts.display,
      fontSize: fs(60),
      lineHeight: fs(66),
      paddingTop: fs(8),
      color: colors.textPrimary,
      textAlign: "center",
      textShadowColor: "rgba(0,0,0,0.35)",
      textShadowOffset: { width: 0, height: fs(4) },
      textShadowRadius: 0,
    },
    lookAway: {
      fontSize: fs(15),
      color: colors.textSecondary,
      textAlign: "center",
    },
    cardArea: {
      width: "100%",
      flex: 1,
      maxHeight: hp(390),
      marginTop: hp(20),
    },
    cardPress: {
      flex: 1,
    },
    face: {
      ...StyleSheet.absoluteFillObject,
      borderRadius: fs(32),
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: wp(24),
      gap: hp(14),
      overflow: "hidden",
      backfaceVisibility: "hidden",
    },
    front: {
      backgroundColor: colors.primary,
      experimental_backgroundImage: "linear-gradient(160deg, #FFDB6E 0%, #FFB21F 100%)",
      ...shadows.raised(colors.primaryShadow, 8),
    },
    back: {
      backgroundColor: colors.card,
      boxShadow: `0px 0px 0px ${fs(4)}px ${colors.primary}, 0px 0px ${fs(60)}px rgba(255,197,61,0.35)`,
    },
    decor: {
      position: "absolute",
      fontFamily: fonts.display,
      color: "rgba(160,90,0,0.16)",
    },
    mascotCircle: {
      width: fs(120),
      height: fs(120),
      borderRadius: fs(60),
      backgroundColor: colors.card,
      alignItems: "center",
      justifyContent: "center",
      boxShadow: `0px ${hp(6)}px ${hp(16)}px rgba(120,60,0,0.25)`,
    },
    mascot: {
      width: fs(100),
      height: fs(100),
    },
    holdRow: {
      alignItems: "center",
      gap: hp(6),
    },
    holdText: {
      fontSize: fs(18),
      fontWeight: "800",
      color: colors.ink,
      textAlign: "center",
      flexShrink: 1,
    },
    holdHint: {
      fontSize: fs(14),
      color: "#4A3A12",
      textAlign: "center",
    },
    wordLabel: {
      fontSize: fs(14),
      fontWeight: "800",
      letterSpacing: wp(2),
      color: colors.roles.citoyen.solid,
    },
    word: {
      fontFamily: fonts.display,
      fontSize: fs(50),
      lineHeight: fs(56),
      paddingTop: fs(8),
      color: colors.ink,
      textAlign: "center",
    },
    noWord: {
      fontSize: fs(22),
      fontWeight: "800",
      color: colors.ink,
      textAlign: "center",
    },
    roleChip: {
      paddingVertical: hp(8),
      paddingHorizontal: wp(16),
      borderRadius: fs(16),
    },
    roleChipText: {
      fontSize: fs(15),
      fontWeight: "800",
    },
    releaseHint: {
      marginTop: hp(8),
      fontSize: fs(14),
      color: colors.inkSecondary,
    },
    footer: {
      width: "100%",
      gap: hp(10),
      paddingTop: hp(16),
      paddingBottom: hp(20),
    },
    footerHint: {
      fontSize: fs(13),
      color: colors.textMuted,
      textAlign: "center",
    },
  }));

  const animateTo = (toValue, duration) => {
    if (reduce) {
      flip.setValue(toValue);
      return;
    }
    Animated.timing(flip, { toValue, duration, useNativeDriver: true }).start();
  };

  const press = () => {
    animateTo(1, 220);
    if (!revealed) onReveal();
  };

  const release = () => animateTo(0, 160);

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
    <GradientScreen variant="night">
      <View style={styles.container}>
        <BackButton icon="close" onPress={() => setShowLeaveConfirm(true)} />

        <FadeIn style={styles.progress}>
          <View style={styles.bars} accessible={false}>
            {game.players.map((entry, index) => (
              <View
                key={entry.id}
                style={[
                  styles.bar,
                  {
                    backgroundColor:
                      index < playerIndex
                        ? colors.primary
                        : index === playerIndex
                          ? colors.textPrimary
                          : "rgba(255,255,255,0.22)",
                  },
                ]}
              />
            ))}
          </View>
          <Text style={styles.progressText}>
            {t("revealProgress", { n: playerIndex + 1, total })}
          </Text>
        </FadeIn>

        <FadeIn>
          <Text style={styles.turnOf}>{t("revealTurnOf").toUpperCase()}</Text>
        </FadeIn>
        <FadeIn from="zoom" delay={100} style={{ width: "100%" }}>
          <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">
            {player.name.toUpperCase()}
          </Text>
        </FadeIn>
        <FadeIn delay={200}>
          <Text style={styles.lookAway}>{t("revealLookAway")}</Text>
        </FadeIn>

        <FadeIn from="rise" delay={250} style={styles.cardArea}>
          <Pressable
            style={styles.cardPress}
            onPressIn={press}
            onPressOut={release}
            accessibilityRole="button"
            accessibilityLabel={t("revealHold")}
            accessibilityHint={t("revealA11y")}
          >
            <Animated.View style={[styles.face, styles.front, frontStyle]} pointerEvents="none">
              <Text style={[styles.decor, { fontSize: fs(220), top: -hp(30), right: -fs(10) }]}>?</Text>
              <Text style={[styles.decor, { fontSize: fs(180), bottom: -hp(60), left: -fs(20), color: "rgba(160,90,0,0.12)" }]}>
                ?
              </Text>
              <View style={styles.mascotCircle}>
                <Image source={require("../../assets/logo_head.png")} style={styles.mascot} resizeMode="contain" />
              </View>
              <View style={styles.holdRow}>
                <Ionicons name="hand-left-outline" size={fs(28)} color={colors.ink} />
                <Text style={styles.holdText}>{t("revealHold")}</Text>
              </View>
              <Text style={styles.holdHint}>{t("revealHoldHint")}</Text>
            </Animated.View>

            <Animated.View style={[styles.face, styles.back, backStyle]} pointerEvents="none">
              {role.hasWord ? (
                <>
                  <Text style={styles.wordLabel}>{t("revealYourWord").toUpperCase()}</Text>
                  <Text style={styles.word} numberOfLines={3} adjustsFontSizeToFit>
                    {capitalizeWord(player.word).toUpperCase()}
                  </Text>
                </>
              ) : (
                <Text style={styles.noWord}>{t("noWord")}</Text>
              )}
              {showRoles ? (
                <View style={[styles.roleChip, { backgroundColor: role.colors.soft }]}>
                  <Text style={[styles.roleChipText, { color: role.colors.solid }]}>
                    {t("revealRole", { role: role.label })}
                  </Text>
                </View>
              ) : null}
              <Text style={styles.releaseHint}>{t("revealRelease")}</Text>
            </Animated.View>
          </Pressable>
        </FadeIn>

        <FadeIn delay={450} style={styles.footer}>
          <PrimaryButton
            label={isLastPlayer ? t("finish") : t("nextPlayer")}
            onPress={onNext}
            disabled={!revealed}
          />
          <Text style={styles.footerHint}>
            {!revealed
              ? t("revealNextLocked")
              : isLastPlayer
                ? t("revealLastUnlocked")
                : t("revealNextUnlocked")}
          </Text>
        </FadeIn>

        <ConfirmModal
          visible={showLeaveConfirm}
          title={t("leaveConfirm")}
          confirmLabel={t("ok")}
          onConfirm={() => {
            trackGameAbandoned({
              screen: "reveal",
              game,
              extra: { reveal_index: playerIndex, revealed },
            });
            onLeave();
          }}
          onCancel={() => setShowLeaveConfirm(false)}
        />
      </View>
    </GradientScreen>
  );
}
