import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import en from "./strings/en";
import fr from "./strings/fr";

// Langues traduites (textes de l'interface ET listes de mots, voir
// wordSelector.js). Toute autre langue du telephone bascule sur l'anglais.
const STRINGS = { fr, en };
export const LANGUAGES = Object.keys(STRINGS);
const FALLBACK_LANGUAGE = "en";
const STORAGE_KEY = "imposteur.language";

// Format des nombres par langue ("12 345" / "12,345").
export const NUMBER_LOCALES = { fr: "fr-FR", en: "en-US" };

function deviceLanguage() {
  try {
    return getLocales().map((locale) => locale.languageCode).find((code) => STRINGS[code]) ?? FALLBACK_LANGUAGE;
  } catch {
    return FALLBACK_LANGUAGE;
  }
}

// Langue en vigueur, lue aussi hors des composants (selection des mots,
// alertes d'achat, analytics).
let currentLanguage = deviceLanguage();
const listeners = new Set();

export function getLanguage() {
  return currentLanguage;
}

// Prevenu a chaque changement de langue (ex: propriete analytics).
export function onLanguageChange(listener) {
  listeners.add(listener);
  listener(currentLanguage);
  return () => listeners.delete(listener);
}

function applyLanguage(language) {
  const next = STRINGS[language] ? language : deviceLanguage();
  if (next === currentLanguage) return;
  currentLanguage = next;
  listeners.forEach((listener) => listener(next));
}

// t("speaksFirst", { name: "Léa" }). Une traduction peut etre une fonction
// (pluriels) : elle recoit alors les parametres.
export function t(key, params = {}) {
  const value = STRINGS[currentLanguage][key] ?? STRINGS[FALLBACK_LANGUAGE][key];
  if (typeof value === "function") return value(params);
  if (typeof value !== "string") return key;
  return value.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
}

const I18nContext = createContext(null);

// Charge le choix enregistre ("auto" = langue du telephone) avant d'afficher
// l'app, pour ne pas montrer un ecran dans la mauvaise langue.
export function I18nProvider({ children }) {
  const [language, setLanguageState] = useState(currentLanguage);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let stored = null;
      try {
        stored = await AsyncStorage.getItem(STORAGE_KEY);
      } catch {
        // langue du telephone
      }
      if (cancelled) return;
      applyLanguage(stored);
      setLanguageState(currentLanguage);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setLanguage = useCallback((next) => {
    applyLanguage(next);
    setLanguageState(currentLanguage);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  // t change d'identite avec la langue : les composants qui l'utilisent dans
  // un useMemo/useCallback se recalculent.
  const value = useMemo(
    () => ({ language, setLanguage, t: (key, params) => t(key, params) }),
    [language, setLanguage]
  );

  return ready ? createElement(I18nContext.Provider, { value }, children) : null;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used within I18nProvider");
  return value;
}
