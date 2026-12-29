import { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Keyboard,
  Linking,
  TouchableOpacity,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { TitleArt } from "../components/Artwork";
import FadeIn from "../components/FadeIn";
import GradientScreen from "../components/GradientScreen";
import PrimaryButton from "../components/PrimaryButton";
import { useI18n } from "../i18n";
import { PRIVACY_POLICY_URL } from "../services/legal";
import { MIN_PLAYERS } from "../services/roles";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";
import { useReduceMotion } from "../theme/motion";

// Titre du jeu et les trois roles : une seule petite pulsation du titre a
// l'ouverture de l'ecran, une fois le titre apparu.
function PulsingTitle({ scale: size }) {
  const reduce = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reduce) {
      scale.setValue(1);
      return undefined;
    }
    const step = (toValue) =>
      Animated.timing(scale, { toValue, duration: 200, useNativeDriver: true });
    const pulse = Animated.sequence([
      Animated.delay(700),
      step(1.05),
      step(0.99),
      step(1.015),
      step(1),
    ]);
    pulse.start();
    return () => pulse.stop();
  }, [reduce]);

  return <TitleArt scale={size} titleStyle={{ transform: [{ scale }] }} />;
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
  const { styles, fs } = useStyles(({ width, wp, hp, fs, shadows, page }) => ({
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
      paddingTop: hp(32),
      // Le titre est un peu plus large que le contenu.
      marginHorizontal: -page.paddingHorizontal,
    },
    playersHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: wp(10),
      marginTop: hp(20),
      paddingBottom: hp(12),
    },
    playersTitle: {
      fontFamily: fonts.display,
      fontSize: fs(22),
      paddingTop: fs(4),
      color: colors.textPrimary,
    },
    countChip: {
      minWidth: fs(28),
      height: fs(28),
      paddingHorizontal: fs(6),
      borderRadius: fs(14),
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    countChipText: {
      color: colors.onPrimary,
      fontWeight: "800",
      fontSize: fs(15),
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
    listRow: {
      gap: wp(8),
    },
    // Moitie de la largeur, meme quand la derniere ligne n'a qu'un joueur.
    playerCell: {
      width: (width - 2 * page.paddingHorizontal - wp(8)) / 2,
    },
    playerRow: {
      height: hp(50),
      flexDirection: "row",
      alignItems: "center",
      paddingLeft: wp(14),
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: fs(14),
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
    privacyLink: {
      paddingTop: hp(4),
    },
    privacyLinkText: {
      color: colors.textMuted,
      fontSize: fs(13),
      textDecorationLine: "underline",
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

        <View style={styles.hero}>
          <FadeIn>
            <PulsingTitle scale={fs(0.85)} />
          </FadeIn>
          <FadeIn delay={200} style={styles.playersHeader}>

          </FadeIn>
        </View>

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
          numColumns={2}
          columnWrapperStyle={styles.listRow}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          keyExtractor={(item, index) => `${item}-${players.length - index}`}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => (
            <FadeIn delay={rowDelay(index)} style={styles.playerCell}>
              <View style={styles.playerRow}>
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
          {playerCountErrorVisible && (
            <Text style={styles.errorText}>{t("minPlayersError")}</Text>
          )}

          <PrimaryButton label={t("next")} onPress={goNext} />

          <TouchableOpacity
            style={styles.privacyLink}
            onPress={() => Linking.openURL(PRIVACY_POLICY_URL).catch(() => {})}
            hitSlop={8}
            accessibilityRole="link"
          >
            <Text style={styles.privacyLinkText}>{t("privacyPolicy")}</Text>
          </TouchableOpacity>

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
