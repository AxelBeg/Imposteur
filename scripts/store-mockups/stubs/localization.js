// expo-localization : la langue du "telephone" vient de l'URL (?lang=fr|en).
export function getLocales() {
  const lang = new URLSearchParams(location.search).get('lang') || 'en';
  return [{ languageCode: lang, languageTag: lang }];
}
