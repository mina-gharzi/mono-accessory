"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const CartSheet = dynamic(
  () => import("./cart-sheet-content").then((mod) => mod.CartSheet),
  { ssr: false, loading: () => null }
);

type CartSheetContextValue = {
  openCart: () => void;
};

const CartSheetContext = createContext<CartSheetContextValue | null>(null);

export function useCartSheet(): CartSheetContextValue {
  const context = useContext(CartSheetContext);

  if (!context) {
    throw new Error("useCartSheet must be used within CartSheetProvider.");
  }

  return context;
}

export function CartSheetProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const openCart = useCallback(() => {
    setRefreshKey((value) => value + 1);
    setHasOpened(true);
    setOpen(true);
  }, []);
  const value = useMemo(() => ({ openCart }), [openCart]);

  return (
    <CartSheetContext.Provider value={value}>
      {children}
      {hasOpened ? (
        <CartSheet
          open={open}
          onOpenChange={setOpen}
          refreshKey={refreshKey}
        />
      ) : null}
    </CartSheetContext.Provider>
  );
}
