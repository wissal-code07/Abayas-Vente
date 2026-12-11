// Panier conservé dans le navigateur, que l'on soit connecté ou non.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const KEY = "cart";

const sameLine = (a, b) =>
  a.id === b.id && (a.selectedSize || "") === (b.selectedSize || "") && (a.selectedColor || "") === (b.selectedColor || "");

function readCart() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data.filter((i) => i && i.id && i.quantity > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(readCart);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(cart)); }, [cart]);

  const addToCart = useCallback((product, { open = true } = {}) => {
    const qty = product.quantity || 1;
    // Seules les données utiles sont gardées (pas tout l'objet produit)
    const line = {
      id: product.id, slug: product.slug, name: product.name, name_ar: product.name_ar,
      price: Number(product.price), image: product.primary_image || product.images?.[0]?.image || product.image || null,
      selectedSize: product.selectedSize || "", selectedColor: product.selectedColor || "",
      maxStock: product.maxStock ?? product.stock ?? 99, quantity: qty,
    };
    setCart((prev) => {
      const existing = prev.find((i) => sameLine(i, line));
      if (existing) {
        return prev.map((i) => (sameLine(i, line)
          ? { ...i, quantity: Math.min(i.quantity + qty, line.maxStock || 99), maxStock: line.maxStock } : i));
      }
      return [...prev, { ...line, quantity: Math.min(qty, line.maxStock || 99) }];
    });
    if (open) setIsOpen(true);
  }, []);

  const removeFromCart = useCallback((index) => setCart((prev) => prev.filter((_, i) => i !== index)), []);

  const updateQuantity = useCallback((index, quantity) => {
    if (quantity < 1) return;
    setCart((prev) => prev.map((item, i) => (i === index
      ? { ...item, quantity: Math.min(quantity, item.maxStock || 99) } : item)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const value = useMemo(() => ({
    cart, addToCart, removeFromCart, updateQuantity, clearCart,
    count: cart.reduce((s, i) => s + i.quantity, 0),
    subtotal: cart.reduce((s, i) => s + i.price * i.quantity, 0),
    isOpen, openCart: () => setIsOpen(true), closeCart: () => setIsOpen(false),
  }), [cart, addToCart, removeFromCart, updateQuantity, clearCart, isOpen]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
