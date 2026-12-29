import { useState } from "react";
import { Pressable, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { colors } from "../theme/theme";
import { useStyles } from "../theme/layout";
import SlideSwitch from "./SlideSwitch";

// Toute la carte bascule l'interrupteur, pas seulement la pastille.
// alwaysShowInfo : l'explication reste visible sous le libelle, sans bouton (i).
export default function Toggle({ label, info, value, onValueChange, alwaysShowInfo = false }) {
  const [infoVisible, setInfoVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const { styles, fs } = useStyles(({ wp, hp, fs }) => ({
    card: {
      width: "100%",
      paddingVertical: hp(14),
      paddingHorizontal: wp(18),
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: fs(18),
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: wp(16),
    },
    labelGroup: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: wp(8),
    },
    label: {
      fontSize: fs(16),
      fontWeight: "700",
      color: colors.textPrimary,
    },
    infoButton: {
      alignItems: "center",
      justifyContent: "center",
    },
    info: {
      fontSize: fs(13),
      lineHeight: hp(18),
      color: colors.textSecondary,
      marginTop: hp(10),
    },
  }));

  return (
    <Pressable
      style={styles.card}
      onPress={() => onValueChange(!value)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      accessible={false}
    >
      <View style={styles.row}>
        <View style={styles.labelGroup}>
          <Text style={styles.label}>{label}</Text>

          {info && !alwaysShowInfo ? (
            <TouchableOpacity
              style={styles.infoButton}
              onPress={() => setInfoVisible((visible) => !visible)}
              hitSlop={fs(8)}
            >
              <Ionicons
                name={infoVisible ? "information-circle" : "information-circle-outline"}
                size={fs(20)}
                color={colors.primaryText}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        <SlideSwitch
          value={value}
          onValueChange={onValueChange}
          pressed={pressed}
          accessibilityLabel={label}
        />
      </View>

      {info && (infoVisible || alwaysShowInfo) ? <Text style={styles.info}>{info}</Text> : null}
    </Pressable>
  );
}
