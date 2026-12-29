import { useState } from "react";
import { Text, View } from "react-native";
import BackButton from "../components/BackButton";
import ConfirmModal from "../components/ConfirmModal";
import FadeIn from "../components/FadeIn";
import GradientScreen from "../components/GradientScreen";
import PrimaryButton from "../components/PrimaryButton";
import { CARD_RATIO } from "../components/FlipCard";
import WordCard from "../components/WordCard";
import { useI18n } from "../i18n";
import { trackGameAbandoned } from "../services/analytics";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";

// Distribution des mots, un joueur a la fois. Le mot est sous une carte : un
// appui (ou « Voir mon mot ») la retourne et le mot reste visible jusqu'a « Joueur suivant », qui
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
  const isLastPlayer = playerIndex === game.players.length - 1;

  const { styles, wp } = useStyles(({ wp, hp, fs, shadows, page }) => ({
    container: {
      flex: 1,
      paddingHorizontal: page.paddingHorizontal,
      // « Au tour de » a hauteur de la croix (BackButton).
      paddingTop: hp(70),
      alignItems: "center"
    },
    turnOf: {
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
      paddingTop: fs(15),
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
      justifyContent: "center",
      alignItems: "center",
    },
    showWord: {
      width: wp(250),
      marginTop: hp(24),
    },
    // Garde sa place une fois la carte retournee, pour que rien ne bouge.
    showWordHidden: {
      opacity: 0,
    },
    footer: {
      width: "100%",
      gap: hp(10),
      paddingTop: hp(12),
      paddingBottom: hp(20),
    },
  }));

  // La plus grande carte au bon format qui tient dans la place disponible.
  const [slot, setSlot] = useState(null);
  const cardWidth = slot ? Math.min(slot.width, slot.height / CARD_RATIO) * 0.9 : wp(342);
  const onSlotLayout = ({ nativeEvent }) => {
    const { width, height } = nativeEvent.layout;
    setSlot((prev) => (prev?.width === width && prev?.height === height ? prev : { width, height }));
  };

  return (
    <GradientScreen variant="night">
      <View style={styles.container}>
        <BackButton icon="close" onPress={() => setShowLeaveConfirm(true)} />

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

        <FadeIn delay={450} style={styles.footer}>
          {revealed ?
            (<PrimaryButton
              label={isLastPlayer ? t("finish") : t("nextPlayer")}
              onPress={onNext}
            />)
            :
            (<PrimaryButton
              label={t("peekShow").toUpperCase()}
              onPress={onReveal}
              style={revealed && styles.showWordHidden}
            />)
          }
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
