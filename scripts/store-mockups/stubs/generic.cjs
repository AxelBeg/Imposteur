// Tout ce qui parle au natif (pubs, achats, PostHog, stockage...) : un objet muet.
// Chaque propriete est elle-meme muette, chaque appel renvoie Promise<null>,
// et `new` fonctionne (ex: new PostHog(...)).
const silent = () =>
  new Proxy(function () {}, {
    get: (_, key) => {
      if (key === '__esModule') return true;
      if (key === 'then' || typeof key === 'symbol') return undefined;
      return silent();
    },
    apply: () => Promise.resolve(null),
    construct: () => silent(),
  });

// esbuild ne copie que les proprietes propres d'un module CommonJS : le proxy
// sert de prototype, pour que tout import nomme le trouve par heritage.
module.exports = Object.create(silent());
Object.defineProperty(module.exports, '__esModule', { value: true });
