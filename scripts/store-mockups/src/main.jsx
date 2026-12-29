import { createRoot } from 'react-dom/client';
import { View } from 'react-native';
import { I18nProvider } from '@app/src/i18n';
import { ThemeAccessProvider } from '@app/src/services/ThemeAccessContext';
import { defaultRoleCounts } from '@app/src/services/roles';
import MenuScreen from '@app/src/screens/MenuScreen';
import RolesScreen from '@app/src/screens/RolesScreen';
import ThemesScreen from '@app/src/screens/ThemesScreen';
import SettingsScreen from '@app/src/screens/SettingsScreen';
import RevealScreen from '@app/src/screens/RevealScreen';
import ReadyScreen from '@app/src/screens/ReadyScreen';
import { ELIMINATIONS, game, names, REVEAL_INDEX, REVEALED, SCREEN, SHOW_ROLES } from './demo.js';

const noop = () => {};
window.__ELIMINATIONS = ELIMINATIONS;

function Current() {
  switch (SCREEN) {
    case 'menu':
      return <MenuScreen players={names} maxPlayers={20} onAddPlayer={noop} onRemovePlayer={noop} onNext={noop} />;
    case 'roles':
      return (
        <RolesScreen
          playerCount={names.length}
          roleCounts={defaultRoleCounts(names.length)}
          onIncrementRole={noop}
          onDecrementRole={noop}
          onNext={noop}
          onBack={noop}
        />
      );
    case 'themes':
      return <ThemesScreen themeIds={["general"]} onChangeThemes={noop} onNext={noop} onBack={noop} />;
    case 'settings':
      return (
        <SettingsScreen
          themeIds={["general"]}
          playerCount={names.length}
          roleCounts={defaultRoleCounts(names.length)}
          similarity={3}
          onChangeSimilarity={noop}
          showRoles={SHOW_ROLES}
          onChangeShowRoles={noop}
          onStart={noop}
          onBack={noop}
        />
      );
    case 'reveal':
      return (
        <RevealScreen
          game={game}
          playerIndex={REVEAL_INDEX}
          showRoles={SHOW_ROLES}
          revealed={REVEALED}
          onReveal={noop}
          onNext={noop}
          onLeave={noop}
        />
      );
    default:
      return <ReadyScreen game={game} showRoles={SHOW_ROLES} onReplay={noop} onEditSettings={noop} onLeave={noop} />;
  }
}

createRoot(document.getElementById('root')).render(
  <View style={{ height: '100vh', width: '100vw' }}>
    <I18nProvider>
      <ThemeAccessProvider>
        <Current />
      </ThemeAccessProvider>
    </I18nProvider>
  </View>,
);
