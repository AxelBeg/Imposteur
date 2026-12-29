import { Text, TouchableOpacity, View } from "react-native";
import { colors } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { NUMBER_LOCALES, useI18n } from "../i18n";
import { getCombinationCount } from "../services/wordSelector";
import HelpModal from "./HelpModal";

const LEVELS = [1, 2, 3];
// Ecart entre les deux points, par niveau (negatif : ils se chevauchent).
const DOT_GAPS = { 1: 20, 2: 3, 3: -10 };

// Deux points (les deux mots) d'autant plus rapproches que le niveau est eleve.
function ProximityDots({ level, selected, styles, fs }) {
  const backgroundColor = selected ? colors.onPrimary : colors.primary;
  return (
    <View style={styles.dots} accessible={false}>
      <View style={[styles.dot, { backgroundColor }]} />
      <View style={[styles.dot, styles.dotSecond, { backgroundColor, marginLeft: fs(DOT_GAPS[level]) }]} />
    </View>
  );
}

export default function SimilaritySlider({ value, onChange, themeIds }) {
  const { t, language } = useI18n();
  const combinationCount = themeIds?.length
    ? themeIds.reduce((total, id) => total + getCombinationCount(id, value), 0)
    : null;
  const { styles, fs } = useStyles(({ wp, hp, fs, shadows }) => ({
    card: {
      width: "100%",
      marginBottom: hp(14),
      paddingVertical: hp(16),
      paddingHorizontal: wp(14),
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: fs(22),
      gap: hp(12),
    },
    header: {
      paddingHorizontal: wp(4),
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "baseline",
      justifyContent: "space-between",
      gap: wp(8),
    },
    title: {
      flexShrink: 1,
      fontSize: fs(18),
      fontWeight: "800",
      color: colors.textPrimary,
    },
    subtitle: {
      fontSize: fs(14),
      color: colors.textSecondary,
      marginTop: hp(2),
      lineHeight: hp(19),
    },
    options: {
      flexDirection: "row",
      gap: wp(8),
      // Place du bord en relief de l'option choisie.
      paddingBottom: hp(4),
    },
    option: {
      flex: 1,
      alignItems: "center",
      gap: hp(8),
      paddingTop: hp(12),
      paddingBottom: hp(10),
      paddingHorizontal: wp(2),
      borderRadius: fs(16),
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    optionSelected: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
      ...shadows.raised(colors.primaryShadow, 4),
    },
    dots: {
      flexDirection: "row",
      alignItems: "center",
    },
    dot: {
      width: fs(18),
      height: fs(18),
      borderRadius: fs(9),
    },
    dotSecond: {
      opacity: 0.55,
    },
    optionLabel: {
      fontSize: fs(14),
      fontWeight: "700",
      color: colors.textPrimary,
    },
    optionLabelSelected: {
      color: colors.onPrimary,
    },
    combinationCount: {
      fontSize: fs(12),
      fontWeight: "600",
      color: colors.textMuted,
    },
  }));

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{t("wordProximity")}</Text>
        </View>
        {combinationCount !== null ? (
            <Text style={styles.combinationCount}>
              {t("combinations", {
                count: combinationCount,
                formatted: combinationCount.toLocaleString(NUMBER_LOCALES[language]),
              })}
            </Text>
          ) : null}
      </View>

      <View style={styles.options} accessibilityRole="radiogroup">
        {LEVELS.map((level) => {
          const selected = level === value;
          return (
            <TouchableOpacity
              key={level}
              style={[styles.option, selected && styles.optionSelected]}
              onPress={() => onChange(level)}
              accessibilityRole="radio"
              accessibilityState={{ selected, checked: selected }}
              accessibilityLabel={t(`similarityHint_${level}`)}
            >
              <ProximityDots level={level} selected={selected} styles={styles} fs={fs} />
              <Text
                style={[styles.optionLabel, selected && styles.optionLabelSelected]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {t(`similarityShort_${level}`)}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
