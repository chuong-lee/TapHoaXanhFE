"use client";
import { useEffect, useState, useRef } from "react";
import api from "../lib/axios";

export type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  slug: string;
  images: string;
  discount: number;
  description: string;
  variant_id?: number;
  variant_name?: string;
  stock?: number;
};

export function useCart() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selected, setSelected] = useState<
    { slug: string; variant_id: number | undefined }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const prevCartLength = useRef(cart.length);

  // Load cart từ API khi component mount
  useEffect(() => {
    loadCartFromAPI();
  }, []);

  useEffect(() => {
    if (Array.isArray(cart) && cart.length !== prevCartLength.current) {
      setSelected(
        cart.map((item) => ({ slug: item.slug, variant_id: item.variant_id }))
      );
      prevCartLength.current = cart.length;
    }
  }, [cart]);

  const loadCartFromAPI = async () => {
    try {
      setLoading(true);
      const response = await api.get("/cart/owned");
      console.log("Cart API response:", response.data);

      const responseData = response.data as any;
      console.log("Cart items:", responseData.cartItems);

      // Lấy cartItems từ response.data
      const cartData = responseData.cartItems || [];
      console.log("Final cart data:", cartData);
      setCart(cartData as CartItem[]);
    } catch (error) {
      console.error("Lỗi khi tải giỏ hàng:", error);
      setCart([]);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (
    product: Omit<CartItem, "quantity">,
    quantity: number = 1
  ) => {
    try {
      setLoading(true);
      const response = await api.post("/cart/add", {
        productId: product.id,
        quantity: quantity,
      });

      // Reload cart sau khi thêm
      await loadCartFromAPI();
    } catch (error) {
      console.error("Lỗi khi thêm vào giỏ hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (slug: string, variant_id?: number) => {
    try {
      setLoading(true);
      if (!Array.isArray(cart)) return;

      const itemToRemove = cart.find(
        (item) => item.slug === slug && item.variant_id === variant_id
      );

      if (itemToRemove) {
        await api.delete(`/cart/${itemToRemove.id}`);
        await loadCartFromAPI();
      }
    } catch (error) {
      console.error("Lỗi khi xóa khỏi giỏ hàng:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (
    slug: string,
    variant_id: number | undefined,
    quantity: number
  ) => {
    if (quantity < 1) return;

    try {
      setLoading(true);
      if (!Array.isArray(cart)) return;

      const itemToUpdate = cart.find(
        (item) => item.slug === slug && item.variant_id === variant_id
      );

      if (itemToUpdate) {
        await api.put(`/cart/${itemToUpdate.id}`, { quantity });
        await loadCartFromAPI();
      }
    } catch (error) {
      console.error("Lỗi khi cập nhật số lượng:", error);
    } finally {
      setLoading(false);
    }
  };

  const syncWithDatabase = async () => {
    try {
      await api.post("/cart/sync", cart);
      localStorage.removeItem("cart_local");
    } catch (error) {
      console.error("Sync giỏ hàng thất bại:", error);
    }
  };

  return {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    syncWithDatabase,
    loading,
  };
}
