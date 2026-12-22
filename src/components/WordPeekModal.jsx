import { useEffect, useState } from "react";
import { Modal, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useI18n } from "../i18n";
import { getRole } from "../services/roles";
import { capitalizeWord } from "../services/wordSelector";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import FadeIn from "./FadeIn";
import PrimaryButton from "./PrimaryButton";

// Pour revoir son mot pendant la partie. En deux temps : d'abord le nom du
// joueur, le temps qu'il prenne le telephone, puis le mot. Fermer cache tout.
export default function WordPeekModal({ player, showRoles = true, onClose }) {
  const { t } = useI18n();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    setShown(false);
  }, [player?.id]);

  const { styles, fs } = useStyles(({ wp, hp, fs, shadows, page }) => ({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(8, 6, 28, 0.82)",
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: page.paddingHorizontal,
    },
    sheet: {
      width: "100%",
      backgroundColor: colors.sheet,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: fs(24),
      paddingVertical: hp(24),
      paddingHorizontal: wp(20),
      alignItems: "center",
      gap: hp(14),
      ...shadows.card,
    },
    name: {
      fontFamily: fonts.display,
      fontSize: fs(36),
      lineHeight: fs(40),
      paddingTop: fs(6),
      color: colors.textPrimary,
      textAlign: "center",
    },
    lead: {
      fontSize: fs(15),
      color: colors.textSecondary,
      textAlign: "center",
    },
    card: {
      width: "100%",
      minHeight: hp(190),
      backgroundColor: colors.card,
      borderRadius: fs(22),
      alignItems: "center",
      justifyContent: "center",
      gap: hp(12),
      paddingVertical: hp(20),
      paddingHorizontal: wp(16),
      boxShadow: `0px 0px 0px ${fs(4)}px ${colors.primary}`,
    },
    wordLabel: {
      fontSize: fs(13),
      fontWeight: "800",
      letterSpacing: wp(2),
      color: colors.roles.citoyen.solid,
    },
    word: {
      fontFamily: fonts.display,
      fontSize: fs(44),
      lineHeight: fs(50),
      paddingTop: fs(6),
      color: colors.ink,
      textAlign: "center",
    },
    noWord: {
      fontSize: fs(20),
      fontWeight: "800",
      color: colors.ink,
      textAlign: "center",
    },
    roleChip: {
      paddingVertical: hp(7),
      paddingHorizontal: wp(14),
      borderRadius: fs(14),
    },
    roleChipText: {
      fontSize: fs(14),
      fontWeight: "800",
    },
    buttons: {
      width: "100%",
      gap: hp(8),
    },
  }));

  const role = player ? getRole(player.roleId) : null;

  return (
    <Modal visible={Boolean(player)} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        {player && role ? (
          <FadeIn key={shown ? "shown" : "hidden"} from="pop" style={styles.sheet}>
            <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">
              {player.name.toUpperCase()}
            </Text>

            {shown ? (
              <View style={styles.card}>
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
              </View>
            ) : (
              <>
                <Ionicons name="eye-off-outline" size={fs(40)} color={colors.primaryText} />
                <Text style={styles.lead}>{t("peekOnlyYou")}</Text>
              </>
            )}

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
