import { Platform, StyleSheet, Text, View } from "react-native";
import { fonts, gradientFallbacks, gradients } from "../theme/theme";
import { useLayout } from "../theme/layout";
import Screen from "./Screen";

// Grands « ? » tres discrets poses sur le fond, comme sur l'icone.
const DECOR = {
  home: [
    { glyph: "?", top: 150, left: -36, size: 200, rotate: "-14deg", opacity: 0.05 },
    { glyph: "?", bottom: 40, right: -30, size: 240, rotate: "12deg", opacity: 0.04 },
  ],
  setup: [{ glyph: "?", bottom: 70, left: -40, size: 230, rotate: "-10deg", opacity: 0.04 }],
  night: [],
  game: [{ glyph: "?", bottom: 120, right: -40, size: 220, rotate: "12deg", opacity: 0.04 }],
  lost: [
    { glyph: "?", top: 40, left: -30, size: 160, rotate: "-16deg", opacity: 0.06 },
    { glyph: "!", top: 10, right: -24, size: 130, rotate: "14deg", opacity: 0.06 },
  ],
  won: [
    { glyph: "?", top: 40, left: -30, size: 160, rotate: "-16deg", opacity: 0.06 },
    { glyph: "!", top: 10, right: -24, size: 130, rotate: "14deg", opacity: 0.06 },
  ],
};

// Le web lit la propriete CSS standard, le natif la propriete React Native.
const backgroundImageKey = Platform.OS === "web" ? "backgroundImage" : "experimental_backgroundImage";

// Ecran plein avec le degrade du moment de la partie (variant) sous le
// contenu, et les marges de securite du telephone.
export default function GradientScreen({ variant = "home", style, children }) {
  const { fs, hp, wp } = useLayout();

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: gradientFallbacks[variant], [backgroundImageKey]: gradients[variant] },
      ]}
    >
      <View
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        aria-hidden
      >
      {DECOR[variant].map((item, index) => (
        <Text
          key={index}
          style={[
            styles.decor,
            {
              fontSize: fs(item.size),
              lineHeight: fs(item.size * 1.1),
              color: `rgba(255,255,255,${item.opacity})`,
              transform: [{ rotate: item.rotate }],
              top: item.top !== undefined ? hp(item.top) : undefined,
              bottom: item.bottom !== undefined ? hp(item.bottom) : undefined,
              left: item.left !== undefined ? wp(item.left) : undefined,
              right: item.right !== undefined ? wp(item.right) : undefined,
            },
          ]}
        >
          {item.glyph}
        </Text>
      ))}
      </View>
      <Screen style={[styles.content, style]}>{children}</Screen>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    overflow: "hidden",
  },
  decor: {
    position: "absolute",
    fontFamily: fonts.display,
  },
  content: {
    flex: 1,
  },
});
