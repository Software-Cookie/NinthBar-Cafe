import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type Shop = {
  cart: Record<string, number>;
  cartOpen: boolean;
  detailId: string | null;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  setCartOpen: (open: boolean) => void;
  openDetail: (id: string | null) => void;
};

export const useShop = create<Shop>()(
  persist(
    (set) => ({
      cart: {},
      cartOpen: false,
      detailId: null,
      add: (id) => set((s) => ({ cart: { ...s.cart, [id]: (s.cart[id] ?? 0) + 1 } })),
      setQty: (id, qty) =>
        set((s) => {
          const cart = { ...s.cart };
          if (qty <= 0) delete cart[id];
          else cart[id] = Math.min(qty, 20);
          return { cart };
        }),
      clear: () => set({ cart: {} }),
      setCartOpen: (cartOpen) => set({ cartOpen }),
      openDetail: (detailId) => set({ detailId }),
    }),
    {
      name: "ninth-bar-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ cart: s.cart }),
      skipHydration: true,
    },
  ),
);

// Scroll and pointer values read inside render loops, kept outside React so they never trigger re-renders.
export const motionState = { story: 0, page: 0, mx: 0, my: 0 };
