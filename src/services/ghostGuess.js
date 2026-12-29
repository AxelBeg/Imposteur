// Derniere chance du fantome elimine : il ecrit le mot des citoyens.
// La casse et les accents ne comptent pas, ni ce qu'un clavier rend difficile
// a taper a l'identique (ponctuation, espaces, œ). Une faute, si.
function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe")
    .replace(/[\s.,:;!?&·'’‘`\-‐‑–—"«»]/g, "");
}

// « infirmier·ère » -> infirmier, infirmière. Le suffixe est en minuscules, ce
// qui laisse de cote le film « WALL·E ».
function acceptedForms(word) {
  const match = word.match(/^(.+)·([a-zà-ÿ]+)$/);
  if (!match) return [word];
  const [, masculine, suffix] = match;
  const ending = { ère: /er$/, rice: /eur$/, euse: /eur$/ }[suffix];
  const feminine = ending ? masculine.replace(ending, suffix) : masculine + suffix;
  return [word, masculine, feminine];
}

export function isGhostGuessCorrect(guess, word) {
  const attempt = normalize(guess);
  return attempt !== "" && acceptedForms(word).some((form) => normalize(form) === attempt);
}
