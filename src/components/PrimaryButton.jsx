import { useRef } from "react";
import { ActivityIndicator, Animated, Pressable, Text } from "react-native";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { useReduceMotion } from "../theme/motion";

// Bouton de jeu : pilule pleine en relief, texte en Luckiest Guy.
// variant : "primary" (jaune), "danger" (rouge, vote), "ghost" (contour
// clair), "link" (texte seul).
export default function PrimaryButton({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  style,
  accessibilityLabel,
  accessibilityHint,
}) {
  const reduce = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const { styles } = useStyles(({ hp, wp, fs, shadows }) => ({
    base: {
      width: "100%",
      minHeight: hp(56),
      borderRadius: fs(30),
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: wp(16),
    },
    primary: {
      backgroundColor: colors.primary,
      ...shadows.raised(colors.primaryShadow),
    },
    danger: {
      backgroundColor: colors.secondary,
      ...shadows.raised(colors.secondaryShadow),
    },
    ghost: {
      borderWidth: wp(1.5),
      borderColor: "rgba(255,255,255,0.45)",
    },
    link: {
      minHeight: hp(44),
    },
    linkDisabled: {
      opacity: 0.5,
    },
    disabled: {
      backgroundColor: colors.disabled,
      boxShadow: "none",
    },
    label: {
      fontFamily: fonts.display,
      fontSize: fs(22),
      paddingTop: fs(4),
      textAlign: "center",
    },
    labelSmall: {
      fontSize: fs(18),
      paddingTop: fs(3),
    },
  }));

  const press = (toValue) => {
    if (reduce) return;
    Animated.spring(scale, { toValue, speed: 40, bounciness: 6, useNativeDriver: true }).start();
  };

  const textColor = disabled
    ? colors.onDisabled
    : variant === "primary"
      ? colors.onPrimary
      : variant === "danger"
        ? colors.textPrimary
        : variant === "link"
          ? colors.primaryText
          : colors.textPrimary;

  return (
    <Animated.View style={[{ width: "100%", transform: [{ scale }] }, style]}>
      <Pressable
        style={[styles.base, styles[variant], disabled && (variant === "link" ? styles.linkDisabled : styles.disabled)]}
        onPress={onPress}
        onPressIn={() => press(0.96)}
        onPressOut={() => press(1)}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityState={{ disabled: disabled || loading, busy: loading }}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityHint={accessibilityHint}
      >
        {loading ? (
          <ActivityIndicator color={textColor} />
        ) : (
          <Text
            style={[
              styles.label,
              (variant === "link" || variant === "ghost") && styles.labelSmall,
              { color: textColor },
            ]}
          >
            {label}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
}
