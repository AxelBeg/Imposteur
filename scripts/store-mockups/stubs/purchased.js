// Joueur qui a achete le pack "tous les themes" (voir src/services/themeProducts.js) :
// plus de cadenas ni d'offre sur l'ecran des themes.
export async function loadPurchasedThemeIds() {
  return ['all', 'animaux', 'films', 'nourriture', 'metiers', 'sport'];
}

export async function savePurchasedThemeIds() {}
