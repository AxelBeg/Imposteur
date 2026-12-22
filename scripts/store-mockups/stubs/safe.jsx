// Marges systeme fixes : la barre d'etat et la barre de navigation sont
// dessinees par compose.mjs par-dessus la capture.
const insets = { top: 46, bottom: 26, left: 0, right: 0 };
export const useSafeAreaInsets = () => insets;
export const SafeAreaProvider = ({ children }) => children;
export const initialWindowMetrics = { insets, frame: { x: 0, y: 0, width: 412, height: 915 } };
