import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export const useCart = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [cartTotal, setCartTotal] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const updateCartSummary = useCallback((currentCart: CartItem[]) => {
    let count = 0;
    let total = 0;
    currentCart.forEach((item) => {
      count += item.quantity;
      total += item.price * item.quantity;
    });
    setCartCount(count);
    setCartTotal(total);
  }, []);

  useEffect(() => {
    updateCartSummary(cart);
  }, [cart, updateCartSummary]);

  const addToCart = (id: string, name: string, price: number) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      } else {
        return [...prevCart, { id, name, price, quantity: 1 }];
      }
    });
    toast.success("Produto adicionado ao carrinho!");
  };

  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) {
      removeFromCart(id);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item,
      ),
    );
  };

  const removeFromCart = (id: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
    toast.info("Carrinho esvaziado.");
  };

  const toggleCart = () => {
    setIsCartOpen((prev) => !prev);
  };

  const checkout = () => {
    if (cart.length === 0) {
      toast.error("Seu carrinho está vazio!");
      return;
    }
    toast.loading("Redirecionando para o pagamento...");
    setTimeout(() => {
      alert(
        "Em um site real, você seria redirecionado para a página de pagamento. Obrigado pela sua compra!",
      );
      clearCart();
      toggleCart();
      toast.dismiss(); // Dismiss the loading toast
    }, 2000);
  };

  return {
    cart,
    cartCount,
    cartTotal,
    isCartOpen,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    toggleCart,
    checkout,
  };
};