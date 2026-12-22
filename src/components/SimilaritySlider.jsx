import { Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { NUMBER_LOCALES, useI18n } from "../i18n";
import { getCombinationCount } from "../services/wordSelector";

const LEVELS = [1, 2, 3];
const BAR_HEIGHTS = [10, 16, 22];

// Jauge a 3 barres : autant de barres pleines que le niveau de proximite.
function ProximityBars({ level, selected, styles, hp }) {
  return (
    <View style={styles.bars} accessible={false}>
      {BAR_HEIGHTS.map((height, index) => {
        const filled = index < level;
        const color = filled
          ? selected
            ? colors.onPrimary
            : colors.primary
          : selected
            ? "rgba(36,31,61,0.25)"
            : "rgba(255,255,255,0.22)";
        return <View key={height} style={[styles.bar, { height: hp(height), backgroundColor: color }]} />;
      })}
    </View>
  );
}

export default function SimilaritySlider({ value, onChange, themeId }) {
  const { t, language } = useI18n();
  const combinationCount = themeId ? getCombinationCount(themeId, value) : null;
  const { styles, fs, hp } = useStyles(({ wp, hp, fs, shadows }) => ({
    card: {
      width: "100%",
      marginBottom: hp(14),
      paddingVertical: hp(16),
      paddingHorizontal: wp(14),
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: fs(22),
      gap: hp(10),
    },
    header: {
      paddingHorizontal: wp(4),
      marginBottom: hp(2),
    },
    title: {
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
    option: {
      minHeight: hp(56),
      flexDirection: "row",
      alignItems: "center",
      gap: wp(14),
      paddingHorizontal: wp(14),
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
    bars: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: wp(3),
      height: hp(22),
    },
    bar: {
      width: wp(6),
      borderRadius: wp(2),
    },
    optionLabel: {
      flex: 1,
      fontSize: fs(16),
      fontWeight: "700",
      color: colors.textPrimary,
    },
    optionLabelSelected: {
      color: colors.onPrimary,
    },
    combinationCount: {
      fontSize: fs(13),
      fontWeight: "600",
      color: colors.textMuted,
      textAlign: "center",
      marginTop: hp(2),
    },
  }));

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{t("wordProximity")}</Text>
        <Text style={styles.subtitle}>{t("similarityLead")}</Text>
      </View>

      {LEVELS.map((level) => {
        const selected = level === value;
        const label = t(`similarityHint_${level}`);
        return (
          <TouchableOpacity
            key={level}
            style={[styles.option, selected && styles.optionSelected]}
            onPress={() => onChange(level)}
            accessibilityRole="radio"
            accessibilityState={{ selected, checked: selected }}
            accessibilityLabel={label}
          >
            <ProximityBars level={level} selected={selected} styles={styles} hp={hp} />
            <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{label}</Text>
            {selected ? <Ionicons name="checkmark" size={fs(22)} color={colors.onPrimary} /> : null}
          </TouchableOpacity>
        );
      })}

      {combinationCount !== null ? (
        <Text style={styles.combinationCount}>
          {t("combinations", {
            count: combinationCount,
            formatted: combinationCount.toLocaleString(NUMBER_LOCALES[language]),
          })}
        </Text>
      ) : null}
    </View>
  );
}
