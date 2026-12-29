import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import BackButton from "../components/BackButton";
import FadeIn from "../components/FadeIn";
import GradientScreen from "../components/GradientScreen";
import HelpModal from "../components/HelpModal";
import InfoButton from "../components/InfoButton";
import PrimaryButton from "../components/PrimaryButton";
import ScreenTitle from "../components/ScreenTitle";
import ThemeSelector from "../components/ThemeSelector";
import { useThemeAccess } from "../services/ThemeAccessContext";
import { getThemes } from "../services/wordSelector";
import { useI18n } from "../i18n";
import { colors } from "../theme/theme";
import { useStyles } from "../theme/layout";

export default function ThemesScreen({ themeIds, onChangeThemes, onNext, onBack }) {
  const { t } = useI18n();
  const [showHelp, setShowHelp] = useState(false);
  const { isUnlocked, freeThemeId } = useThemeAccess();

  useEffect(() => {
    if (themeIds.every(isUnlocked)) return;
    const unlocked = themeIds.filter(isUnlocked);
    onChangeThemes(unlocked.length > 0 ? unlocked : [freeThemeId]);
  }, [themeIds, isUnlocked, freeThemeId, onChangeThemes]);

  const addTheme = useCallback(
    (id) => onChangeThemes((current) => (current.includes(id) ? current : [...current, id])),
    [onChangeThemes]
  );

  // Le dernier theme coche ne peut pas etre decoche.
  const toggleTheme = (id) =>
    onChangeThemes((current) => {
      if (!current.includes(id)) return [...current, id];
      return current.length > 1 ? current.filter((other) => other !== id) : current;
    });

  const { styles } = useStyles(({ hp, page }) => ({
    container: {
      flex: 1,
      paddingHorizontal: page.paddingHorizontal,
      paddingTop: page.paddingTop,
      alignItems: "center",
    },
    footer: {
      width: "100%",
      alignItems: "center",
      marginTop: "auto",
      paddingTop: hp(12),
      paddingBottom: hp(24),
    },
  }));

  return (
    <GradientScreen variant="setup">
      <View style={styles.container}>
        <BackButton onPress={onBack} />
        <InfoButton onPress={() => setShowHelp(true)} />

        <ScreenTitle title={t("themeTitle").toUpperCase()} subtitle={t("themeSubtitle")} from="right" />

        <ThemeSelector
          themes={getThemes()}
          selectedThemeIds={themeIds}
          onPressTheme={toggleTheme}
          onThemeUnlocked={addTheme}
        />

        <FadeIn delay={420} style={styles.footer}>
          <PrimaryButton label={t("next")} onPress={onNext} disabled={!themeIds.every(isUnlocked)} />
        </FadeIn>

        <HelpModal
          visible={showHelp}
          title={t("themeTitle")}
          lead={t("themeHelpLead")}
          sections={[
            {
              title: t("themeHelpCitizensTitle"),
              color: colors.roles.citoyen.accent,
              text: t("themeHelpCitizens"),
            },
            {
              title: t("themeHelpImpostorTitle"),
              color: colors.roles.imposteur.accent,
              text: t("themeHelpImpostor"),
            },
            { title: t("themeHelpMultiTitle"), text: t("themeHelpMulti") },
          ]}
          onClose={() => setShowHelp(false)}
        />
      </View>
    </GradientScreen>
  );
}
