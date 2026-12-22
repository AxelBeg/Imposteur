import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing } from "react-native";

// Courbe commune des animations d'entree : demarrage vif, arrivee douce.
export const EASE_OUT = Easing.bezier(0.2, 0.8, 0.2, 1);

let reduceMotionCache = false;

// Vrai quand le telephone demande moins d'animations : les elements
// s'affichent alors directement a leur place.
export function useReduceMotion() {
  const [reduce, setReduce] = useState(reduceMotionCache);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        reduceMotionCache = value;
        if (mounted) setReduce(value);
      })
      .catch(() => {});
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", (value) => {
      reduceMotionCache = value;
      setReduce(value);
    });
    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, []);

  return reduce;
}

// Valeur 0 -> 1 jouee une fois au montage (apres `delay` ms).
export function useEntrance({ delay = 0, duration = 420, easing = EASE_OUT } = {}) {
  const reduce = useReduceMotion();
  const progress = useRef(new Animated.Value(reduce ? 1 : 0)).current;

  useEffect(() => {
    if (reduce) {
      progress.setValue(1);
      return undefined;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration,
      delay,
      easing,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [reduce]);

  return progress;
}
