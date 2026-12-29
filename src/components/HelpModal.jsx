import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useI18n } from "../i18n";
import { getRole } from "../services/roles";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { RoleLettering, RolePortrait } from "./Artwork";
import PrimaryButton from "./PrimaryButton";

// sections : { title, text, color } ou { roleId, text }. Avec un role, la carte
// prend sa couleur et montre son portrait et son nom dessine.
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
      color: colors.textSecondary,
      lineHeight: hp(21),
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
    roleSection: {
      flexDirection: "row",
      alignItems: "center",
      gap: wp(14),
      paddingVertical: hp(12),
      paddingLeft: wp(12),
      paddingRight: wp(14),
      borderWidth: 1.5,
      borderRadius: fs(20),
    },
    roleCopy: {
      flex: 1,
      gap: hp(6),
    },
    roleText: {
      fontSize: fs(14),
      fontWeight: "500",
      color: colors.textPrimary,
      lineHeight: hp(19),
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

            {sections.map((section) => {
              if (section.roleId) {
                const { background, border } = getRole(section.roleId).colors;
                return (
                  <View
                    key={section.roleId}
                    style={[styles.section, styles.roleSection, { backgroundColor: background, borderColor: border }]}
                  >
                    <RolePortrait roleId={section.roleId} size={fs(84)} />
                    <View style={styles.roleCopy}>
                      <RoleLettering roleId={section.roleId} height={fs(28)} />
                      <Text style={styles.roleText}>{section.text}</Text>
                    </View>
                  </View>
                );
              }
              return (
                <View key={section.title} style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: section.color ?? colors.primaryText }]}>
                    {section.title}
                  </Text>
                  <Text style={styles.sectionText}>{section.text}</Text>
                </View>
              );
            })}
          </ScrollView>

          <View style={styles.actions}>
            <PrimaryButton label={t("ok")} onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
