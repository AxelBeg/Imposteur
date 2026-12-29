import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  Vibration,
  View,
} from "react-native";
import { useI18n } from "../i18n";
import { getRole } from "../services/roles";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { EASE_OUT, useReduceMotion } from "../theme/motion";
import FadeIn from "./FadeIn";
import FlipCard, { CARD_RATIO } from "./FlipCard";
import GhostGuess from "./GhostGuess";
import PrimaryButton from "./PrimaryButton";

// Deroule de la revelation, en ms apres « Eliminer » : « Chloe » puis
// « etait… », la carte tremble de plus en plus fort, se retourne lentement, et
// le nom du role tombe dessus dans un eclat.
const WAS_AT = 350;
const SWAY_AT = 800;
const SWAY_DURATION = 900;
const FLIP_AT = SWAY_AT + SWAY_DURATION;
const FLIP_DURATION = 1400;
const STAMP_AT = FLIP_AT + 1080;
const STAMP_DURATION = 260;
const BURST_AT = STAMP_AT + STAMP_DURATION - 40;
const BURST_DURATION = 900;
const SETTLED_AT = BURST_AT + 450;

// Eclats projetes autour de la carte. Angles et distances fixes, un peu
// irreguliers pour rester naturels.
const SPARKS = Array.from({ length: 18 }, (_, i) => ({
  angle: ((i * 20 + (i % 3) * 7) * Math.PI) / 180,
  distance: 0.62 + ((i * 7) % 5) * 0.08,
  size: 7 + ((i * 5) % 4) * 3,
  tint: i % 3,
}));

function useReveal(eliminated, onSettled) {
  const reduce = useReduceMotion();
  const values = useRef({
    ask: new Animated.Value(1),
    name: new Animated.Value(0),
    was: new Animated.Value(0),
    sway: new Animated.Value(0),
    lift: new Animated.Value(1),
    flip: new Animated.Value(0),
    stamp: new Animated.Value(0),
    burst: new Animated.Value(0),
  }).current;

  useEffect(() => {
    if (!eliminated) return undefined;
    if (reduce) {
      for (const [key, value] of Object.entries(values)) value.setValue(key === "ask" ? 0 : 1);
      // Laisse passer un double appui sur « Eliminer ».
      const timer = setTimeout(onSettled, 300);
      return () => clearTimeout(timer);
    }
    const to = (value, toValue, duration, delay, easing = EASE_OUT) =>
      Animated.timing(value, { toValue, duration, delay, easing, useNativeDriver: true });
    const animation = Animated.parallel([
      to(values.ask, 0, 180, 0),
      to(values.name, 1, 420, 100, Easing.out(Easing.back(2.2))),
      to(values.was, 1, 380, WAS_AT),
      to(values.sway, 1, SWAY_DURATION, SWAY_AT, Easing.linear),
      Animated.sequence([
        to(values.lift, 0.92, SWAY_DURATION, SWAY_AT, Easing.inOut(Easing.quad)),
        to(values.lift, 1.05, STAMP_AT - FLIP_AT + STAMP_DURATION - 60, 0, Easing.inOut(Easing.quad)),
        // Le nom du role tombe : la carte s'enfonce, puis rebondit.
        to(values.lift, 0.96, 80, 0),
        Animated.spring(values.lift, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
      ]),
      // Depart lent, puis un leger depassement a l'arrivee.
      to(values.flip, 1, FLIP_DURATION, FLIP_AT, Easing.bezier(0.6, 0, 0.3, 1.08)),
      to(values.stamp, 1, STAMP_DURATION, STAMP_AT, Easing.in(Easing.quad)),
      to(values.burst, 1, BURST_DURATION, BURST_AT),
    ]);
    animation.start();
    // iOS ne sait faire qu'une longue vibration : seulement sur Android.
    const impact = setTimeout(() => {
      if (Platform.OS === "android") Vibration.vibrate(35);
    }, BURST_AT);
    const settled = setTimeout(onSettled, SETTLED_AT);
    return () => {
      animation.stop();
      clearTimeout(impact);
      clearTimeout(settled);
    };
  }, [eliminated, reduce]);

  return values;
}

// Lueur, onde et eclats a la couleur du role, au moment ou son nom tombe.
function Burst({ progress, width, roleColors, front }) {
  const height = width * CARD_RATIO;
  if (!front) {
    const glow = width * 1.7;
    return (
      <View style={[StyleSheet.absoluteFill, localStyles.center]} pointerEvents="none">
        <Animated.View
          style={{
            position: "absolute",
            width: glow,
            height: glow,
            borderRadius: glow / 2,
            experimental_backgroundImage: `radial-gradient(circle at 50% 50%, ${roleColors.solid} 0%, ${roleColors.solid}00 70%)`,
            opacity: progress.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0.6] }),
            transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
          }}
        />
        <Animated.View
          style={{
            position: "absolute",
            width,
            height,
            borderRadius: width * 0.1,
            borderWidth: 4,
            borderColor: roleColors.accent,
            opacity: progress.interpolate({ inputRange: [0, 0.05, 0.8, 1], outputRange: [0, 0.9, 0, 0] }),
            transform: [{ scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.45] }) }],
          }}
        />
      </View>
    );
  }
  const tints = [colors.primary, roleColors.accent, "#FFFFFF"];
  return (
    <View style={[StyleSheet.absoluteFill, localStyles.center]} pointerEvents="none">
      {SPARKS.map(({ angle, distance, size, tint }, index) => {
        const x = Math.cos(angle) * width;
        const y = Math.sin(angle) * width;
        return (
          <Animated.View
            key={index}
            style={{
              position: "absolute",
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: tints[tint],
              opacity: progress.interpolate({ inputRange: [0, 0.05, 0.55, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [x * 0.4, x * distance] }) },
                { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [y * 0.4, y * distance] }) },
                { scale: progress.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.4, 1.2, 0.3] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}

// Contenu de la fenetre, remonte a chaque joueur : ses animations repartent
// de zero.
function Elimination({
  player,
  eliminated,
  settled,
  onSettled,
  awaitingGuess,
  wrongGuess,
  onConfirm,
  onCancel,
  onGuess,
  onContinue,
}) {
  const { t } = useI18n();
  const reveal = useReveal(eliminated, onSettled);
  const role = getRole(player.roleId);

  const { styles, wp, hp } = useStyles(({ hp, fs, wp }) => ({
    content: {
      width: "100%",
      alignItems: "center",
    },
    // La question, puis « Chloe etait… » a la meme place.
    header: {
      width: "100%",
      height: fs(112),
    },
    headerLayer: {
      ...StyleSheet.absoluteFill,
      alignItems: "center",
      justifyContent: "center",
    },
    title: {
      width: "100%",
      fontFamily: fonts.display,
      fontSize: fs(38),
      // Place pour les accents (« Éliminer »), coupes sinon sur Android.
      paddingTop: fs(11),
      color: colors.textPrimary,
      textAlign: "center",
    },
    name: {
      width: "100%",
      fontFamily: fonts.display,
      fontSize: fs(54),
      lineHeight: fs(60),
      paddingTop: fs(14),
      color: colors.textPrimary,
      textAlign: "center",
    },
    was: {
      fontSize: fs(17),
      fontWeight: "800",
      letterSpacing: wp(3),
      color: colors.textMuted,
    },
    // En haut, la place du personnage qui depasse de la carte.
    card: {
      marginTop: hp(44),
      marginBottom: hp(32),
    },
    // Hauteur de l'essai du fantome, le plus grand des contenus.
    actions: {
      width: "100%",
      minHeight: hp(200),
    },
    buttons: {
      gap: hp(12),
    },
    wrongGuess: {
      fontSize: fs(16),
      fontWeight: "700",
      color: colors.secondaryText,
      textAlign: "center",
      marginBottom: hp(16),
    },
  }));

  const cardWidth = Math.min(wp(320), hp(334) / CARD_RATIO);
  const cardMotion = {
    transform: [
      { scale: reveal.lift },
      {
        rotate: reveal.sway.interpolate({
          inputRange: [0, 0.14, 0.28, 0.42, 0.55, 0.67, 0.78, 0.88, 1],
          outputRange: ["0deg", "-1deg", "1deg", "-1.8deg", "1.8deg", "-2.6deg", "2.6deg", "-2.6deg", "0deg"],
        }),
      },
    ],
  };
  const stampMotion = {
    opacity: reveal.stamp.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
    transform: [{ scale: reveal.stamp.interpolate({ inputRange: [0, 1], outputRange: [2.2, 1] }) }],
  };

  return (
    <FadeIn from="pop" style={styles.content}>
      <View style={styles.header}>
        <Animated.View
          style={[styles.headerLayer, { opacity: reveal.ask }]}
          aria-hidden={eliminated}
          importantForAccessibility={eliminated ? "no-hide-descendants" : "auto"}
        >
          <Text style={styles.title} numberOfLines={2} adjustsFontSizeToFit accessibilityRole="header">
            {t("eliminateConfirm", { name: player.name })}
          </Text>
        </Animated.View>
        {/* Lu avec la carte, une fois le role connu. */}
        <View style={styles.headerLayer} aria-hidden importantForAccessibility="no-hide-descendants">
          <Animated.View
            style={{
              width: "100%",
              opacity: reveal.name.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
              transform: [{ scale: reveal.name.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }],
            }}
          >
            <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit>
              {player.name.toUpperCase()}
            </Text>
          </Animated.View>
          <Animated.View
            style={{
              opacity: reveal.was,
              transform: [{ translateY: reveal.was.interpolate({ inputRange: [0, 1], outputRange: [hp(10), 0] }) }],
            }}
          >
            <Text style={styles.was}>{t("eliminatedWas").toUpperCase()}</Text>
          </Animated.View>
        </View>
      </View>

      <View style={styles.card} accessibilityLiveRegion="polite">
        <Burst progress={reveal.burst} width={cardWidth} roleColors={role.colors} />
        <Animated.View style={cardMotion}>
          <FlipCard
            width={cardWidth}
            revealed={eliminated}
            progress={reveal.flip}
            roleId={player.roleId}
            letteringStyle={stampMotion}
            accessibilityLabel={settled ? `${player.name}, ${role.label}` : undefined}
          />
        </Animated.View>
        <Burst progress={reveal.burst} width={cardWidth} roleColors={role.colors} front />
      </View>

      <View style={styles.actions}>
        {settled ? (
          <FadeIn>
            {awaitingGuess ? (
              <GhostGuess name={player.name} onSubmit={onGuess} />
            ) : (
              <>
                {wrongGuess !== null ? (
                  <Text style={styles.wrongGuess} accessibilityLiveRegion="polite">
                    {t("ghostGuessWrong", { guess: wrongGuess })}
                  </Text>
                ) : null}
                <PrimaryButton label={t("continue")} onPress={onContinue} />
              </>
            )}
          </FadeIn>
        ) : (
          <Animated.View
            style={[styles.buttons, { opacity: reveal.ask }]}
            pointerEvents={eliminated ? "none" : "auto"}
          >
            <PrimaryButton label={t("eliminate")} variant="danger" onPress={onConfirm} />
            <PrimaryButton label={t("cancel")} variant="ghost" onPress={onCancel} />
          </Animated.View>
        )}
      </View>
    </FadeIn>
  );
}

// Elimination d'un joueur, en deux temps : la carte cachee et la confirmation,
// puis (eliminated) la revelation de son role. Un fantome a alors un essai pour
// deviner le mot (awaitingGuess, wrongGuess).
export default function EliminationModal({ player, eliminated, onCancel, onContinue, ...rest }) {
  // La suite n'apparait qu'une fois le role revele : elle le trahirait, et un
  // double appui sur « Eliminer » toucherait « Continuer ».
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!eliminated) setSettled(false);
  }, [eliminated]);

  const { styles } = useStyles(({ hp, page }) => ({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(8, 6, 28, 0.97)",
    },
    scroll: {
      flexGrow: 1,
      justifyContent: "center",
      paddingVertical: hp(12),
      paddingHorizontal: page.paddingHorizontal,
    },
  }));

  const close = () => {
    if (!eliminated) onCancel();
    else if (settled) onContinue();
  };

  return (
    <Modal visible={Boolean(player)} transparent animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView behavior="padding" style={styles.overlay}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          bounces={false}
        >
          {player ? (
            <Elimination
              key={player.id}
              player={player}
              eliminated={eliminated}
              settled={settled}
              onSettled={() => setSettled(true)}
              onCancel={onCancel}
              onContinue={onContinue}
              {...rest}
            />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const localStyles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
});
