import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useI18n } from "../i18n";
import { colors } from "../theme/theme";
import { useStyles } from "../theme/layout";
import PrimaryButton from "./PrimaryButton";

// Fenetre de confirmation. Par defaut le bouton mis en avant est « Annuler »
// (action sure) ; highlightConfirm met en avant la confirmation.
export default function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  highlightConfirm = false,
  confirmVariant = "primary",
}) {
  const { t } = useI18n();
  const { styles } = useStyles(({ wp, hp, fs, shadows, page }) => ({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(8, 6, 28, 0.7)",
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: page.paddingHorizontal,
    },
    sheet: {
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
    title: {
      fontSize: fs(20),
      fontWeight: "800",
      color: colors.textPrimary,
      textAlign: "center",
      marginBottom: hp(8),
    },
    message: {
      fontSize: fs(15),
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: hp(21),
    },
    actions: {
      width: "100%",
      alignItems: "center",
      gap: hp(10),
      marginTop: hp(20),
    },
  }));

  const cancel = cancelLabel ?? t("cancel");
  const confirm = confirmLabel ?? t("yes");

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onCancel} activeOpacity={1} />
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}
          <View style={styles.actions}>
            {highlightConfirm ? (
              <>
                <PrimaryButton label={confirm} variant={confirmVariant} onPress={onConfirm} />
                <PrimaryButton label={cancel} variant="ghost" onPress={onCancel} />
              </>
            ) : (
              <>
                <PrimaryButton label={cancel} onPress={onCancel} />
                <PrimaryButton label={confirm} variant="ghost" onPress={onConfirm} />
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
