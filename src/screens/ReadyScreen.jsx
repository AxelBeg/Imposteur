import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { RoleImage } from "../components/Artwork";
import BackButton from "../components/BackButton";
import ConfirmModal from "../components/ConfirmModal";
import EliminationModal from "../components/EliminationModal";
import FadeIn from "../components/FadeIn";
import GradientScreen from "../components/GradientScreen";
import HelpModal from "../components/HelpModal";
import InfoButton from "../components/InfoButton";
import PrimaryButton from "../components/PrimaryButton";
import ScreenTitle from "../components/ScreenTitle";
import Wiggle, { WIGGLE_ROOM } from "../components/Wiggle";
import WordPeekModal from "../components/WordPeekModal";
import { useHardwareBack } from "../hooks/useHardwareBack";
import { t as translate, useI18n } from "../i18n";
import { trackGameAbandoned, trackGameFinished } from "../services/analytics";
import { createSpeakOrder, nextSpeakOrderAfterElimination } from "../services/gameSetup";
import { isGhostGuessCorrect } from "../services/ghostGuess";
import { shouldShowHowToPlay } from "../services/howToPlay";
import {
  getGameWinner,
  getRole,
  countAliveByRole,
} from "../services/roles";
import { capitalizeWord, getThemes } from "../services/wordSelector";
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
  // Derniere chance du fantome elimine : mot rate, ou fantome qui a trouve.
  const [wrongGuess, setWrongGuess] = useState(null);
  const [ghostWinnerId, setGhostWinnerId] = useState(null);
  const [voteMode, setVoteMode] = useState(false);
  const [pendingVoteId, setPendingVoteId] = useState(null);
  const [peekId, setPeekId] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const aliveCounts = countAliveByRole(game.players, eliminatedIds);
  const justEliminated = game.players.find((player) => player.id === justEliminatedId);
  const ghostWinner = game.players.find((player) => player.id === ghostWinnerId);
  // Le vainqueur n'est connu qu'apres l'essai du fantome elimine.
  const awaitingGuess = justEliminated?.roleId === "fantome" && wrongGuess === null && !ghostWinner;
  const winner = ghostWinner ? "ghost_won" : awaitingGuess ? null : getGameWinner(aliveCounts);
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
    // Place pour les lignes qui tremblent en vote : la liste coupe ses bords.
    playerList: {
      flex: 1,
      margin: -WIGGLE_ROOM,
    },
    listContent: {
      padding: WIGGLE_ROOM,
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
      marginTop: hp(18),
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
    // Fin de partie : les joueurs elimines s'effacent, les survivants ressortent.
    cellEliminated: {
      backgroundColor: "transparent",
      borderStyle: "dashed",
      borderColor: "rgba(255,255,255,0.28)",
    },
    cellFaded: {
      opacity: 0.55,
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
    // Un personnage par role gagnant, cote a cote s'il y en a deux.
    winners: {
      flexDirection: "row",
      justifyContent: "center",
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
    endTitleLong: {
      fontSize: fs(27),
      lineHeight: fs(31),
    },
    endSubtitle: {
      fontSize: fs(15),
      color: "#FFF0F4",
      textAlign: "center",
    },
    duel: {
      flexDirection: "row",
      gap: wp(10),
      marginTop: hp(18),
    },
    duelCard: {
      flex: 1,
      minHeight: hp(104),
      paddingVertical: hp(12),
      borderRadius: fs(22),
      backgroundColor: colors.card,
      alignItems: "center",
      gap: hp(4),
      paddingHorizontal: fs(12),
      boxShadow: `0px ${hp(6)}px 0px rgba(0,0,0,0.18)`,
    },
    duelLabel: {
      fontSize: fs(12),
      fontWeight: "800",
      letterSpacing: wp(1.5),
      textTransform: "uppercase",
    },
    // Le mot est centre sous le libelle, qui reste en haut : les deux libelles
    // sont alignes meme si un mot prend plus de lignes que l'autre.
    duelWordArea: {
      flex: 1,
      width: "100%",
      justifyContent: "center",
    },
    duelWord: {
      fontFamily: fonts.display,
      fontSize: fs(25),
      lineHeight: fs(30),
      paddingTop: fs(6),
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
    themeLine: {
      marginTop: hp(14),
      fontSize: fs(15),
      fontWeight: "800",
      color: colors.textPrimary,
      textAlign: "center",
    },
    ghostLine: {
      marginTop: hp(8),
      fontSize: fs(13),
      color: "#FFE0EA",
      textAlign: "center",
    },
  }));

  // Taille selon le plus long morceau des deux mots, pour ne jamais couper un
  // mot en deux et garder la meme taille sur les deux cartes.
  const longestPart = Math.max(
    ...[game.wordPair.citoyen, game.wordPair.imposteur]
      .flatMap((word) => word.split(/[\s-]+/))
      .map((part) => part.length)
  );
  const duelWordStyle = [
    styles.duelWord,
    longestPart > 7 && styles.duelWordMedium,
    longestPart > 9 && styles.duelWordLong,
    longestPart > 12 && styles.duelWordXLong,
  ];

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
    setWrongGuess(null);
    setJustEliminatedId(playerId);
  };

  const submitGhostGuess = (guess) => {
    if (isGhostGuessCorrect(guess, game.wordPair.citoyen)) {
      setGhostWinnerId(justEliminatedId);
      setJustEliminatedId(null);
    } else {
      setWrongGuess(guess);
    }
  };

  const confirmVote = () => {
    const id = pendingVoteId;
    setPendingVoteId(null);
    setVoteMode(false);
    if (id !== null) eliminate(id);
  };

  const dismissElimination = () => {
    // La touche retour ne doit pas faire perdre son essai au fantome.
    if (awaitingGuess) return;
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
        { title: t("ghosts"), color: colors.roles.fantome.accent, text: t("ghostsHelp") },
      ]}
      onClose={() => setShowHelp(false)}
    />
  );

  if (showWinner) {
    const citizensWon = winner === "citizens_won";
    const impostors = game.players.filter((player) => player.roleId === "imposteur");
    const ghosts = game.players.filter((player) => player.roleId === "fantome");
    // Les adversaires gagnent par camp ; seuls ceux encore en jeu ont bluffe
    // jusqu'au bout.
    const survivors = game.players.filter(
      (player) => player.roleId !== "citoyen" && !eliminatedIds.includes(player.id)
    );
    const impostorsWon = aliveCounts.imposteur > 0;
    const ghostsWon = aliveCounts.fantome > 0;
    const winningRoles = citizensWon
      ? ["citoyen"]
      : ghostWinner
        ? ["fantome"]
        : [impostorsWon && "imposteur", ghostsWon && "fantome"].filter(Boolean);
    const winnerSize = fs(winningRoles.length > 1 ? 148 : 168);
    let endTitle;
    let endSubtitle;
    if (citizensWon) {
      endTitle = t("citizensWin");
      endSubtitle = t("impostorsCaught", { count: impostors.length });
    } else if (ghostWinner) {
      endTitle = t("ghostsWin", { count: 1 });
      endSubtitle = t("ghostGuessedRight", { name: ghostWinner.name });
    } else {
      if (impostorsWon && ghostsWon) {
        endTitle = t("impostorsAndGhostsWin", { impostors: impostors.length, ghosts: ghosts.length });
      } else if (ghostsWon) {
        endTitle = t("ghostsWin", { count: ghosts.length });
      } else {
        endTitle = t("impostorsWin", { count: impostors.length });
      }
      endSubtitle = t("impostorsBluffed", {
        names: joinNames(survivors.map((player) => player.name)),
        count: survivors.length,
      });
    }
    const sortedPlayers = [...game.players].sort(
      (a, b) => eliminatedIds.includes(a.id) - eliminatedIds.includes(b.id)
    );

    return (
      <GradientScreen variant={citizensWon ? "won" : "lost"}>
        <View style={styles.endContainer}>
          <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
            <View style={styles.endHeader}>
              <View style={styles.winners}>
                {winningRoles.map((roleId, index) => (
                  <FadeIn key={roleId} from="pop" delay={index * 100}>
                    <RoleImage roleId={roleId} size={winnerSize} />
                  </FadeIn>
                ))}
              </View>
              <FadeIn from="pop" delay={120} style={{ width: "100%" }}>
                <Text
                  style={[
                    styles.endTitle,
                    endTitle.length > 20 && styles.endTitleLong,
                    { textShadowColor: citizensWon ? "#1B2A6B" : "#5E0F33" },
                  ]}
                  accessibilityRole="header"
                >
                  {endTitle.toUpperCase().replace(" !", "\u00A0!")}
                </Text>
              </FadeIn>
              <FadeIn delay={250}>
                <Text style={styles.endSubtitle}>
                  {endSubtitle}
                </Text>
              </FadeIn>
            </View>

            <View style={styles.duel}>
              <FadeIn
                from="left"
                distance={70}
                delay={350}
                style={styles.duelCard}
              >
                <Text style={[styles.duelLabel, { color: colors.roles.citoyen.solid }]}>
                  {t("wordsCitizens")}
                </Text>
                <View style={styles.duelWordArea}>
                  <Text style={duelWordStyle} numberOfLines={3} adjustsFontSizeToFit>
                    {capitalizeWord(game.wordPair.citoyen).toUpperCase()}
                  </Text>
                </View>
              </FadeIn>
              <FadeIn
                from="right"
                distance={70}
                delay={350}
                style={styles.duelCard}
              >
                <Text style={[styles.duelLabel, { color: colors.roles.imposteur.solid }]}>
                  {t("wordsImpostors", { count: impostors.length })}
                </Text>
                <View style={styles.duelWordArea}>
                  <Text style={duelWordStyle} numberOfLines={3} adjustsFontSizeToFit>
                    {capitalizeWord(game.wordPair.imposteur).toUpperCase()}
                  </Text>
                </View>
              </FadeIn>
            </View>

            {game.themeIds.length > 1 ? (
              <FadeIn delay={650}>
                <Text style={styles.themeLine}>
                  {t("themeChip", {
                    theme: getThemes().find((theme) => theme.id === game.themeId)?.label,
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
                const eliminated = eliminatedIds.includes(player.id);
                return (
                  <FadeIn
                    key={player.id}
                    delay={1000 + Math.min(index, 10) * 50}
                    style={[
                      styles.cell,
                      { backgroundColor: role.colors.background, borderColor: role.colors.border },
                      eliminated && styles.cellEliminated,
                    ]}
                    accessible
                    accessibilityLabel={
                      eliminated
                        ? t("eliminatedA11y", { name: player.name, role: role.label })
                        : `${player.name}, ${role.label}`
                    }
                  >
                    <RoleImage
                      roleId={player.roleId}
                      size={fs(46)}
                      style={[styles.cellImage, eliminated && styles.cellFaded]}
                    />
                    <View style={[styles.cellCopy, eliminated && styles.cellFaded]}>
                      <Text
                        style={[styles.cellName, { color: colors.textPrimary }]}
                        numberOfLines={1}
                      >
                        {player.name}
                      </Text>
                      <Text style={[styles.cellRole, { color: role.colors.accent }]}>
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
            <PrimaryButton label={t("mainMenu")} variant="link" onPress={onEditSettings} disabled={replaying} />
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
          style={styles.playerList}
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
                  <Wiggle index={index}>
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
                  </Wiggle>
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
                        <Text style={[styles.cellName]} numberOfLines={1}>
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

        <EliminationModal
          player={pendingVote ?? justEliminated}
          eliminated={Boolean(justEliminated)}
          awaitingGuess={awaitingGuess}
          wrongGuess={wrongGuess}
          onConfirm={confirmVote}
          onCancel={() => setPendingVoteId(null)}
          onGuess={submitGhostGuess}
          onContinue={dismissElimination}
        />

        <ConfirmModal
          visible={showLeaveConfirm}
          title={t("leaveConfirm")}
          confirmLabel={t("ok")}
          onConfirm={leave}
          onCancel={() => setShowLeaveConfirm(false)}
        />

        <WordPeekModal player={peekPlayer} showRoles={showRoles} onClose={() => setPeekId(null)} />
      </View>
    </GradientScreen>
  );
}
