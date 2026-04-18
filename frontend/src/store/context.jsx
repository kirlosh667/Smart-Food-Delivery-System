import { createContext, useContext, useState, useCallback } from 'react';

// ─── Cart Context ─────────────────────────────────────────────
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]); // [{ item, quantity, restaurantId, restaurantName }]

  const addItem = useCallback((item, restaurant) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.item_id === item.item_id);
      if (existing) {
        return prev.map((c) =>
          c.item.item_id === item.item_id
            ? { ...c, quantity: c.quantity + 1 }
            : c
        );
      }
      return [...prev, { item, quantity: 1, restaurantId: restaurant.restaurant_id, restaurantName: restaurant.name }];
    });
  }, []);

  const removeItem = useCallback((item_id) => {
    setCart((prev) => prev.filter((c) => c.item.item_id !== item_id));
  }, []);

  const updateQty = useCallback((item_id, qty) => {
    if (qty < 1) {
      setCart((prev) => prev.filter((c) => c.item.item_id !== item_id));
    } else {
      setCart((prev) =>
        prev.map((c) => (c.item.item_id === item_id ? { ...c, quantity: qty } : c))
      );
    }
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const total = cart.reduce((sum, c) => sum + parseFloat(c.item.price) * c.quantity, 0);
  const count = cart.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addItem, removeItem, updateQty, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};

// ─── User Context (simple session) ───────────────────────────
const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('fd_user') || 'null'); }
    catch { return null; }
  });

  const login = useCallback((userData) => {
    setUser(userData);
    localStorage.setItem('fd_user', JSON.stringify(userData));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('fd_user');
  }, []);

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used inside UserProvider');
  return ctx;
};
