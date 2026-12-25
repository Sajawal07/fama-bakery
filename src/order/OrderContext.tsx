import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { products } from "@/config/bakery.config";
import { type OrderLine, orderTotal } from "@/lib/whatsapp";

const STORAGE_KEY = "famas-order";
export const MAX_QUANTITY = 20;

interface OrderValue {
  lines: OrderLine[];
  count: number;
  total: number;
  quantityOf: (id: string) => number;
  setQuantity: (id: string, quantity: number) => void;
  add: (id: string, quantity?: number) => void;
  clear: () => void;
}

const OrderContext = createContext<OrderValue | null>(null);

const clampQuantity = (value: number) => Math.max(0, Math.min(MAX_QUANTITY, Math.round(value) || 0));

function restore(): Record<string, number> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    if (!saved || typeof saved !== "object") return {};
    // keep only products that still exist on the menu
    return Object.fromEntries(
      products
        .map((p) => [p.id, clampQuantity(Number((saved as Record<string, unknown>)[p.id] ?? 0))] as const)
        .filter(([, quantity]) => quantity > 0),
    );
  } catch {
    return {};
  }
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const [quantities, setQuantities] = useState(restore);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities));
    } catch {
      /* private browsing: the order simply isn't remembered */
    }
  }, [quantities]);

  const setQuantity = useCallback((id: string, quantity: number) => {
    setQuantities((current) => ({ ...current, [id]: clampQuantity(quantity) }));
  }, []);
  const add = useCallback((id: string, quantity = 1) => {
    setQuantities((current) => ({ ...current, [id]: clampQuantity((current[id] ?? 0) + quantity) }));
  }, []);
  const clear = useCallback(() => setQuantities({}), []);

  const value = useMemo<OrderValue>(() => {
    const lines = products
      .map((product) => ({ product, quantity: quantities[product.id] ?? 0 }))
      .filter((line) => line.quantity > 0);
    return {
      lines,
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      total: orderTotal(lines),
      quantityOf: (id) => quantities[id] ?? 0,
      setQuantity,
      add,
      clear,
    };
  }, [quantities, setQuantity, add, clear]);

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const value = useContext(OrderContext);
  if (!value) throw new Error("useOrder must be used inside <OrderProvider>");
  return value;
}
