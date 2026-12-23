import { Text, TouchableOpacity, View } from "react-native";
import { useI18n } from "../i18n";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { RoleImage, RoleLettering } from "./Artwork";

// Nombre de joueurs d'un role : le personnage, son nom et les boutons - / +.
export default function RoleCounter({
  role,
  value,
  onIncrement,
  onDecrement,
  minValue = 0,
  maxValue = Infinity,
  accentColor = colors.primary,
}) {
  const canDecrement = value > minValue;
  const canIncrement = value < maxValue;
  const { t } = useI18n();
  const { styles, fs } = useStyles(({ wp, hp, fs }) => ({
    row: {
      flexDirection: "row",
      // Le personnage est pose sur le bord du bas.
      alignItems: "flex-end",
      gap: wp(8),
      width: "100%",
      paddingTop: hp(10),
      paddingLeft: wp(8),
      paddingRight: wp(14),
      borderWidth: 1.5,
      borderRadius: fs(22),
      overflow: "hidden",
    },
    body: {
      flex: 1,
      alignItems: "center",
      gap: hp(10),
      paddingBottom: hp(14),
    },
    controls: {
      flexDirection: "row",
      alignItems: "center",
      gap: wp(16),
    },
    button: {
      width: fs(40),
      height: fs(40),
      borderRadius: fs(20),
      backgroundColor: colors.primary,
      boxShadow: `0px ${hp(3)}px 0px ${colors.primaryShadow}`,
      alignItems: "center",
      justifyContent: "center",
    },
    buttonDisabled: {
      backgroundColor: colors.disabled,
      boxShadow: "none",
    },
    buttonText: {
      color: colors.onPrimary,
      fontSize: fs(20),
      fontWeight: "700",
      lineHeight: hp(22),
    },
    buttonTextDisabled: {
      color: colors.onDisabled,
    },
    value: {
      fontFamily: fonts.display,
      fontSize: fs(24),
      paddingTop: fs(4),
      minWidth: wp(24),
      textAlign: "center",
    },
  }));

  return (
    <View
      style={[styles.row, { backgroundColor: role.colors.background, borderColor: role.colors.border }]}
    >
      <RoleImage roleId={role.id} size={fs(116)} />
      <View style={styles.body}>
        <RoleLettering roleId={role.id} height={fs(44)} />
        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.button, !canDecrement && styles.buttonDisabled]}
            onPress={onDecrement}
            disabled={!canDecrement}
            accessibilityRole="button"
            accessibilityLabel={t("roleRemove", { role: role.label })}
          >
            <Text style={[styles.buttonText, !canDecrement && styles.buttonTextDisabled]}>
              −
            </Text>
          </TouchableOpacity>

          <Text style={[styles.value, { color: accentColor }]}>{value}</Text>

          <TouchableOpacity
            style={[styles.button, !canIncrement && styles.buttonDisabled]}
            onPress={onIncrement}
            disabled={!canIncrement}
            accessibilityRole="button"
            accessibilityLabel={t("roleAdd", { role: role.label })}
          >
            <Text style={[styles.buttonText, !canIncrement && styles.buttonTextDisabled]}>
              +
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
