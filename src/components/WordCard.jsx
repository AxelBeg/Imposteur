import { StyleSheet, Text } from "react-native";
import { useI18n } from "../i18n";
import { getRole } from "../services/roles";
import { capitalizeWord } from "../services/wordSelector";
import { colors } from "../theme/theme";
import FlipCard, { CardText } from "./FlipCard";

// Carte du mot d'un joueur, a la distribution et pour revoir son mot. Un appui
// la retourne (onReveal) ; revealed dit quelle face est visible.
export default function WordCard({ player, showRoles = true, width, revealed, onReveal }) {
  const { t } = useI18n();
  const role = getRole(player.roleId);
  // Roles caches : rien sur la carte ne doit trahir le camp. Le fantome, lui,
  // sait deja qu'il n'a pas de mot.
  const showArt = showRoles || !role.hasWord;
  const k = width / 360;
  const word = role.hasWord ? capitalizeWord(player.word) : "";
  const content = role.hasWord ? `${t("revealYourWord")} ${word}` : t("noWord");

  return (
    <FlipCard
      width={width}
      revealed={revealed}
      onReveal={onReveal}
      roleId={showArt ? role.id : null}
      accessibilityLabel={
        revealed ? (showArt ? `${role.label}. ${content}` : content) : t("peekShow")
      }
      accessibilityHint={revealed ? undefined : t("revealA11y")}
    >
      {role.hasWord ? (
        <>
          <Text style={[styles.wordLabel, { fontSize: 15 * k, letterSpacing: 2 * k }]}>
            {t("revealYourWord").toUpperCase()}
          </Text>
          <CardText text={word.toUpperCase()} width={width} large={!showArt} />
        </>
      ) : (
        <Text style={[styles.noWord, { fontSize: 23 * k }]}>{t("noWord")}</Text>
      )}
    </FlipCard>
  );
}

const styles = StyleSheet.create({
  wordLabel: {
    fontWeight: "800",
    color: colors.inkSecondary,
  },
  noWord: {
    fontWeight: "800",
    color: colors.ink,
    textAlign: "center",
  },
});
