import { useState } from "react";
import { Text, View } from "react-native";
import BackButton from "../components/BackButton";
import FadeIn from "../components/FadeIn";
import GradientScreen from "../components/GradientScreen";
import HelpModal from "../components/HelpModal";
import InfoButton from "../components/InfoButton";
import PrimaryButton from "../components/PrimaryButton";
import RoleCounter from "../components/RoleCounter";
import ScreenTitle from "../components/ScreenTitle";
import { useI18n } from "../i18n";
import {
  isRoleCompositionValid,
  maxRoleCount,
  MIN_ROLE_COUNTS,
  ROLES,
  totalRoleCount,
} from "../services/roles";
import { colors } from "../theme/theme";
import { useStyles } from "../theme/layout";

export default function RolesScreen({
  playerCount,
  roleCounts,
  onIncrementRole,
  onDecrementRole,
  onNext,
  onBack,
}) {
  const { t } = useI18n();
  const [showHelp, setShowHelp] = useState(false);
  const total = totalRoleCount(roleCounts);
  const isValid = isRoleCompositionValid(roleCounts, playerCount);
  // Le compte est bon mais la repartition ne permet pas de jouer : dire pourquoi.
  const missingRoles = total === playerCount && !isValid;
  const { styles } = useStyles(({ hp, fs, page }) => ({
    container: {
      flex: 1,
      paddingHorizontal: page.paddingHorizontal,
      paddingTop: page.paddingTop,
      alignItems: "center",
    },
    rolesList: {
      width: "100%",
      gap: hp(12),
    },
    total: {
      marginTop: hp(20),
      fontSize: fs(15),
      fontWeight: "800",
      textAlign: "center",
    },
    totalValid: {
      color: colors.primaryText,
    },
    totalInvalid: {
      color: colors.secondaryText,
    },
    footer: {
      width: "100%",
      alignItems: "center",
      marginTop: "auto",
      paddingBottom: hp(24),
    },
  }));

  return (
    <GradientScreen variant="setup">
      <View style={styles.container}>
        <BackButton onPress={onBack} />
        <InfoButton onPress={() => setShowHelp(true)} />

        <ScreenTitle title={t("rolesTitle").toUpperCase()} subtitle={t("rolesSubtitle")} from="right" />

        <View style={styles.rolesList}>
          {ROLES.map((role, index) => (
            <FadeIn key={role.id} from="right" delay={80 + index * 70}>
            <RoleCounter
              role={role}
              value={roleCounts[role.id] || 0}
              onIncrement={() => onIncrementRole(role.id)}
              onDecrement={() => onDecrementRole(role.id)}
              minValue={0}
              maxValue={maxRoleCount(role.id, roleCounts, playerCount)}
              accentColor={colors.primaryText}
            />
            </FadeIn>
          ))}
        </View>

        <FadeIn from="right" delay={300}>
          <Text style={[styles.total, isValid ? styles.totalValid : styles.totalInvalid]}>
            {missingRoles
              ? t("rolesMinimum", MIN_ROLE_COUNTS)
              : t("playersAssigned", { total, count: playerCount })}
          </Text>
        </FadeIn>

        <FadeIn from="up" delay={360} style={styles.footer}>
          <PrimaryButton label={t("next")} onPress={onNext} disabled={!isValid} />
        </FadeIn>

        <HelpModal
          visible={showHelp}
          title={t("rolesTitle")}
          lead={t("rolesHelpLead")}
          sections={["citoyen", "imposteur", "fantome"].map((roleId) => ({
            roleId,
            text: t(`roleHelp_${roleId}`),
          }))}
          onClose={() => setShowHelp(false)}
        />
      </View>
    </GradientScreen>
  );
}
