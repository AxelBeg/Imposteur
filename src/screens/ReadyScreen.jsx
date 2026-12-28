import { useEffect, useRef, useState } from "react";
import { Image, Modal, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { RoleBanner, RoleImage, RoleLettering } from "../components/Artwork";
import BackButton from "../components/BackButton";
import ConfirmModal from "../components/ConfirmModal";
import FadeIn from "../components/FadeIn";
import GradientScreen from "../components/GradientScreen";
import HelpModal from "../components/HelpModal";
import InfoButton from "../components/InfoButton";
import PrimaryButton from "../components/PrimaryButton";
import ScreenTitle from "../components/ScreenTitle";
import WordPeekModal from "../components/WordPeekModal";
import { useHardwareBack } from "../hooks/useHardwareBack";
import { t as translate, useI18n } from "../i18n";
import { trackGameAbandoned, trackGameFinished } from "../services/analytics";
import { createSpeakOrder, nextSpeakOrderAfterElimination } from "../services/gameSetup";
import { shouldShowHowToPlay } from "../services/howToPlay";
import {
  formatRemainingRoles,
  getGameWinner,
  getRole,
  countAliveByRole,
} from "../services/roles";
import { capitalizeWord } from "../services/wordSelector";
import { colors, fonts } from "../theme/theme";
import { useStyles } from "../theme/layout";

// « Léa », « Léa et Hugo », « Léa, Hugo et Inès ».
function joinNames(names) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} ${translate("and")} ${names[names.length - 1]}`;
}

const ROLE_ORDER = { imposteur: 0, fantome: 1, citoyen: 2 };

export default function ReadyScreen({ game, showRoles = true, onReplay, onEditSettings, onLeave }) {
  const { t } = useI18n();
  const [eliminatedIds, setEliminatedIds] = useState([]);
  const [eliminatedPlayers, setEliminatedPlayers] = useState([]);
  const [speakOrder, setSpeakOrder] = useState(() => createSpeakOrder(game.players));
  const [justEliminatedId, setJustEliminatedId] = useState(null);
  const [voteMode, setVoteMode] = useState(false);
  const [pendingVoteId, setPendingVoteId] = useState(null);
  const [peekId, setPeekId] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const aliveCounts = countAliveByRole(game.players, eliminatedIds);
  const winner = getGameWinner(aliveCounts);
  const remaining = formatRemainingRoles(aliveCounts);
  const justEliminated = game.players.find((player) => player.id === justEliminatedId);
  const justEliminatedRole = justEliminated ? getRole(justEliminated.roleId) : null;
  const pendingVote = game.players.find((player) => player.id === pendingVoteId);
  const peekPlayer = game.players.find((player) => player.id === peekId);
  const showWinner = Boolean(winner) && !justEliminated;
  const finishedTracked = useRef(false);
  const mountedAt = useRef(Date.now());

  useEffect(() => {
    if (!winner || finishedTracked.current) return;
    finishedTracked.current = true;
    trackGameFinished({
      winner,
      game,
      eliminatedCount: eliminatedIds.length,
    });
  }, [winner, game, eliminatedIds.length]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const show = await shouldShowHowToPlay();
      if (!cancelled && show) setShowHelp(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { styles, fs, hp } = useStyles(({ wp, hp, fs, shadows, page }) => ({
    container: {
      flex: 1,
      paddingHorizontal: page.paddingHorizontal,
      paddingTop: page.paddingTop,
    },
    list: {
      flex: 1,
    },
    listContent: {
      gap: hp(10),
      paddingBottom: hp(12),
    },
    playerRow: {
      minHeight: hp(62),
      flexDirection: "row",
      alignItems: "center",
      gap: wp(14),
      paddingHorizontal: wp(16),
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: fs(18),
    },
    playerRowVote: {
      borderColor: "rgba(255,158,158,0.55)",
      borderStyle: "dashed",
    },
    playerRowPressed: {
      backgroundColor: "rgba(224,49,49,0.30)",
      borderColor: colors.secondaryText,
      borderStyle: "solid",
    },
    number: {
      width: fs(34),
      height: fs(34),
      borderRadius: fs(17),
      backgroundColor: colors.surfaceStrong,
      alignItems: "center",
      justifyContent: "center",
    },
    numberFirst: {
      backgroundColor: colors.primary,
    },
    numberText: {
      fontFamily: fonts.display,
      fontSize: fs(18),
      paddingTop: fs(3),
      color: "#E6E2FF",
    },
    numberTextFirst: {
      color: colors.onPrimary,
    },
    playerName: {
      flex: 1,
      fontSize: fs(18),
      fontWeight: "700",
      color: colors.textPrimary,
    },
    rowLabel: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: wp(14),
      alignSelf: "stretch",
    },
    peekButton: {
      width: fs(44),
      height: fs(44),
      marginRight: -wp(6),
      borderRadius: fs(22),
      alignItems: "center",
      justifyContent: "center",
    },
    peekButtonPressed: {
      backgroundColor: colors.surfaceStrong,
    },
    sectionTitle: {
      fontSize: fs(12),
      fontWeight: "800",
      letterSpacing: wp(1.5),
      color: colors.textMuted,
      marginTop: hp(10),
      marginBottom: hp(2),
    },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: wp(8),
    },
    cell: {
      width: "48.5%",
      minHeight: hp(54),
      flexDirection: "row",
      alignItems: "center",
      gap: wp(6),
      paddingLeft: wp(6),
      paddingRight: wp(10),
      borderRadius: fs(14),
      borderWidth: 1,
      overflow: "hidden",
    },
    cellImage: {
      alignSelf: "flex-end",
    },
    cellCopy: {
      flex: 1,
      gap: hp(1),
    },
    cellName: {
      fontSize: fs(15),
      fontWeight: "700",
      color: "#E6E2FF",
    },
    cellNameEliminated: {
      textDecorationLine: "line-through",
    },
    cellRole: {
      fontSize: fs(11),
      fontWeight: "800",
      letterSpacing: wp(0.8),
      textTransform: "uppercase",
    },
    footer: {
      gap: hp(10),
      paddingTop: hp(12),
      paddingBottom: hp(20),
    },
    footerHint: {
      fontSize: fs(13),
      color: colors.textSecondary,
      textAlign: "center",
    },
    // Fin de partie
    endContainer: {
      flex: 1,
      paddingHorizontal: page.paddingHorizontal,
      paddingTop: hp(20),
    },
    endHeader: {
      alignItems: "center",
      gap: hp(4),
    },
    mascot: {
      width: fs(92),
      height: fs(92),
    },
    endTitle: {
      fontFamily: fonts.display,
      fontSize: fs(34),
      lineHeight: fs(38),
      paddingTop: fs(6),
      color: colors.textPrimary,
      textAlign: "center",
      textShadowOffset: { width: 0, height: fs(4) },
      textShadowRadius: 0,
    },
    endSubtitle: {
      fontSize: fs(15),
      color: "#FFF0F4",
      textAlign: "center",
    },
    duel: {
      // Le contour jaune deborde de la carte : sans marge, la liste le coupe.
      paddingHorizontal: fs(3),
      flexDirection: "row",
      gap: wp(10),
      marginTop: hp(18),
    },
    duelCard: {
      flex: 1,
      minHeight: hp(140),
      borderRadius: fs(22),
      backgroundColor: colors.card,
      alignItems: "center",
      justifyContent: "center",
      gap: hp(8),
      // Le badge VS mord sur les deux cartes : un mot long ne doit pas passer dessous.
      paddingHorizontal: fs(20),
      boxShadow: `0px ${hp(6)}px 0px rgba(0,0,0,0.18)`,
    },
    duelCardImpostor: {
      boxShadow: `0px 0px 0px ${fs(3)}px ${colors.primary}, 0px ${hp(6)}px 0px rgba(0,0,0,0.18)`,
    },
    duelLabel: {
      fontSize: fs(12),
      fontWeight: "800",
      letterSpacing: wp(1.5),
      textTransform: "uppercase",
    },
    duelWord: {
      fontFamily: fonts.display,
      fontSize: fs(25),
      lineHeight: fs(30),
      paddingTop: fs(4),
      color: colors.ink,
      textAlign: "center",
    },
    duelWordMedium: {
      fontSize: fs(20),
      lineHeight: fs(24),
    },
    duelWordLong: {
      fontSize: fs(16),
      lineHeight: fs(20),
    },
    duelWordXLong: {
      fontSize: fs(12),
      lineHeight: fs(16),
    },
    vsWrap: {
      position: "absolute",
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      alignItems: "center",
      justifyContent: "center",
    },
    vs: {
      width: fs(46),
      height: fs(46),
      borderRadius: fs(23),
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    vsText: {
      fontFamily: fonts.display,
      fontSize: fs(16),
      paddingTop: fs(3),
      color: colors.onPrimary,
    },
    ghostLine: {
      marginTop: hp(8),
      fontSize: fs(13),
      color: "#FFE0EA",
      textAlign: "center",
    },
    // Fenetre d'elimination
    overlay: {
      flex: 1,
      backgroundColor: "rgba(8, 6, 28, 0.7)",
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: page.paddingHorizontal,
    },
    eliminationSheet: {
      width: "100%",
      backgroundColor: colors.sheet,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: fs(24),
      paddingVertical: hp(24),
      paddingHorizontal: wp(20),
      alignItems: "center",
      ...shadows.card,
    },
    eliminationName: {
      fontFamily: fonts.display,
      fontSize: fs(30),
      paddingTop: fs(4),
      color: colors.textPrimary,
      textAlign: "center",
    },
    // La fenetre a du padding : le bandeau revient jusqu'aux bords.
    eliminationBanner: {
      marginTop: -hp(24),
      marginHorizontal: -wp(20),
      marginBottom: hp(12),
    },
    eliminationRole: {
      marginTop: hp(2),
      marginBottom: hp(16),
    },
    remainingCard: {
      width: "100%",
      backgroundColor: colors.surface,
      borderRadius: fs(18),
      paddingVertical: hp(14),
      paddingHorizontal: wp(14),
      marginBottom: hp(20),
    },
    remainingTitle: {
      fontSize: fs(13),
      fontWeight: "700",
      color: colors.textMuted,
      marginBottom: hp(6),
    },
    remainingLine: {
      fontSize: fs(16),
      fontWeight: "800",
      color: colors.textPrimary,
    },
    remainingEmpty: {
      fontSize: fs(15),
      fontWeight: "700",
      color: colors.textSecondary,
    },
  }));

  // Taille selon le plus long morceau, pour ne jamais couper un mot en deux.
  const duelWordStyle = (word) => {
    const longest = Math.max(...word.split(/[\s-]+/).map((part) => part.length));
    return [
      styles.duelWord,
      longest > 7 && styles.duelWordMedium,
      longest > 9 && styles.duelWordLong,
      longest > 12 && styles.duelWordXLong,
    ];
  };

  const leave = () => {
    if (!winner) {
      trackGameAbandoned({
        screen: "ready",
        game,
        extra: { eliminated_count: eliminatedIds.length },
      });
    }
    onLeave();
  };

  useHardwareBack(() => {
    if (showWinner) {
      if (!replaying) leave();
      return true;
    }
    if (voteMode) {
      setVoteMode(false);
      return true;
    }
    // Sinon, BackButton demande confirmation avant de quitter.
    return false;
  });

  const replay = async () => {
    if (replaying) return;
    setReplaying(true);
    try {
      await onReplay();
    } finally {
      setReplaying(false);
    }
  };

  const eliminate = (playerId) => {
    if (winner || justEliminatedId) return;
    const player = game.players.find((entry) => entry.id === playerId);
    setEliminatedIds((current) =>
      current.includes(playerId) ? current : [...current, playerId]
    );
    if (player) {
      setEliminatedPlayers((current) =>
        current.some((entry) => entry.id === playerId) ? current : [...current, player]
      );
    }
    setSpeakOrder((current) => nextSpeakOrderAfterElimination(current, playerId));
    setJustEliminatedId(playerId);
  };

  const confirmVote = () => {
    const id = pendingVoteId;
    setPendingVoteId(null);
    setVoteMode(false);
    if (id !== null) eliminate(id);
  };

  const dismissElimination = () => {
    setJustEliminatedId(null);
  };

  const helpModal = (
    <HelpModal
      visible={showHelp}
      title={t("howToPlay")}
      lead={t("howToPlayLead")}
      sections={[
        { title: t("citizens"), color: colors.roles.citoyen.accent, text: t("citizensHelp") },
        { title: t("impostorsAndGhosts"), color: colors.roles.imposteur.accent, text: t("impostorsHelp") },
      ]}
      onClose={() => setShowHelp(false)}
    />
  );

  const eliminationModal = (
    <Modal
      visible={Boolean(justEliminated && justEliminatedRole)}
      transparent
      animationType="fade"
      onRequestClose={dismissElimination}
    >
      <View style={styles.overlay}>
        <FadeIn from="pop" style={styles.eliminationSheet}>
          {justEliminatedRole ? (
            <RoleBanner
              roleId={justEliminatedRole.id}
              height={hp(124)}
              imageSize={fs(180)}
              radius={fs(23)}
              style={styles.eliminationBanner}
            />
          ) : null}
          <Text style={styles.eliminationName}>{justEliminated?.name.toUpperCase()}</Text>
          {justEliminatedRole ? (
            <RoleLettering
              roleId={justEliminatedRole.id}
              height={fs(60)}
              style={styles.eliminationRole}
            />
          ) : null}

          <View style={styles.remainingCard}>
            <Text style={styles.remainingTitle}>{t("remainingRoles")}</Text>
            {remaining.length > 0 ? (
              // Espaces insécables : la ligne ne se coupe qu'après un « · »,
              // jamais entre un nombre et son rôle.
              <Text style={styles.remainingLine}>
                {remaining.map((part) => part.replace(/ /g, "\u00A0")).join("\u00A0· ")}
              </Text>
            ) : (
              <Text style={styles.remainingEmpty}>{t("nobodyLeft")}</Text>
            )}
          </View>

          <PrimaryButton label={t("continue")} onPress={dismissElimination} />
        </FadeIn>
      </View>
    </Modal>
  );

  if (showWinner) {
    const citizensWon = winner === "citizens_won";
    const impostors = game.players.filter((player) => player.roleId === "imposteur");
    const ghosts = game.players.filter((player) => player.roleId === "fantome");
    const sortedPlayers = [...game.players].sort(
      (a, b) => ROLE_ORDER[a.roleId] - ROLE_ORDER[b.roleId]
    );

    return (
      <GradientScreen variant={citizensWon ? "won" : "lost"}>
        <View style={styles.endContainer}>
          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            <View style={styles.endHeader}>
              <FadeIn from="pop">
                <Image source={require("../../assets/logo_head.png")} style={styles.mascot} resizeMode="contain" />
              </FadeIn>
              <FadeIn from="pop" delay={120} style={{ width: "100%" }}>
                <Text
                  style={[
                    styles.endTitle,
                    { textShadowColor: citizensWon ? "#1B2A6B" : "#5E0F33" },
                  ]}
                  accessibilityRole="header"
                >
                  {(citizensWon
                    ? t("citizensWin")
                    : t("impostorsWin", { count: impostors.length })
                  ).toUpperCase()}
                </Text>
              </FadeIn>
              <FadeIn delay={250}>
                <Text style={styles.endSubtitle}>
                  {citizensWon
                    ? t("impostorsCaught", { count: impostors.length })
                    : t("impostorsBluffed", {
                        names: joinNames(impostors.map((player) => player.name)),
                        count: impostors.length,
                      })}
                </Text>
              </FadeIn>
            </View>

            <View style={styles.duel}>
              <FadeIn from="left" distance={70} delay={350} style={styles.duelCard}>
                <Text style={[styles.duelLabel, { color: colors.roles.citoyen.solid }]}>
                  {t("wordsCitizens")}
                </Text>
                <Text style={duelWordStyle(game.wordPair.citoyen)} numberOfLines={3} adjustsFontSizeToFit>
                  {capitalizeWord(game.wordPair.citoyen).toUpperCase()}
                </Text>
              </FadeIn>
              <FadeIn
                from="right"
                distance={70}
                delay={350}
                style={[styles.duelCard, styles.duelCardImpostor]}
              >
                <Text style={[styles.duelLabel, { color: colors.roles.imposteur.solid }]}>
                  {t("wordsImpostors", { count: impostors.length })}
                </Text>
                <Text style={duelWordStyle(game.wordPair.imposteur)} numberOfLines={3} adjustsFontSizeToFit>
                  {capitalizeWord(game.wordPair.imposteur).toUpperCase()}
                </Text>
              </FadeIn>
              <View style={styles.vsWrap} pointerEvents="none">
                <FadeIn from="pop" delay={750} style={styles.vs}>
                  <Text style={styles.vsText}>VS</Text>
                </FadeIn>
              </View>
            </View>

            {ghosts.length > 0 ? (
              <FadeIn delay={900}>
                <Text style={styles.ghostLine}>
                  {t("ghostNoWord", {
                    names: joinNames(ghosts.map((player) => player.name)),
                    count: ghosts.length,
                  })}
                </Text>
              </FadeIn>
            ) : null}

            <FadeIn delay={950}>
              <Text style={[styles.sectionTitle, { color: "#FFD3E0" }]}>
                {t("rolesSection").toUpperCase()}
              </Text>
            </FadeIn>
            <View style={[styles.grid, { marginTop: 8 }]}>
              {sortedPlayers.map((player, index) => {
                const role = getRole(player.roleId);
                const isImpostor = player.roleId === "imposteur";
                return (
                  <FadeIn
                    key={player.id}
                    delay={1000 + Math.min(index, 10) * 50}
                    style={[
                      styles.cell,
                      isImpostor
                        ? { backgroundColor: colors.primary, borderColor: colors.primary }
                        : { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <RoleImage roleId={player.roleId} size={fs(46)} style={styles.cellImage} />
                    <View style={styles.cellCopy}>
                      <Text
                        style={[styles.cellName, { color: isImpostor ? colors.ink : colors.textPrimary }]}
                        numberOfLines={1}
                      >
                        {player.name}
                      </Text>
                      <Text style={[styles.cellRole, { color: isImpostor ? "#7A1515" : role.colors.accent }]}>
                        {role.label}
                      </Text>
                    </View>
                  </FadeIn>
                );
              })}
            </View>
          </ScrollView>

          <FadeIn delay={1300} style={[styles.footer, { gap: 4 }]}>
            <PrimaryButton label={t("replay")} onPress={replay} loading={replaying} />
            <PrimaryButton label={t("mainMenu")} variant="link" onPress={onEditSettings} />
          </FadeIn>
        </View>
        {helpModal}
      </GradientScreen>
    );
  }

  return (
    <GradientScreen variant="game">
      <View style={styles.container}>
        <BackButton icon="close" onPress={() => setShowLeaveConfirm(true)} />
        <InfoButton onPress={() => setShowHelp(true)} accessibilityLabel={t("howToPlay")} />

        <ScreenTitle
          title={t("yourTurn").toUpperCase()}
          subtitle={voteMode ? t("votePick") : t("speakOrderHint")}
          size={28}
        />

        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {speakOrder.map((player, index) => {
            const first = index === 0;
            // La pastille du 1er joueur n'apparait en « pop » qu'a l'arrivee sur
            // l'ecran, pas a chaque passage en mode vote.
            const numberContent = (
              <Text style={[styles.numberText, first && styles.numberTextFirst]}>{index + 1}</Text>
            );
            const number =
              first && Date.now() - mountedAt.current < 1500 ? (
                <FadeIn from="pop" delay={550} style={[styles.number, styles.numberFirst]}>
                  {numberContent}
                </FadeIn>
              ) : (
                <View style={[styles.number, first && styles.numberFirst]}>{numberContent}</View>
              );
            const nameText = (
              <Text style={styles.playerName} numberOfLines={1}>
                {player.name}
              </Text>
            );
            return (
              <FadeIn key={player.id} from="left" distance={40} delay={120 + Math.min(index, 10) * 70}>
                {voteMode ? (
                  // En vote, toute la ligne sert a designer le joueur.
                  <Pressable
                    onPress={() => setPendingVoteId(player.id)}
                    accessibilityRole="button"
                    accessibilityLabel={t("eliminateConfirm", { name: player.name })}
                    style={({ pressed }) => [
                      styles.playerRow,
                      styles.playerRowVote,
                      pressed && styles.playerRowPressed,
                    ]}
                  >
                    {number}
                    {nameText}
                  </Pressable>
                ) : (
                  // Hors vote, seul l'oeil est actif : revoir son mot.
                  <View style={styles.playerRow}>
                    <View
                      style={styles.rowLabel}
                      accessible
                      accessibilityLabel={
                        first
                          ? t("firstSpeakerA11y", { n: index + 1, name: player.name })
                          : `${index + 1}. ${player.name}`
                      }
                    >
                      {number}
                      {nameText}
                    </View>
                    <Pressable
                      onPress={() => setPeekId(player.id)}
                      hitSlop={6}
                      accessibilityRole="button"
                      accessibilityLabel={t("peekA11y", { name: player.name })}
                      style={({ pressed }) => [styles.peekButton, pressed && styles.peekButtonPressed]}
                    >
                      <Ionicons name="eye-outline" size={fs(22)} color={colors.textSecondary} />
                    </Pressable>
                  </View>
                )}
              </FadeIn>
            );
          })}

          {eliminatedPlayers.length > 0 ? (
            <FadeIn delay={500}>
              <Text style={styles.sectionTitle}>{t("eliminatedSection").toUpperCase()}</Text>
              <View style={[styles.grid, { marginTop: 8 }]}>
                {eliminatedPlayers.map((player) => {
                  const role = getRole(player.roleId);
                  return (
                    <View
                      key={player.id}
                      style={[styles.cell, { backgroundColor: role.colors.background, borderColor: role.colors.border }]}
                    >
                      <RoleImage roleId={player.roleId} size={fs(46)} style={styles.cellImage} />
                      <View style={styles.cellCopy}>
                        <Text style={[styles.cellName, styles.cellNameEliminated]} numberOfLines={1}>
                          {player.name}
                        </Text>
                        <Text style={[styles.cellRole, { color: role.colors.accent }]}>{role.label}</Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </FadeIn>
          ) : null}
        </ScrollView>

        <FadeIn delay={600} style={styles.footer}>
          {!voteMode ? <Text style={styles.footerHint}>{t("debateHint")}</Text> : null}
          {voteMode ? (
            <PrimaryButton label={t("cancelVote")} variant="ghost" onPress={() => setVoteMode(false)} />
          ) : (
            <PrimaryButton label={t("startVote")} variant="danger" onPress={() => setVoteMode(true)} />
          )}
        </FadeIn>

        {helpModal}

        <ConfirmModal
          visible={Boolean(pendingVote)}
          title={pendingVote ? t("eliminateConfirm", { name: pendingVote.name }) : ""}
          confirmLabel={t("eliminate")}
          highlightConfirm
          confirmVariant="danger"
          onConfirm={confirmVote}
          onCancel={() => setPendingVoteId(null)}
        />

        <ConfirmModal
          visible={showLeaveConfirm}
          title={t("leaveConfirm")}
          confirmLabel={t("ok")}
          onConfirm={leave}
          onCancel={() => setShowLeaveConfirm(false)}
        />

        {eliminationModal}

        <WordPeekModal player={peekPlayer} showRoles={showRoles} onClose={() => setPeekId(null)} />
      </View>
    </GradientScreen>
  );
}
