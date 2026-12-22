import { Animated } from "react-native";
import { useLayout } from "../theme/layout";
import { useEntrance } from "../theme/motion";

// Fait entrer un bloc a l'ecran au montage : fondu + deplacement court.
// from : "up" (monte), "right"/"left" (glisse depuis ce cote), "zoom"
// (arrive en grand), "pop" (grossit avec un rebond), "rise" (monte de loin
// en tournant un peu).
export default function FadeIn({
  from = "up",
  delay = 0,
  duration,
  distance,
  style,
  children,
  ...rest
}) {
  const { hp, wp } = useLayout();
  const progress = useEntrance({
    delay,
    duration: duration ?? (from === "pop" || from === "rise" ? 560 : 420),
  });

  const opacity = progress.interpolate({
    inputRange: [0, 0.6, 1],
    outputRange: [0, 1, 1],
  });

  let transform;
  switch (from) {
    case "right":
    case "left": {
      const d = wp(distance ?? 36) * (from === "left" ? -1 : 1);
      transform = [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [d, 0] }) }];
      break;
    }
    case "zoom":
      transform = [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [1.5, 1] }) }];
      break;
    case "pop":
      transform = [
        {
          scale: progress.interpolate({
            inputRange: [0, 0.7, 1],
            outputRange: [0.4, 1.1, 1],
          }),
        },
      ];
      break;
    case "rise":
      transform = [
        { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [hp(distance ?? 120), 0] }) },
        { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ["-4deg", "0deg"] }) },
      ];
      break;
    default:
      transform = [
        { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [hp(distance ?? 18), 0] }) },
      ];
  }

  return (
    <Animated.View style={[style, { opacity, transform }]} {...rest}>
      {children}
    </Animated.View>
  );
}
