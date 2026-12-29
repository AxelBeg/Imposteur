import { useState } from "react";
import { Keyboard, Text, TextInput, View } from "react-native";
import { useI18n } from "../i18n";
import { colors } from "../theme/theme";
import { useStyles } from "../theme/layout";
import PrimaryButton from "./PrimaryButton";

// Derniere chance du fantome elimine : un seul essai pour ecrire le mot des
// citoyens. onSubmit recoit le texte saisi.
export default function GhostGuess({ name, onSubmit }) {
  const { t } = useI18n();
  const [guess, setGuess] = useState("");
  const trimmed = guess.trim();
  const { styles } = useStyles(({ wp, hp, fs, shadows }) => ({
    container: {
      width: "100%",
      gap: hp(14),
    },
    lead: {
      fontSize: fs(15),
      lineHeight: fs(21),
      color: colors.textSecondary,
      textAlign: "center",
    },
    input: {
      width: "100%",
      height: hp(52),
      backgroundColor: colors.card,
      borderRadius: fs(16),
      paddingHorizontal: wp(16),
      fontSize: fs(17),
      fontWeight: "600",
      color: colors.ink,
      ...shadows.card,
    },
  }));

  const submit = () => {
    if (!trimmed) return;
    Keyboard.dismiss();
    onSubmit(trimmed);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.lead}>{t("ghostGuessLead", { name })}</Text>
      <TextInput
        style={styles.input}
        placeholder={t("ghostGuessPlaceholder")}
        placeholderTextColor={colors.inkSecondary}
        value={guess}
        onChangeText={setGuess}
        onSubmitEditing={submit}
        submitBehavior="submit"
        maxLength={60}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
        accessibilityLabel={t("ghostGuessPlaceholder")}
      />
      <PrimaryButton label={t("ghostGuessSubmit")} onPress={submit} disabled={!trimmed} />
    </View>
  );
}
