import { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Image,
  Keyboard,
  Linking,
  TouchableOpacity,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import FadeIn from "../components/FadeIn";
import GradientScreen from "../components/GradientScreen";
import PrimaryButton from "../components/PrimaryButton";
import { useI18n } from "../i18n";
import { PRIVACY_POLICY_URL } from "../services/legal";
import { MIN_PLAYERS } from "../services/roles";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { useReduceMotion } from "../theme/motion";

// Titre « IMPOSTEUR INFINI » : petite pulsation avec lueur toutes les 5 s.
function PulsingTitle({ text, style, glowStyle }) {
  const reduce = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduce) {
      scale.setValue(1);
      glow.setValue(0);
      return undefined;
    }
    const step = (value, toValue, duration) =>
      Animated.timing(value, { toValue, duration, useNativeDriver: true });
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(4200),
        Animated.parallel([
          Animated.sequence([
            step(scale, 1.07, 200),
            step(scale, 0.98, 200),
            step(scale, 1.02, 200),
            step(scale, 1, 200),
          ]),
          Animated.sequence([step(glow, 1, 200), step(glow, 0, 600)]),
        ]),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [reduce]);

  return (
    <Animated.View style={{ width: "100%", transform: [{ scale }] }}>
      <Animated.Text
        style={[style, glowStyle, { opacity: glow, position: "absolute", left: 0, right: 0 }]}
        numberOfLines={1}
        adjustsFontSizeToFit
        accessible={false}
        importantForAccessibility="no"
        aria-hidden
      >
        {text}
      </Animated.Text>
      <Text style={style} numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">
        {text}
      </Text>
    </Animated.View>
  );
}

export default function MenuScreen({
  players,
  maxPlayers,
  onAddPlayer,
  onRemovePlayer,
  onNext,
  onOpenTest,
}) {
  const { t, language, setLanguage } = useI18n();
  const canAdd = players.length < maxPlayers;
  const enoughPlayers = players.length >= MIN_PLAYERS;
  const [newPlayer, setNewPlayer] = useState("");
  const [showPlayerCountError, setShowPlayerCountError] = useState(false);
  const playerCountErrorVisible = showPlayerCountError && !enoughPlayers;
  const inputRef = useRef(null);
  // Les joueurs deja presents a l'ouverture entrent un par un ; un joueur
  // ajoute ensuite apparait tout de suite.
  const mountedAt = useRef(Date.now());
  const { styles, fs } = useStyles(({ wp, hp, fs, shadows, page }) => ({
    container: {
      flex: 1,
      paddingHorizontal: page.paddingHorizontal,
      paddingTop: hp(12),
    },
    languageButton: {
      position: "absolute",
      right: page.paddingHorizontal,
      top: hp(12),
      flexDirection: "row",
      alignItems: "center",
      gap: wp(6),
      height: fs(40),
      paddingHorizontal: wp(14),
      borderRadius: fs(20),
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      zIndex: 1,
    },
    languageText: {
      fontSize: fs(14),
      fontWeight: "800",
      color: colors.textPrimary,
    },
    hero: {
      alignItems: "center",
      paddingTop: hp(8),
    },
    logoGlow: {
      width: fs(124),
      height: fs(112),
      alignItems: "center",
      justifyContent: "center",
      experimental_backgroundImage:
        "radial-gradient(closest-side, rgba(255,197,61,0.45), rgba(255,197,61,0))",
    },
    logo: {
      width: fs(104),
      height: fs(104),
    },
    title: {
      fontFamily: fonts.display,
      fontSize: fs(40),
      lineHeight: fs(46),
      paddingTop: fs(6),
      color: colors.title,
      textAlign: "center",
      textShadowColor: colors.primaryShadow,
      textShadowOffset: { width: 0, height: fs(3) },
      textShadowRadius: 0,
    },
    titleGlow: {
      textShadowColor: "rgba(255,230,156,0.9)",
      textShadowOffset: { width: 0, height: 0 },
      textShadowRadius: fs(18),
    },
    subtitle: {
      fontSize: fs(15),
      color: colors.textSecondary,
      textAlign: "center",
      marginTop: hp(2),
    },
    playersHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: hp(22),
      marginBottom: hp(12),
    },
    playersTitle: {
      fontFamily: fonts.display,
      fontSize: fs(22),
      paddingTop: fs(4),
      color: colors.textPrimary,
    },
    countChip: {
      backgroundColor: colors.primarySoft,
      paddingVertical: hp(6),
      paddingHorizontal: wp(12),
      borderRadius: fs(14),
    },
    countChipText: {
      color: colors.primaryText,
      fontWeight: "700",
      fontSize: fs(14),
    },
    addRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: wp(10),
      marginBottom: hp(12),
    },
    input: {
      flex: 1,
      height: hp(52),
      backgroundColor: colors.card,
      borderRadius: fs(16),
      paddingHorizontal: wp(16),
      fontSize: fs(17),
      fontWeight: "600",
      color: colors.ink,
      ...shadows.card,
    },
    addButton: {
      width: hp(52),
      height: hp(52),
      borderRadius: fs(16),
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      boxShadow: `0px ${hp(4)}px 0px ${colors.primaryShadow}`,
    },
    maxPlayersReached: {
      backgroundColor: colors.surface,
      borderRadius: fs(16),
      paddingVertical: hp(14),
      paddingHorizontal: wp(18),
      alignItems: "center",
      marginBottom: hp(12),
    },
    maxPlayersText: {
      color: colors.textSecondary,
      fontWeight: "600",
      textAlign: "center",
      fontSize: fs(14),
    },
    list: {
      flex: 1,
    },
    listContent: {
      gap: hp(8),
      paddingBottom: hp(12),
    },
    playerRow: {
      height: hp(50),
      flexDirection: "row",
      alignItems: "center",
      gap: wp(12),
      paddingLeft: wp(12),
      paddingRight: wp(4),
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: fs(14),
    },
    initial: {
      width: fs(28),
      height: fs(28),
      borderRadius: fs(14),
      backgroundColor: "rgba(255,197,61,0.18)",
      alignItems: "center",
      justifyContent: "center",
    },
    initialText: {
      color: colors.primaryText,
      fontWeight: "800",
      fontSize: fs(14),
    },
    playerName: {
      flex: 1,
      fontSize: fs(17),
      fontWeight: "600",
      color: colors.textPrimary,
    },
    removeButton: {
      width: fs(44),
      height: fs(44),
      alignItems: "center",
      justifyContent: "center",
    },
    footer: {
      alignItems: "center",
      paddingTop: hp(12),
      paddingBottom: hp(20),
      gap: hp(10),
    },
    hint: {
      fontSize: fs(13),
      color: colors.textMuted,
      textAlign: "center",
    },
    errorText: {
      color: colors.secondaryText,
      fontSize: fs(14),
      fontWeight: "700",
      textAlign: "center",
    },
    testButton: {
      paddingVertical: hp(6),
      paddingHorizontal: wp(16),
    },
    testButtonText: {
      color: colors.textMuted,
      fontSize: fs(13),
      fontWeight: "600",
    },
  }));

  // Ferme le clavier avant de changer d'ecran : sinon, sur Android, la
  // fenetre (reduite pour laisser la place au clavier) reprend sa pleine
  // hauteur juste apres la navigation, ce qui fait "sauter" le contenu du
  // nouvel ecran.
  const goNext = () => {
    Keyboard.dismiss();
    if (!enoughPlayers) {
      setShowPlayerCountError(true);
      return;
    }
    setShowPlayerCountError(false);
    onNext();
  };

  const goToTest = () => {
    Keyboard.dismiss();
    onOpenTest();
  };

  const dismissKeyboard = () => {
    inputRef.current?.blur();
    Keyboard.dismiss();
  };

  const addPlayer = () => {
    if (newPlayer.trim() === "" || !canAdd) return;
    setShowPlayerCountError(false);
    onAddPlayer(newPlayer);
    setNewPlayer("");
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const rowDelay = (index) =>
    Date.now() - mountedAt.current < 800 ? 320 + Math.min(index, 8) * 50 : 0;

  return (
    <GradientScreen variant="home">
      <TouchableOpacity style={styles.container} onPress={dismissKeyboard} activeOpacity={1}>
        <TouchableOpacity
          style={styles.languageButton}
          onPress={() => setLanguage(language === "fr" ? "en" : "fr")}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={t("languageA11y")}
        >
          <Ionicons name="globe-outline" size={fs(18)} color={colors.textPrimary} />
          <Text style={styles.languageText}>{language.toUpperCase()}</Text>
        </TouchableOpacity>

        <FadeIn style={styles.hero}>
          <FadeIn from="pop" style={styles.logoGlow}>
            <Image
              source={require("../../assets/logo_head.png")}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel={t("appName")}
            />
          </FadeIn>
          <PulsingTitle
            text={t("appName").toUpperCase()}
            style={styles.title}
            glowStyle={styles.titleGlow}
          />
          <Text style={styles.subtitle}>{t("tagline")}</Text>
        </FadeIn>

        <FadeIn delay={200} style={styles.playersHeader}>
          <Text style={styles.playersTitle} accessibilityRole="header">
            {t("playersHeading")}
          </Text>
          {players.length > 0 ? (
            <View style={styles.countChip}>
              <Text style={styles.countChipText}>{t("playersCount", { count: players.length })}</Text>
            </View>
          ) : null}
        </FadeIn>

        <FadeIn delay={260}>
          {canAdd ? (
            <View style={styles.addRow}>
              <TextInput
                ref={inputRef}
                style={styles.input}
                placeholder={t("addPlayerPlaceholder")}
                placeholderTextColor={colors.inkSecondary}
                value={newPlayer}
                onChangeText={setNewPlayer}
                onSubmitEditing={addPlayer}
                maxLength={12}
                returnKeyType="done"
                accessibilityLabel={t("addPlayerPlaceholder")}
              />
              <TouchableOpacity
                style={styles.addButton}
                onPress={addPlayer}
                accessibilityRole="button"
                accessibilityLabel={t("addPlayerA11y")}
              >
                <Ionicons name="add" size={fs(28)} color={colors.onPrimary} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.maxPlayersReached}>
              <Text style={styles.maxPlayersText}>
                {t("maxPlayersReached", { max: maxPlayers })}
              </Text>
            </View>
          )}
        </FadeIn>

        <FlatList
          style={styles.list}
          data={players}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          keyExtractor={(item, index) => `${item}-${players.length - index}`}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => (
            <FadeIn delay={rowDelay(index)}>
              <View style={styles.playerRow}>
                <View style={styles.initial}>
                  <Text style={styles.initialText}>{item.charAt(0).toUpperCase()}</Text>
                </View>
                <Text style={styles.playerName} numberOfLines={1}>
                  {item}
                </Text>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => onRemovePlayer(index)}
                  accessibilityRole="button"
                  accessibilityLabel={t("removePlayerA11y", { name: item })}
                >
                  <Ionicons name="close" size={fs(20)} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            </FadeIn>
          )}
        />

        <FadeIn delay={600} style={styles.footer}>
          {playerCountErrorVisible ? (
            <Text style={styles.errorText}>{t("minPlayersError")}</Text>
          ) : (
            <Text style={styles.hint}>{t("minPlayersHint", { min: MIN_PLAYERS })}</Text>
          )}

          <PrimaryButton label={t("next")} onPress={goNext} />

          {__DEV__ && onOpenTest ? (
            <TouchableOpacity style={styles.testButton} onPress={goToTest}>
              <Text style={styles.testButtonText}>{t("devTestMode")}</Text>
            </TouchableOpacity>
          ) : null}
        </FadeIn>
      </TouchableOpacity>
    </GradientScreen>
  );
}
