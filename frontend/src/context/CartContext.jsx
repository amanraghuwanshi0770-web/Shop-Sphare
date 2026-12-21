import {createContext, useContext,useEffect, useState,} from "react";
import { addToCart, getCart } from "../api/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { token } = useAuth();
  const [cart, setCart] = useState(null);

  const refreshCart = async () => {
    if (!token) {
      setCart(null);
      return;
    }

    try {
      const data = await getCart();

      setCart(data.cart || null);
    } catch (error) {
      console.error("Failed to fetch cart:", error);

      setCart(null);
    }
  };

  useEffect(() => {
    refreshCart();
  }, [token]);

  const addItem = async (productId, quantity = 1) => {
    await addToCart(productId, quantity);

    await refreshCart();
  };

  const count = cart?.products?.reduce(
      (sum, item) => sum + item.quantity, 0) || 0;

  return (
    <CartContext.Provider
      value={{ cart, count, refreshCart, addItem }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  return useContext(CartContext);
};
