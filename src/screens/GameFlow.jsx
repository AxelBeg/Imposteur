import { useState } from "react";
import { StyleSheet, View } from "react-native";
import FadeIn from "../components/FadeIn";
import { trackGameStarted } from "../services/analytics";
import { createGame } from "../services/gameSetup";
import { defaultRoleCounts } from "../services/roles";
import { useThemeAccess } from "../services/ThemeAccessContext";
import { DEFAULT_THEME_ID, MAX_SIMILARITY } from "../services/wordSelector";
import { colors } from "../theme/theme";
import HomeScreen from "./HomeScreen";
import MenuScreen from "./MenuScreen";
import ReadyScreen from "./ReadyScreen";
import RevealScreen from "./RevealScreen";
import RolesScreen from "./RolesScreen";
import SettingsScreen from "./SettingsScreen";
import ThemesScreen from "./ThemesScreen";

const MAX_PLAYERS = 20;

// Orchestre le flow de jeu (un seul telephone qui passe de joueur en joueur)
// via une simple machine a etats locale : menu -> roles -> themes -> settings
// -> reveal -> ready (eliminations jusqu'a un camp vainqueur).
export default function GameFlow() {
  const { needsReplayAd, unlockWithAd, isPurchased, clearAdUnlocks, freeThemeId } =
    useThemeAccess();
  const [screen, setScreen] = useState("menu");

  // Noms deja confirmes depuis le champ d'ajout du menu (le plus recent en tete).
  const [players, setPlayers] = useState([]);
  const [roleCounts, setRoleCounts] = useState(() => defaultRoleCounts(0));
  // Themes coches (toujours au moins un) : chaque partie en tire un au hasard,
  // garde secret jusqu'a l'ecran de fin.
  const [themeIds, setThemeIds] = useState([DEFAULT_THEME_ID]);
  const [similarity, setSimilarity] = useState(MAX_SIMILARITY);
  // Quand c'est desactive, chaque joueur voit seulement son mot : impossible
  // de savoir si on est imposteur ou citoyen.
  const [showRoles, setShowRoles] = useState(false);

  const [game, setGame] = useState(null);
  const [revealIndex, setRevealIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const addPlayer = (name) => {
    const trimmed = name.trim();
    if (!trimmed || players.length >= MAX_PLAYERS) return;
    const next = [trimmed, ...players];
    setPlayers(next);
    setRoleCounts(defaultRoleCounts(next.length));
  };

  const removePlayer = (index) => {
    const next = players.filter((_, i) => i !== index);
    setPlayers(next);
    setRoleCounts(defaultRoleCounts(next.length));
  };

  const incrementRole = (roleId) => {
    setRoleCounts((current) => ({ ...current, [roleId]: (current[roleId] || 0) + 1 }));
  };

  const decrementRole = (roleId) => {
    setRoleCounts((current) => ({
      ...current,
      [roleId]: Math.max(0, (current[roleId] || 0) - 1),
    }));
  };

  const resetLockedThemes = () => {
    setThemeIds((current) => {
      const kept = current.filter((id) => isPurchased(id) || id === freeThemeId);
      return kept.length > 0 ? kept : [freeThemeId];
    });
  };

  const leaveToMenu = () => {
    clearAdUnlocks();
    resetLockedThemes();
    setGame(null);
    setRevealIndex(0);
    setRevealed(false);
    setScreen("menu");
  };

  const launchGame = (isReplay = false) => {
    const newGame = createGame({ playerNames: players, roleCounts, themeIds, similarity });
    const session = {
      ...newGame,
      startedAt: Date.now(),
      isReplay: Boolean(isReplay),
      showRoles,
      roleCounts,
      purchased: isPurchased(newGame.themeId),
    };
    trackGameStarted(session);
    setGame(session);
    setRevealIndex(0);
    setRevealed(false);
    setScreen("reveal");
  };

  const replayGame = async () => {
    // Une seule pub des qu'un theme coche n'est pas achete, quel que soit le
    // tirage : la faire dependre du theme tire le revelerait aux joueurs.
    const adThemeId = themeIds.find(needsReplayAd);
    if (!adThemeId) {
      launchGame(true);
      return;
    }
    const unlocked = await unlockWithAd(adThemeId, "replay");
    if (unlocked) launchGame(true);
  };

  const goToNextPlayer = () => {
    if (revealIndex + 1 < game.players.length) {
      setRevealIndex((i) => i + 1);
      setRevealed(false);
    } else {
      setScreen("ready");
    }
  };

  // Fondu court entre deux ecrans (la cle change a chaque ecran et a chaque
  // joueur de la distribution) ; chaque ecran joue ensuite sa propre entree.
  const transitionKey = screen === "reveal" ? `reveal-${revealIndex}` : screen;
  return (
    <View style={styles.root}>
      <FadeIn key={transitionKey} from="up" distance={0} duration={220} style={styles.root}>
        {renderScreen()}
      </FadeIn>
    </View>
  );

  function renderScreen() {
  switch (screen) {
    case "menu":
      return (
        <MenuScreen
          players={players}
          maxPlayers={MAX_PLAYERS}
          onAddPlayer={addPlayer}
          onRemovePlayer={removePlayer}
          onNext={() => {
            setRoleCounts(defaultRoleCounts(players.length));
            setScreen("roles");
          }}
          onOpenTest={__DEV__ ? () => setScreen("test") : undefined}
        />
      );

    case "roles":
      return (
        <RolesScreen
          playerCount={players.length}
          roleCounts={roleCounts}
          onIncrementRole={incrementRole}
          onDecrementRole={decrementRole}
          onNext={() => setScreen("themes")}
          onBack={() => setScreen("menu")}
        />
      );

    case "themes":
      return (
        <ThemesScreen
          themeIds={themeIds}
          onChangeThemes={setThemeIds}
          onNext={() => setScreen("settings")}
          onBack={() => setScreen("roles")}
        />
      );

    case "settings":
      return (
        <SettingsScreen
          themeIds={themeIds}
          playerCount={players.length}
          roleCounts={roleCounts}
          similarity={similarity}
          onChangeSimilarity={setSimilarity}
          showRoles={showRoles}
          onChangeShowRoles={setShowRoles}
          onStart={() => launchGame()}
          onBack={() => setScreen("themes")}
        />
      );

    case "reveal":
      return (
        <RevealScreen
          game={game}
          playerIndex={revealIndex}
          showRoles={showRoles}
          revealed={revealed}
          onReveal={() => setRevealed(true)}
          onNext={goToNextPlayer}
          onLeave={leaveToMenu}
        />
      );

    case "ready":
      return (
        <ReadyScreen
          game={game}
          onReplay={replayGame}
          showRoles={showRoles}
          onEditSettings={leaveToMenu}
          onLeave={leaveToMenu}
        />
      );

    case "test":
      if (!__DEV__) return null;
      return <HomeScreen onBack={() => setScreen("menu")} />;

    default:
      return null;
  }
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
