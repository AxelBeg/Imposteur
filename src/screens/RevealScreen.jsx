import { useState } from "react";
import { Text, View } from "react-native";
import BackButton from "../components/BackButton";
import ConfirmModal from "../components/ConfirmModal";
import FadeIn from "../components/FadeIn";
import GradientScreen from "../components/GradientScreen";
import PrimaryButton from "../components/PrimaryButton";
import WordCard, { CARD_RATIO } from "../components/WordCard";
import { useI18n } from "../i18n";
import { trackGameAbandoned } from "../services/analytics";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";

// Distribution des mots, un joueur a la fois. Le mot est sous une carte : un
// appui la retourne et le mot reste visible jusqu'a « Joueur suivant », qui
// ne s'active qu'une fois le mot vu (revealed). Le joueur suivant retrouve
// une carte cachee (l'ecran est remonte a chaque joueur).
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
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const player = game.players[playerIndex];
  const total = game.players.length;
  const isLastPlayer = playerIndex === total - 1;

  const { styles, wp } = useStyles(({ wp, hp, fs, shadows, page }) => ({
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
      maxHeight: wp(342) * CARD_RATIO,
      alignItems: "center",
      // Place pour le personnage, qui depasse de la carte. La meme pour tous :
      // la carte cachee ne doit rien reveler.
      marginTop: hp(72),
    },
    tapHint: {
      marginTop: hp(24),
      fontSize: fs(16),
      fontWeight: "700",
      color: colors.textPrimary,
      textAlign: "center",
    },
    // Garde sa place une fois la carte retournee, pour que rien ne bouge.
    tapHintHidden: {
      opacity: 0,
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

  // La plus grande carte au bon format qui tient dans la place disponible.
  const [slot, setSlot] = useState(null);
  const cardWidth = slot ? Math.min(slot.width, slot.height / CARD_RATIO) : wp(342);
  const onSlotLayout = ({ nativeEvent }) => {
    const { width, height } = nativeEvent.layout;
    setSlot((prev) => (prev?.width === width && prev?.height === height ? prev : { width, height }));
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

        <FadeIn from="rise" delay={250} style={styles.cardArea} onLayout={onSlotLayout}>
          <WordCard
            player={player}
            showRoles={showRoles}
            width={cardWidth}
            revealed={revealed}
            onReveal={onReveal}
          />
        </FadeIn>

        {/* Deja lu par le lecteur d'ecran comme libelle de la carte. */}
        <FadeIn delay={350} aria-hidden importantForAccessibility="no-hide-descendants">
          <Text style={[styles.tapHint, revealed && styles.tapHintHidden]}>{t("revealTap")}</Text>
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
