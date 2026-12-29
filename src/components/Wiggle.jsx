import { useEffect, useRef } from "react";
import { Animated, Easing, Platform } from "react-native";
import { useReduceMotion } from "../theme/motion";

// Fait trembler legerement son contenu en continu, pour dire « choisissez-moi ».
// index : decale le rythme et le sens, pour que les voisins ne bougent pas
// tous ensemble. La marge transparente
// (compensee, elle ne prend pas de place) et la texture gardent les contours
// nets : au ras du bord, Android les efface par moments. Le parent doit laisser
// WIGGLE_ROOM autour s'il coupe ce qui deborde (ScrollView).
export const WIGGLE_ROOM = 6;

export default function Wiggle({ index = 0, children }) {
  const reduce = useReduceMotion();
  const swing = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduce) {
      swing.setValue(0);
      return undefined;
    }
    const animation = Animated.loop(
      Animated.timing(swing, {
        toValue: 1,
        duration: 340 + (index % 3) * 35,
        easing: Easing.linear,
        // Sur le web, une boucle « native » ne joue qu'un tour.
        useNativeDriver: Platform.OS !== "web",
      })
    );
    animation.start();
    return () => animation.stop();
  }, [reduce]);

  const side = index % 2 ? -1 : 1;
  // Une oscillation complete, qui part du repos et y revient.
  const wave = (amount, unit) => {
    const points = [0, 0.7, 1, 0.7, 0, -0.7, -1, -0.7, 0].map((p) => p * amount * side);
    return swing.interpolate({
      inputRange: points.map((_, i) => i / 8),
      outputRange: unit ? points.map((p) => `${p}${unit}`) : points,
    });
  };

  return (
    <Animated.View
      renderToHardwareTextureAndroid
      style={{
        padding: WIGGLE_ROOM,
        margin: -WIGGLE_ROOM,
        transform: [{ translateX: wave(0.8) }, { rotate: wave(0.45, "deg") }],
      }}
    >
      {children}
    </Animated.View>
  );
}
