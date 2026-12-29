import { useCallback, useEffect, useRef } from "react";
import {
  ErrorCode,
  finishTransaction,
  getAvailablePurchases as queryAvailablePurchases,
  useIAP,
} from "expo-iap";
import {
  trackPurchaseCancelled,
  trackPurchaseCompleted,
  trackPurchaseFailed,
} from "../services/analytics";
import { PRODUCT_SKUS, grantIdsForProduct } from "../services/themeProducts";

function isPaid(purchase) {
  return purchase?.purchaseState === "purchased";
}

async function acknowledgePurchase(purchase) {
  if (purchase.isAcknowledgedAndroid) return;
  try {
    await finishTransaction({ purchase, isConsumable: false });
  } catch {
    // Nouvel essai au prochain démarrage : Play rembourse après 3 jours sans confirmation.
  }
}

export function useStorePurchases({ onGrantThemeIds, onPurchaseError, onPurchasePending }) {
  const grantRef = useRef(onGrantThemeIds);
  const errorRef = useRef(onPurchaseError);
  const pendingNoticeRef = useRef(onPurchasePending);
  const pendingSkuRef = useRef(null);
  grantRef.current = onGrantThemeIds;
  errorRef.current = onPurchaseError;
  pendingNoticeRef.current = onPurchasePending;

  const {
    connected,
    products,
    availablePurchases,
    fetchProducts,
    requestPurchase,
    getAvailablePurchases,
    restorePurchases,
  } = useIAP({
    onPurchaseSuccess: async (purchase) => {
      if (!isPaid(purchase)) {
        if (purchase.purchaseState === "pending") pendingNoticeRef.current?.();
        return;
      }
      const granted = grantIdsForProduct(purchase.productId);
      if (granted.length) grantRef.current?.(granted);
      if (pendingSkuRef.current) {
        trackPurchaseCompleted(purchase.productId);
        pendingSkuRef.current = null;
      }
      await acknowledgePurchase(purchase);
    },
    onPurchaseError: (error) => {
      const sku = error.productId ?? pendingSkuRef.current;
      pendingSkuRef.current = null;
      if (error.code === ErrorCode.UserCancelled) {
        trackPurchaseCancelled(sku);
        return;
      }
      if (error.code === ErrorCode.AlreadyOwned) {
        // L'achat possédé peut être encore en attente : on relit son état avant de débloquer.
        getAvailablePurchases().catch(() => {});
        return;
      }
      trackPurchaseFailed(sku, error);
      errorRef.current?.(error);
    },
  });

  useEffect(() => {
    if (!connected) return;
    fetchProducts({ skus: PRODUCT_SKUS, type: "in-app" }).catch(() => {});
    getAvailablePurchases().catch(() => {});
  }, [connected, fetchProducts, getAvailablePurchases]);

  useEffect(() => {
    const paidPurchases = (availablePurchases ?? []).filter(isPaid);
    const themeIds = paidPurchases.flatMap((purchase) => grantIdsForProduct(purchase.productId));
    if (themeIds.length) grantRef.current?.(themeIds);
    paidPurchases.forEach(acknowledgePurchase);
  }, [availablePurchases]);

  const purchaseSku = useCallback(
    async (sku) => {
      pendingSkuRef.current = sku;
      try {
        await requestPurchase({
          request: {
            apple: { sku },
            google: { skus: [sku] },
          },
          type: "in-app",
        });
      } catch (error) {
        pendingSkuRef.current = null;
        throw error;
      }
    },
    [requestPurchase]
  );

  // Renvoie true si le compte possede au moins un achat paye. Les fonctions de
  // useIAP ne renvoient rien : la liste est donc relue directement.
  const restore = useCallback(async () => {
    await restorePurchases();
    const purchases = await queryAvailablePurchases();
    const themeIds = purchases
      .filter(isPaid)
      .flatMap((purchase) => grantIdsForProduct(purchase.productId));
    if (themeIds.length) grantRef.current?.(themeIds);
    return themeIds.length > 0;
  }, [restorePurchases]);

  return { connected, products, purchaseSku, restore };
}
