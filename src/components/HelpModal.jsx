import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useI18n } from "../i18n";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { RoleImage } from "./Artwork";
import PrimaryButton from "./PrimaryButton";

export default function HelpModal({ visible, title, lead, sections, onClose }) {
  const { t } = useI18n();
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
      maxHeight: "88%",
      backgroundColor: colors.sheet,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: fs(24),
      paddingVertical: hp(24),
      paddingHorizontal: wp(20),
      ...shadows.card,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: fs(26),
      paddingTop: fs(4),
      color: colors.textPrimary,
      textAlign: "center",
      marginBottom: hp(12),
    },
    lead: {
      fontSize: fs(15),
      fontWeight: "600",
      color: colors.textPrimary,
      lineHeight: hp(22),
      textAlign: "center",
      marginBottom: hp(18),
    },
    section: {
      width: "100%",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: fs(16),
      paddingVertical: hp(14),
      paddingHorizontal: wp(16),
      marginBottom: hp(10),
    },
    // Avec un personnage : pose sur le bord du bas, texte a droite.
    sectionWithRole: {
      flexDirection: "row",
      alignItems: "center",
      gap: wp(10),
      paddingLeft: wp(8),
      overflow: "hidden",
    },
    roleImage: {
      alignSelf: "flex-end",
      marginBottom: -hp(14),
    },
    sectionCopy: {
      flexShrink: 1,
    },
    sectionTitle: {
      fontSize: fs(14),
      fontWeight: "800",
      textTransform: "uppercase",
      letterSpacing: wp(0.6),
      marginBottom: hp(6),
    },
    sectionText: {
      fontSize: fs(14),
      fontWeight: "600",
      color: colors.textSecondary,
      lineHeight: hp(20),
    },
    actions: {
      marginTop: hp(10),
    },
  }));

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
        <View style={styles.sheet}>
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            <Text style={styles.title}>{title}</Text>
            {lead ? <Text style={styles.lead}>{lead}</Text> : null}

            {sections.map((section) => (
              <View key={section.title} style={[styles.section, section.roleId && styles.sectionWithRole]}>
                {section.roleId ? <RoleImage roleId={section.roleId} size={fs(68)} style={styles.roleImage} /> : null}
                <View style={styles.sectionCopy}>
                <Text style={[styles.sectionTitle, { color: section.color ?? colors.primaryText }]}>
                  {section.title}
                </Text>
                <Text style={styles.sectionText}>{section.text}</Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.actions}>
            <PrimaryButton label={t("ok")} onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
