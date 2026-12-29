import { t } from "../i18n";
import { colors } from "../theme/theme";

// Definition des roles disponibles dans une partie.
// "fantome" n'a jamais de mot : le joueur doit deviner le theme en ecoutant
// les autres, sans jamais trahir qu'il ne connait pas le mot secret.
// label est lu a chaque rendu, dans la langue de l'interface.
export const ROLES = [
  {
    id: "citoyen",
    get label() {
      return t("role_citoyen");
    },
    hasWord: true,
    colors: colors.roles.citoyen,
  },
  {
    id: "imposteur",
    get label() {
      return t("role_imposteur");
    },
    hasWord: true,
    colors: colors.roles.imposteur,
  },
  {
    id: "fantome",
    get label() {
      return t("role_fantome");
    },
    hasWord: false,
    colors: colors.roles.fantome,
  },
];

export const MIN_PLAYERS = 3;

// Nombre minimum de joueurs par role. Avec un seul citoyen, la partie serait
// perdue avant de commencer (voir getGameWinner).
export const MIN_ROLE_COUNTS = { imposteur: 1, citoyen: 2 };

export function getRole(roleId) {
  return ROLES.find((role) => role.id === roleId);
}

// Composition equilibree : ~25-35 % de roles adverses (imposteurs + fantomes).
// Les fantomes arrivent a partir de 6 joueurs, un 2e imposteur a partir de 9.
export function defaultRoleCounts(playerCount) {
  if (playerCount <= 0) {
    return { imposteur: 0, citoyen: 0, fantome: 0 };
  }

  let imposteur = 1;
  if (playerCount >= 9) imposteur = 2;
  if (playerCount >= 13) imposteur = 3;
  if (playerCount >= 18) imposteur = 4;

  let fantome = 0;
  if (playerCount >= 6) fantome = 1;
  if (playerCount >= 12) fantome = 2;

  let citoyen = playerCount - imposteur - fantome;
  if (citoyen < 1) {
    fantome = Math.max(0, fantome - (1 - citoyen));
    citoyen = playerCount - imposteur - fantome;
  }

  return { imposteur, citoyen, fantome };
}

export function totalRoleCount(roleCounts) {
  return ROLES.reduce((sum, role) => sum + (roleCounts[role.id] || 0), 0);
}

// Nombre maximum de joueurs pour un role : imposteurs et fantomes reunis ne
// depassent pas la moitie des joueurs.
export function maxRoleCount(roleId, roleCounts, playerCount) {
  if (roleId === "citoyen") return playerCount;
  const otherId = roleId === "imposteur" ? "fantome" : "imposteur";
  return Math.floor(playerCount / 2) - (roleCounts[otherId] || 0);
}

export function isRoleCompositionValid(roleCounts, playerCount) {
  const total = totalRoleCount(roleCounts);
  if (total !== playerCount) return false;
  return Object.entries(MIN_ROLE_COUNTS).every(
    ([roleId, min]) => (roleCounts[roleId] || 0) >= min
  );
}

export function countAliveByRole(players, eliminatedIds) {
  const eliminated = new Set(eliminatedIds);
  const counts = Object.fromEntries(ROLES.map((role) => [role.id, 0]));
  for (const player of players) {
    if (eliminated.has(player.id)) continue;
    counts[player.roleId] += 1;
  }
  return counts;
}

// Les citoyens gagnent quand plus aucun imposteur ni fantome n'est en jeu.
// Ils perdent des qu'il ne reste qu'un citoyen face a un adversaire : a un
// contre un, le vote serait bloque. (La victoire du fantome qui devine le mot
// est geree par ReadyScreen.)
export function getGameWinner(aliveCounts) {
  if ((aliveCounts.imposteur || 0) === 0 && (aliveCounts.fantome || 0) === 0) {
    return "citizens_won";
  }
  if ((aliveCounts.citoyen || 0) <= 1) return "citizens_lost";
  return null;
}

export function formatRoleCount(roleId, count) {
  const role = getRole(roleId);
  if (!role || count <= 0) return null;
  return t("roleCount", { roleId, count });
}
