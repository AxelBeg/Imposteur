import { TouchableOpacity } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useI18n } from "../i18n";
import { colors } from "../theme/theme";
import { useStyles } from "../theme/layout";

export default function InfoButton({ onPress, accessibilityLabel }) {
  const { t } = useI18n();
  const { styles, fs } = useStyles(({ wp, hp, fs }) => ({
    button: {
      position: "absolute",
      right: wp(20),
      top: hp(10),
      width: fs(44),
      height: fs(44),
      borderRadius: fs(22),
      backgroundColor: colors.surfaceStrong,
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1,
    },
  }));

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
      hitSlop={fs(8)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? t("moreInfo")}
    >
      <Ionicons name="information-circle-outline" size={fs(24)} color={colors.textPrimary} />
    </TouchableOpacity>
  );
}
