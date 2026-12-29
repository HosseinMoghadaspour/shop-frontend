import { create } from "zustand";
import { useAuthStore } from "@/stores/auth.store";

import {
  addToCart as addToCartApi,
  clearCart as clearCartApi,
  getCart,
  removeFromCart as removeFromCartApi,
  updateCartItem as updateCartItemApi,
  type Cart,
} from "@/services/cart.api";

function getAuthOwnerKey(): string | null {
  const auth = useAuthStore.getState();
  if (!auth.isAuthenticated || !auth.user?.RowID) return null;
  return `${auth.authKind ?? "user"}:${auth.user.RowID}`;
}

interface CartState {
  cart: Cart | null;
  ownerKey: string | null;
  isLoading: boolean;
  isUpdating: boolean;
  error: string | null;

  fetchCart: () => Promise<void>;

  addItem: (
    goodId: number,
    quantity: number,
  ) => Promise<void>;

  updateItem: (
    goodId: number,
    quantity: number,
  ) => Promise<void>;

  removeItem: (
    goodId: number,
  ) => Promise<void>;

  clear: () => Promise<void>;

  reset: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  cart: null,
  ownerKey: null,
  isLoading: false,
  isUpdating: false,
  error: null,

  fetchCart: async () => {
    const ownerKey = getAuthOwnerKey();

    if (!ownerKey) {
      set({
        cart: null,
        ownerKey: null,
        isLoading: false,
        error: null,
      });
      return;
    }

    set((state) => ({
      ...(state.ownerKey !== null && state.ownerKey !== ownerKey
        ? { cart: null }
        : {}),
      ownerKey,
      isLoading: true,
      error: null,
    }));

    try {
      const cart = await getCart();

      if (getAuthOwnerKey() !== ownerKey) return;

      set({
        cart,
        ownerKey,
        isLoading: false,
      });
    } catch (error) {
      if (getAuthOwnerKey() !== ownerKey) return;

      set({
        isLoading: false,
        error:
          error instanceof Error
            ? error.message
            : "خطا در دریافت سبد خرید.",
      });
    }
  },

  addItem: async (goodId, quantity) => {
    const ownerKey = getAuthOwnerKey();
    if (!ownerKey) {
      throw new Error("برای افزودن کالا به سبد خرید، ابتدا وارد حساب کاربری شوید.");
    }

    set({
      isUpdating: true,
      error: null,
    });

    try {
      const cart = await addToCartApi(
        goodId,
        quantity,
      );

      set((state) => ({
        ...(state.ownerKey !== null && state.ownerKey !== ownerKey
          ? { cart: null }
          : {}),
        cart,
        ownerKey,
        isUpdating: false,
      }));
    } catch (error) {
      set({
        isUpdating: false,
        error:
          error instanceof Error
            ? error.message
            : "خطا در افزودن محصول به سبد خرید.",
      });

      throw error;
    }
  },

  updateItem: async (goodId, quantity) => {
    const ownerKey = getAuthOwnerKey();

    set({
      isUpdating: true,
      error: null,
    });

    try {
      const cart = await updateCartItemApi(
        goodId,
        quantity,
      );

      set({
        cart,
        ...(ownerKey ? { ownerKey } : {}),
        isUpdating: false,
      });
    } catch (error) {
      set({
        isUpdating: false,
        error:
          error instanceof Error
            ? error.message
            : "خطا در بروزرسانی سبد خرید.",
      });

      throw error;
    }
  },

  removeItem: async (goodId) => {
    const ownerKey = getAuthOwnerKey();

    set({
      isUpdating: true,
      error: null,
    });

    try {
      const cart = await removeFromCartApi(goodId);

      set({
        cart,
        ...(ownerKey ? { ownerKey } : {}),
        isUpdating: false,
      });
    } catch (error) {
      set({
        isUpdating: false,
        error:
          error instanceof Error
            ? error.message
            : "خطا در حذف محصول از سبد خرید.",
      });

      throw error;
    }
  },

  clear: async () => {
    const ownerKey = getAuthOwnerKey();

    set({
      isUpdating: true,
      error: null,
    });

    try {
      const cart = await clearCartApi();

      set({
        cart,
        ...(ownerKey ? { ownerKey } : {}),
        isUpdating: false,
      });
    } catch (error) {
      set({
        isUpdating: false,
        error:
          error instanceof Error
            ? error.message
            : "خطا در خالی کردن سبد خرید.",
      });

      throw error;
    }
  },

  reset: () => {
    set({
      cart: null,
      ownerKey: null,
      isLoading: false,
      isUpdating: false,
      error: null,
    });
  },
}));
