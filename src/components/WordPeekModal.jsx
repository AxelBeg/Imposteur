import { useEffect, useState } from "react";
import { Modal, Text, View } from "react-native";
import { useI18n } from "../i18n";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import FadeIn from "./FadeIn";
import PrimaryButton from "./PrimaryButton";
import { CARD_RATIO } from "./FlipCard";
import WordCard from "./WordCard";

// Pour revoir son mot pendant la partie. En deux temps, comme a la
// distribution : d'abord la carte cachee sous le nom du joueur, le temps qu'il
// prenne le telephone, puis le mot. Fermer cache tout.
export default function WordPeekModal({ player, showRoles = true, onClose }) {
  const { t } = useI18n();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    setShown(false);
  }, [player?.id]);

  const { styles, hp, wp } = useStyles(({ hp, fs, page }) => ({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(8, 6, 28, 0.97)",
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: page.paddingHorizontal,
    },
    content: {
      width: "100%",
      alignItems: "center",
    },
    name: {
      fontFamily: fonts.display,
      fontSize: fs(48),
      lineHeight: fs(54),
      paddingTop: fs(12),
      color: colors.textPrimary,
      textAlign: "center",
    },
    lead: {
      fontSize: fs(15),
      color: colors.textSecondary,
      textAlign: "center",
    },
    // Garde sa place une fois la carte retournee, pour que rien ne bouge.
    leadHidden: {
      opacity: 0,
    },
    // En haut, la place du personnage qui depasse de la carte.
    card: {
      marginTop: hp(72),
      marginBottom: hp(32),
    },
    buttons: {
      width: "100%",
      minHeight: hp(120),
      gap: hp(8),
    },
  }));

  const cardWidth = Math.min(wp(342), hp(356) / CARD_RATIO);

  return (
    <Modal visible={Boolean(player)} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        {player ? (
          <FadeIn key={player.id} from="pop" style={styles.content}>
            <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">
              {player.name.toUpperCase()}
            </Text>
            <Text style={[styles.lead, shown && styles.leadHidden]}>{t("peekOnlyYou")}</Text>

            <View style={styles.card}>
              <WordCard
                player={player}
                showRoles={showRoles}
                width={cardWidth}
                revealed={shown}
                onReveal={() => setShown(true)}
              />
            </View>

            <View style={styles.buttons}>
              {shown ? (
                <PrimaryButton label={t("peekHide")} onPress={onClose} />
              ) : (
                <>
                  <PrimaryButton label={t("peekShow")} onPress={() => setShown(true)} />
                  <PrimaryButton label={t("cancel")} variant="link" onPress={onClose} />
                </>
              )}
            </View>
          </FadeIn>
        ) : null}
      </View>
    </Modal>
  );
}
