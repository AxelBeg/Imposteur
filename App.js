import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { PostHogProvider } from "posthog-react-native";
import { useEffect } from "react";
import { initialWindowMetrics, SafeAreaProvider } from "react-native-safe-area-context";
import { I18nProvider } from "./src/i18n";
import GameFlow from "./src/screens/GameFlow";
import { posthog } from "./src/services/analytics";
import { ThemeAccessProvider } from "./src/services/ThemeAccessContext";
import { fonts } from "./src/theme/theme";

// L'ecran de demarrage reste affiche jusqu'a ce que la police soit prete.
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [loaded, error] = useFonts({
    [fonts.display]: require("./assets/fonts/Luckiest_Guy/LuckiestGuy-Regular.ttf"),
  });

  // Si la police echoue, on ouvre quand meme l'app avec la police systeme.
  const ready = loaded || !!error;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <PostHogProvider
        client={posthog}
        autocapture={{
          captureTouches: false,
          captureScreens: false,
        }}
        style={{ flex: 1 }}
      >
        <I18nProvider>
          <ThemeAccessProvider>
            <GameFlow />
          </ThemeAccessProvider>
        </I18nProvider>
      </PostHogProvider>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
