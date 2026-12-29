import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import BackButton from "../components/BackButton";
import FadeIn from "../components/FadeIn";
import GradientScreen from "../components/GradientScreen";
import HelpModal from "../components/HelpModal";
import InfoButton from "../components/InfoButton";
import PrimaryButton from "../components/PrimaryButton";
import ScreenTitle from "../components/ScreenTitle";
import SimilaritySlider from "../components/SimilaritySlider";
import Toggle from "../components/Toggle";
import { useI18n } from "../i18n";
import { formatRoleCount, ROLES } from "../services/roles";
import { getThemes } from "../services/wordSelector";
import { colors } from "../theme/theme";
import { useStyles } from "../theme/layout";

export default function SettingsScreen({
  themeIds,
  playerCount,
  roleCounts,
  similarity,
  onChangeSimilarity,
  showRoles,
  onChangeShowRoles,
  onStart,
  onBack,
}) {
  const { t } = useI18n();
  const [showHelp, setShowHelp] = useState(false);
  const themeLabel =
    themeIds.length > 1
      ? t("themeSurprise", { count: themeIds.length })
      : getThemes().find((theme) => theme.id === themeIds[0])?.label;
  const { styles } = useStyles(({ wp, hp, fs, page }) => ({
    container: {
      flex: 1,
      paddingHorizontal: page.paddingHorizontal,
      paddingTop: page.paddingTop,
    },
    scroll: {
      flex: 1,
    },
    recap: {
      borderWidth: wp(2),
      borderStyle: "dashed",
      borderColor: "rgba(255,255,255,0.22)",
      borderRadius: fs(22),
      paddingVertical: hp(14),
      paddingHorizontal: wp(18),
      gap: hp(10),
      marginTop: hp(14),
    },
    recapTitle: {
      fontSize: fs(13),
      fontWeight: "800",
      letterSpacing: wp(1),
      color: colors.textMuted,
    },
    chips: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: wp(8),
    },
    chip: {
      paddingVertical: hp(7),
      paddingHorizontal: wp(12),
      borderRadius: fs(12),
    },
    chipText: {
      fontSize: fs(14),
      fontWeight: "700",
    },
    footer: {
      paddingTop: hp(12),
      paddingBottom: hp(24),
    },
  }));

  const chips = [
    {
      key: "players",
      label: t("playersCount", { count: playerCount }),
      background: colors.roles.citoyen.background,
      color: colors.textPrimary,
    },
    ...ROLES.filter((role) => role.id !== "citoyen" && (roleCounts[role.id] || 0) > 0).map((role) => ({
      key: role.id,
      label: formatRoleCount(role.id, roleCounts[role.id]),
      background: role.colors.background,
      color: role.colors.accent,
    })),
    ...(themeLabel
      ? [{ key: "theme", label: t("themeChip", { theme: themeLabel }), background: colors.surface, color: colors.textPrimary }]
      : []),
  ];

  return (
    <GradientScreen variant="setup">
      <View style={styles.container}>
        <BackButton onPress={onBack} />
        <InfoButton onPress={() => setShowHelp(true)} />

        <ScreenTitle title={t("settingsTitle").toUpperCase()} subtitle={t("settingsSubtitle")} from="right" />

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <FadeIn from="right" delay={80}>
            <SimilaritySlider value={similarity} onChange={onChangeSimilarity} themeIds={themeIds} />
          </FadeIn>

          <FadeIn from="right" delay={160}>
            <Toggle
              label={t("hiddenRoles")}
              info={t("hiddenRolesInfo")}
              alwaysShowInfo
              value={!showRoles}
              onValueChange={(hideRoles) => onChangeShowRoles(!hideRoles)}
            />
          </FadeIn>

          <FadeIn from="right" delay={240} style={styles.recap}>
            <Text style={styles.recapTitle}>{t("yourGame").toUpperCase()}</Text>
            <View style={styles.chips}>
              {chips.map((chip) => (
                <View key={chip.key} style={[styles.chip, { backgroundColor: chip.background }]}>
                  <Text style={[styles.chipText, { color: chip.color }]}>{chip.label}</Text>
                </View>
              ))}
            </View>
          </FadeIn>
        </ScrollView>

        <FadeIn delay={320} style={styles.footer}>
          <PrimaryButton label={t("go")} onPress={onStart} />
        </FadeIn>

        <HelpModal
          visible={showHelp}
          title={t("settingsHelpTitle")}
          lead={t("settingsHelpLead")}
          sections={[
            { title: t("wordProximity"), text: t("wordProximityHelp") },
            { title: t("hiddenRoles"), text: t("hiddenRolesHelp") },
          ]}
          onClose={() => setShowHelp(false)}
        />
      </View>
    </GradientScreen>
  );
}
