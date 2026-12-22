import { useEffect, useState } from "react";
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

export default function ThemesScreen({ themeId, onSelectTheme, onNext, onBack }) {
  const { t } = useI18n();
  const [showHelp, setShowHelp] = useState(false);
  const { isUnlocked, freeThemeId } = useThemeAccess();

  useEffect(() => {
    if (!isUnlocked(themeId)) onSelectTheme(freeThemeId);
  }, [themeId, isUnlocked, freeThemeId, onSelectTheme]);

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
          selectedThemeId={themeId}
          onSelect={onSelectTheme}
        />

        <FadeIn delay={420} style={styles.footer}>
          <PrimaryButton label={t("next")} onPress={onNext} disabled={!isUnlocked(themeId)} />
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
          ]}
          onClose={() => setShowHelp(false)}
        />
      </View>
    </GradientScreen>
  );
}
