import { Alert, Linking, Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { LANGUAGES, useI18n } from "../i18n";
import { CONTACT_EMAIL, PRIVACY_POLICY_URL } from "../services/legal";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import PrimaryButton from "./PrimaryButton";

// Chaque langue garde son propre nom, quelle que soit celle de l'interface.
const LANGUAGE_NAMES = { fr: "Français", en: "English" };

// Parametres de l'appli, ouverts depuis l'accueil : langue, politique de
// confidentialite et contact. Ceux d'une partie sont dans SettingsScreen.
export default function AppSettingsModal({ visible, onClose }) {
  const { t, language, setLanguage } = useI18n();
  const { styles, fs } = useStyles(({ wp, hp, fs, shadows, page }) => ({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(8, 6, 28, 0.7)",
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
      gap: hp(10),
      ...shadows.card,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: fs(26),
      paddingTop: fs(4),
      color: colors.textPrimary,
      textAlign: "center",
    },
    sectionTitle: {
      fontSize: fs(14),
      fontWeight: "800",
      color: colors.textSecondary,
    },
    languages: {
      flexDirection: "row",
      gap: wp(8),
      marginBottom: hp(8),
    },
    language: {
      flex: 1,
      minHeight: hp(48),
      alignItems: "center",
      justifyContent: "center",
      borderRadius: fs(16),
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    languageSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    languageText: {
      fontSize: fs(15),
      fontWeight: "700",
      color: colors.textPrimary,
    },
    languageTextSelected: {
      color: colors.onPrimary,
    },
    row: {
      minHeight: hp(56),
      flexDirection: "row",
      alignItems: "center",
      gap: wp(12),
      paddingVertical: hp(8),
      paddingHorizontal: wp(14),
      borderRadius: fs(16),
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    rowCopy: {
      flex: 1,
    },
    rowLabel: {
      fontSize: fs(15),
      fontWeight: "700",
      color: colors.textPrimary,
    },
    rowHint: {
      fontSize: fs(13),
      color: colors.textSecondary,
    },
    close: {
      marginTop: hp(10),
    },
  }));

  const openPrivacyPolicy = () => {
    Linking.openURL(PRIVACY_POLICY_URL).catch(() => {});
  };

  const contact = () => {
    // Sans appli de messagerie, l'adresse reste a portee de main.
    Linking.openURL(
      `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t("appName"))}`
    ).catch(() => Alert.alert(t("contactUs"), CONTACT_EMAIL));
  };

  const renderRow = ({ icon, label, hint, role, onPress }) => (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      accessibilityRole={role}
      accessibilityLabel={hint ? `${label}, ${hint}` : label}
    >
      <Ionicons name={icon} size={fs(22)} color={colors.primaryText} />
      <View style={styles.rowCopy}>
        <Text style={styles.rowLabel}>{label}</Text>
        {hint ? (
          <Text style={styles.rowHint} numberOfLines={1} adjustsFontSizeToFit>
            {hint}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={fs(18)} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
        <View style={styles.sheet}>
          <Text style={styles.title} accessibilityRole="header">
            {t("appSettings")}
          </Text>

          <Text style={styles.sectionTitle}>{t("language")}</Text>
          <View style={styles.languages} accessibilityRole="radiogroup">
            {LANGUAGES.map((id) => {
              const selected = id === language;
              return (
                <TouchableOpacity
                  key={id}
                  style={[styles.language, selected && styles.languageSelected]}
                  onPress={() => setLanguage(id)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected, checked: selected }}
                >
                  <Text style={[styles.languageText, selected && styles.languageTextSelected]}>
                    {LANGUAGE_NAMES[id]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {renderRow({
            icon: "shield-checkmark-outline",
            label: t("privacyPolicy"),
            role: "link",
            onPress: openPrivacyPolicy,
          })}
          {renderRow({
            icon: "mail-outline",
            label: t("contactUs"),
            hint: CONTACT_EMAIL,
            role: "button",
            onPress: contact,
          })}

          <PrimaryButton label={t("ok")} onPress={onClose} style={styles.close} />
        </View>
      </View>
    </Modal>
  );
}
