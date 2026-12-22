// Rend les vrais ecrans de l'app (src/screens) dans un navigateur :
// react-native -> react-native-web, et des stubs pour tout ce qui touche au natif.
import esbuild from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const here = process.cwd();
const APP = resolve(here, '../..');
const appModules = join(APP, 'node_modules');
const GENERIC = /^(expo($|-)|posthog-react-native|react-native-google-mobile-ads|@react-native-async-storage)/;
// Services de l'app remplaces par des fonctions muettes (analytics : PostHog ;
// howToPlay : n'affiche pas l'aide au debut de partie).
const LOCAL = /(^|\/)services\/(analytics|howToPlay)$/;

const plugin = {
  name: 'stubs',
  setup(b) {
    b.onResolve({ filter: /^@app\// }, (a) => {
      const p = join(APP, a.path.slice(5));
      for (const c of [p, `${p}.js`, `${p}.jsx`, join(p, 'index.js')]) {
        if (existsSync(c) && statSync(c).isFile()) return { path: resolve(c) };
      }
      return undefined;
    });
    b.onResolve({ filter: /.*/ }, (a) => {
      if (a.kind === 'entry-point' || a.importer.includes('stubs')) return undefined;
      if (a.path === 'expo-localization') return { path: join(here, 'stubs/localization.js') };
      if (a.path === 'react-native-safe-area-context') return { path: join(here, 'stubs/safe.jsx') };
      if (GENERIC.test(a.path)) return { path: join(here, 'stubs/generic.cjs') };
      const target = a.path.startsWith('.') ? resolve(dirname(a.importer), a.path).replaceAll('\\', '/') : '';
      if (LOCAL.test(target)) return { path: join(here, 'stubs/generic.cjs') };
      // Achats : un joueur qui a pris le pack complet (pas de cadenas sur les themes).
      if (target.endsWith('services/purchasedThemes')) return { path: join(here, 'stubs/purchased.js') };
      return undefined;
    });
  },
};

await esbuild.build({
  entryPoints: ['src/main.jsx'],
  outfile: 'build/app.js',
  bundle: true,
  format: 'iife',
  platform: 'browser',
  jsx: 'automatic',
  logLevel: 'warning',
  loader: { '.js': 'jsx', '.png': 'file', '.jpg': 'file', '.ttf': 'file' },
  resolveExtensions: ['.web.js', '.web.jsx', '.js', '.jsx', '.json'],
  mainFields: ['browser', 'module', 'main'],
  nodePaths: [appModules],
  alias: {
    'react-native': join(appModules, 'react-native-web'),
    react: join(appModules, 'react'),
    'react-dom': join(appModules, 'react-dom'),
  },
  define: { __DEV__: 'false', 'process.env.NODE_ENV': '"production"', global: 'globalThis' },
  assetNames: 'assets/[name]-[hash]',
  publicPath: '/',
  plugins: [plugin],
});

// Polices : celles de l'app sous leurs noms exacts, et Roboto (police systeme
// d'Android) a la place de la police systeme du navigateur, que
// react-native-web demande en premier sous le nom "-apple-system".
mkdirSync('build/fonts', { recursive: true });
cpSync(join(APP, 'assets/fonts/Luckiest_Guy/LuckiestGuy-Regular.ttf'), 'build/fonts/LuckiestGuy.ttf');
cpSync(join(appModules, '@react-native-vector-icons/ionicons/fonts/Ionicons.ttf'), 'build/fonts/Ionicons.ttf');
const roboto = join(here, 'node_modules/@fontsource-variable/roboto');
cpSync(join(roboto, 'files'), 'build/fonts/roboto', { recursive: true });
const robotoCss = readFileSync(join(roboto, 'wght.css'), 'utf8')
  .replaceAll("'Roboto Variable'", "'-apple-system'")
  .replaceAll('./files/', '/fonts/roboto/');
writeFileSync(
  'build/fonts.css',
  `@font-face{font-family:'LuckiestGuy';src:url('/fonts/LuckiestGuy.ttf');font-display:block}
@font-face{font-family:'Ionicons';src:url('/fonts/Ionicons.ttf');font-display:block}
${robotoCss}`,
);
writeFileSync(
  'build/index.html',
  '<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/fonts.css">' +
    '<style>html,body,#root{margin:0;height:100%;overflow:hidden}#root{display:flex}</style></head>' +
    '<body><div id="root"></div><script src="/app.js"></script></body></html>',
);
console.log('ok');
