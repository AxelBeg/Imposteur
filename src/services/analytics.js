import { Platform } from "react-native";
import PostHog from "posthog-react-native";
import { onLanguageChange } from "../i18n";
import { SIMILARITY_LABELS } from "./wordSelector";
import { ALL_THEMES_PRODUCT_ID, isThemeFree, themeIdForProduct } from "./themeProducts";

// Clé publique PostHog (phc_) : prévue pour le client, pas un secret serveur.
export const POSTHOG_API_KEY =
  process.env.EXPO_PUBLIC_POSTHOG_API_KEY ?? "phc_A8yR7bizrxU4dkpQkokz9ctwKGiGmb2a3eM2e6n9KAHk";
export const POSTHOG_HOST =
  process.env.EXPO_PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com";

// Evenements automatiques sans interet : PostHog les active en bloc avec les
// installations, on les jette donc avant l'envoi.
const IGNORED_EVENTS = new Set([
  "Application Opened",
  "Application Became Active",
  "Application Backgrounded",
]);

export const posthog = new PostHog(POSTHOG_API_KEY, {
  host: POSTHOG_HOST,
  // Necessaire pour Application Installed / Updated ; le reste est filtre.
  captureAppLifecycleEvents: true,
  before_send: (event) => (event && IGNORED_EVENTS.has(event.event) ? null : event),
  enableSessionReplay: false,
  errorTracking: {
    autocapture: { uncaughtExceptions: true, unhandledRejections: true },
  },
});

posthog.register({
  platform: Platform.OS,
  environment: __DEV__ ? "development" : "production",
});

// Langue de l'interface (et donc des mots) sur chaque evenement.
onLanguageChange((language) => {
  posthog.register({ language });
});

export function elapsedSeconds(startedAt) {
  if (!startedAt) return undefined;
  return Math.max(0, Math.round((Date.now() - startedAt) / 1000));
}

export function themeAccess(themeId, purchased) {
  if (isThemeFree(themeId)) return "free";
  return purchased ? "purchased" : "ad";
}

// Parametres de la partie, identiques sur game_started, game_finished et
// game_abandoned pour pouvoir filtrer les trois de la meme facon.
export function gameProperties(game) {
  const { themeId, themeIds, players, roleCounts, similarity, showRoles, isReplay, purchased } = game;
  return {
    // theme_id : theme tire ; theme_ids : tous les themes coches.
    theme_id: themeId,
    theme_ids: themeIds,
    theme_count: themeIds.length,
    player_count: players.length,
    imposteur_count: roleCounts?.imposteur || 0,
    citoyen_count: roleCounts?.citoyen || 0,
    fantome_count: roleCounts?.fantome || 0,
    similarity,
    similarity_label: SIMILARITY_LABELS[similarity] ?? String(similarity),
    hidden_roles: !showRoles,
    is_replay: Boolean(isReplay),
    theme_access: themeAccess(themeId, purchased),
  };
}

export function purchaseProperties(productId) {
  const isPack = productId === ALL_THEMES_PRODUCT_ID;
  return {
    product_id: productId,
    is_pack: isPack,
    theme_id: isPack ? "all" : themeIdForProduct(productId),
  };
}

export function trackGameStarted(game) {
  posthog.capture("game_started", {
    ...gameProperties(game),
    $set: { last_theme_id: game.themeId },
  });
}

export function trackGameFinished({ winner, game, eliminatedCount }) {
  posthog.capture("game_finished", {
    ...gameProperties(game),
    winner,
    eliminated_count: eliminatedCount,
    duration_seconds: elapsedSeconds(game.startedAt),
  });
}

export function trackGameAbandoned({ screen, game, extra }) {
  posthog.capture("game_abandoned", {
    ...gameProperties(game),
    screen,
    duration_seconds: elapsedSeconds(game.startedAt),
    ...extra,
  });
}

export function trackAdStarted({ themeId, placement }) {
  posthog.capture("ad_started", { theme_id: themeId, placement });
}

export function trackAdWatched({ themeId, placement, result }) {
  posthog.capture("ad_watched", { theme_id: themeId, placement, result });
}

export function trackPaywallShown({ themeId }) {
  posthog.capture("paywall_shown", { theme_id: themeId });
}

export function trackPaywallDismissed({ themeId }) {
  posthog.capture("paywall_dismissed", { theme_id: themeId });
}

export function trackPurchaseStarted(productId) {
  posthog.capture("purchase_started", purchaseProperties(productId));
}

export function trackPurchaseCompleted(productId) {
  posthog.capture("purchase_completed", {
    ...purchaseProperties(productId),
    $set: { has_purchased: true, last_purchase_product: productId },
  });
}

export function trackPurchaseCancelled(productId) {
  posthog.capture("purchase_cancelled", purchaseProperties(productId));
}

export function trackPurchaseFailed(productId, error) {
  posthog.capture("purchase_failed", {
    ...purchaseProperties(productId),
    error_code: error?.code,
    error_message: error?.message,
  });
}

export function trackPurchasesRestored() {
  posthog.capture("purchases_restored");
}
