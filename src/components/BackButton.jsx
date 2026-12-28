import { TouchableOpacity } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useHardwareBack } from "../hooks/useHardwareBack";
import { useI18n } from "../i18n";
import { colors } from "../theme/theme";
import { useStyles } from "../theme/layout";

// Bouton rond « verre » en haut a gauche : retour, ou croix pour quitter une
// partie (icon="close"). La touche retour d'Android fait la meme chose.
export default function BackButton({ onPress, icon = "arrow-back", accessibilityLabel }) {
  const { t } = useI18n();
  useHardwareBack(onPress);
  const { styles, fs } = useStyles(({ wp, hp, fs }) => ({
    button: {
      width: fs(44),
      height: fs(44),
      borderRadius: fs(22),
      backgroundColor: colors.surfaceStrong,
      alignItems: "center",
      justifyContent: "center",
      position: "absolute",
      left: wp(20),
      top: hp(10),
      zIndex: 1,
    },
  }));

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={onPress}
      hitSlop={fs(8)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? (icon === "close" ? t("leaveGameA11y") : t("backA11y"))}
    >
      <Ionicons name={icon} size={fs(22)} color={colors.textPrimary} />
    </TouchableOpacity>
  );
}
