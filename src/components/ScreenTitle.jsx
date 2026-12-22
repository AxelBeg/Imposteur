import { Text } from "react-native";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import FadeIn from "./FadeIn";

// Titre d'ecran en Luckiest Guy + sous-titre, qui entrent a l'ecran.
export default function ScreenTitle({ title, subtitle, from = "up", color, size = 34, style }) {
  const { styles, fs } = useStyles(({ hp, fs, page }) => ({
    wrap: {
      width: "100%",
      alignItems: "center",
      marginBottom: hp(24),
    },
    title: {
      fontFamily: fonts.display,
      color: colors.textPrimary,
      textAlign: "center",
      paddingTop: fs(6),
      textShadowColor: "rgba(0,0,0,0.3)",
      textShadowOffset: { width: 0, height: fs(3) },
      textShadowRadius: 0,
    },
    subtitle: {
      fontSize: fs(15),
      color: colors.textSecondary,
      textAlign: "center",
      marginTop: page.subtitleMarginTop,
    },
  }));

  return (
    <FadeIn from={from} style={[styles.wrap, style]}>
      <Text
        style={[styles.title, { fontSize: fs(size), lineHeight: fs(size * 1.1) }, color && { color }]}
        accessibilityRole="header"
      >
        {title}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </FadeIn>
  );
}
