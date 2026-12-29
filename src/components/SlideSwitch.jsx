import { useEffect, useRef } from "react";
import { Animated, PanResponder, Platform, View } from "react-native";
import { colors } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { useReduceMotion } from "../theme/motion";

// Au-dela de ce deplacement (px), le toucher devient un glissement.
const DRAG_THRESHOLD = 4;
// Vitesse (px/ms) a partir de laquelle un petit coup de doigt suffit.
const FLICK_VELOCITY = 0.3;

// Sur le web, le clic remonterait a la carte Pressable qui entoure
// l'interrupteur, et le basculerait une deuxieme fois.
const webClickGuard = Platform.OS === "web" ? { onClick: (event) => event.stopPropagation() } : null;

// Interrupteur anime : la pastille suit le doigt, puis finit sa course avec un
// leger rebond. Seuls transform et opacity bougent (pilote natif), donc
// l'animation reste fluide meme pendant le rendu de l'ecran.
// pressed : grossit la pastille quand on appuie sur la carte qui l'entoure.
export default function SlideSwitch({ value, onValueChange, pressed = false, accessibilityLabel }) {
  const reduceMotion = useReduceMotion();
  const { styles, wp, fs } = useStyles(({ fs }) => ({
    track: {
      width: fs(58),
      height: fs(34),
      borderRadius: fs(17),
      padding: fs(4),
      justifyContent: "center",
      backgroundColor: colors.surfaceStrong,
      overflow: "hidden",
    },
    trackOn: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: colors.primary,
    },
    thumb: {
      width: fs(26),
      height: fs(26),
      borderRadius: fs(13),
      backgroundColor: colors.card,
      boxShadow: `0px ${fs(2)}px ${fs(5)}px rgba(0,0,0,0.30)`,
    },
  }));
  const travel = fs(58 - 26 - 4 * 2);

  // 0 = eteint, 1 = allume.
  const progress = useRef(new Animated.Value(value ? 1 : 0)).current;
  const press = useRef(new Animated.Value(0)).current;
  // Position vers laquelle va la pastille, pour ne pas relancer l'animation
  // quand le parent renvoie la valeur qu'on vient de lui donner.
  const target = useRef(value);
  const drag = useRef({ start: 0, active: false }).current;

  const settle = (next, velocity = 0) => {
    target.current = next;
    if (reduceMotion) {
      progress.setValue(next ? 1 : 0);
      return;
    }
    Animated.spring(progress, {
      toValue: next ? 1 : 0,
      velocity,
      stiffness: 380,
      damping: 28,
      mass: 0.9,
      useNativeDriver: true,
    }).start();
  };

  const setPress = (active) => {
    if (reduceMotion) return;
    Animated.spring(press, {
      toValue: active ? 1 : 0,
      stiffness: 420,
      damping: 26,
      mass: 0.7,
      useNativeDriver: true,
    }).start();
  };

  const commit = (next, velocity) => {
    const changed = next !== target.current;
    settle(next, velocity);
    if (changed) onValueChange(next);
  };

  useEffect(() => {
    if (target.current !== value) settle(value);
  }, [value]);

  useEffect(() => {
    setPress(pressed);
  }, [pressed]);

  // Le PanResponder n'est cree qu'une fois : il passe par cette ref pour lire
  // les props et fonctions du dernier rendu.
  const latest = useRef(null);
  latest.current = { travel, settle, setPress, commit };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        drag.active = false;
        drag.start = target.current ? 1 : 0;
        latest.current.setPress(true);
      },
      onPanResponderMove: (_, { dx }) => {
        if (!drag.active && Math.abs(dx) < DRAG_THRESHOLD) return;
        drag.active = true;
        const position = drag.start + dx / latest.current.travel;
        progress.setValue(Math.min(1, Math.max(0, position)));
      },
      onPanResponderRelease: (_, { dx, vx }) => {
        const { travel: distance, setPress: release, commit: finish } = latest.current;
        release(false);
        if (!drag.active) {
          finish(!target.current);
          return;
        }
        const position = drag.start + dx / distance;
        const next = Math.abs(vx) > FLICK_VELOCITY ? vx > 0 : position > 0.5;
        // vx est en px/ms, le ressort attend des unites de progression par seconde.
        const beyond = position < 0 || position > 1;
        finish(next, beyond ? 0 : (vx * 1000) / distance);
      },
      // Une fois le glissement commence, la liste ne doit pas le reprendre.
      onPanResponderTerminationRequest: () => !drag.active,
      onPanResponderTerminate: () => {
        latest.current.setPress(false);
        latest.current.settle(target.current);
      },
    })
  ).current;

  return (
    <View
      {...panResponder.panHandlers}
      {...webClickGuard}
      style={styles.track}
      hitSlop={{ top: fs(12), bottom: fs(12), left: wp(12), right: wp(18) }}
      accessible
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      aria-checked={value}
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={() => commit(!target.current)}
    >
      <Animated.View
        style={[
          styles.trackOn,
          { opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: "clamp" }) },
        ]}
      />
      <Animated.View
        style={[
          styles.thumb,
          {
            transform: [
              { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, travel] }) },
              { scale: press.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) },
            ],
          },
        ]}
      />
    </View>
  );
}
