'use client'

import { useAuth } from '../context/AuthContext'
import { useCart } from './useCart'
import { useState } from 'react'

export function useAddToCartWithAuth() {
  const { profile } = useAuth()
  const { addToCart } = useCart()
  const [showLoginModal, setShowLoginModal] = useState(false)

  const handleAddToCart = (product: any, quantity: number = 1) => {
    // Kiểm tra xem người dùng đã đăng nhập chưa
    if (!profile) {
      // Nếu chưa đăng nhập, hiển thị modal đăng nhập hoặc redirect
      setShowLoginModal(true)
      return false // Trả về false để component biết rằng chưa thêm được vào giỏ hàng
    }

    // Nếu đã đăng nhập, thêm vào giỏ hàng
    addToCart(product, quantity)
    return true // Trả về true để component biết rằng đã thêm thành công
  }

  const redirectToLogin = () => {
    // Redirect đến trang đăng nhập với thông tin trang hiện tại
    const currentPath = window.location.pathname + window.location.search
    window.location.href = `/login?redirect=${encodeURIComponent(currentPath)}`
  }

  return {
    handleAddToCart,
    showLoginModal,
    setShowLoginModal,
    redirectToLogin,
    isAuthenticated: !!profile
  }
}
