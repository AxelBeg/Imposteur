import { useEffect, useRef } from "react";
import { BackHandler, Platform } from "react-native";

// Touche (ou geste) retour d'Android. Le handler renvoie false pour laisser la
// main au handler precedent, ou au systeme qui quitte l'app. Les fenetres
// modales gerent leur propre retour (onRequestClose).
export function useHardwareBack(handler) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (Platform.OS !== "android") return undefined;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => handlerRef.current() !== false
    );
    return () => subscription.remove();
  }, []);
}
