import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'

export const useWishlist = (productId: number) => {
  const { profile } = useAuth()
  const [isFavorite, setIsFavorite] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Lấy token từ localStorage
  const getAuthToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('access_token')
    }
    return null
  }

  // Kiểm tra trạng thái yêu thích
  const checkFavoriteStatus = async () => {
    if (!profile || !productId) return

    try {
      setIsLoading(true)
      setError(null)

      const token = getAuthToken()
      if (!token) {
        setError('Chưa đăng nhập')
        return
      }

      const response = await fetch(`/api/wishlist?productId=${productId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      const result = await response.json()

      if (result.success) {
        setIsFavorite(result.isFavorite)
      } else {
        setError(result.message || 'Lỗi khi kiểm tra trạng thái yêu thích')
      }
    } catch (error) {
      console.error('Error checking favorite status:', error)
      setError('Lỗi khi kiểm tra trạng thái yêu thích')
    } finally {
      setIsLoading(false)
    }
  }

  // Thêm vào yêu thích
  const addToFavorites = async () => {
    if (!profile || !productId) return

    try {
      setIsLoading(true)
      setError(null)

      const token = getAuthToken()
      if (!token) {
        setError('Chưa đăng nhập')
        return
      }

      const response = await fetch('/api/wishlist', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId }),
      })

      const result = await response.json()

      if (result.success) {
        setIsFavorite(true)
        console.log('✅ Đã thêm vào yêu thích')
      } else {
        setError(result.message || 'Lỗi khi thêm vào yêu thích')
      }
    } catch (error) {
      console.error('Error adding to favorites:', error)
      setError('Lỗi khi thêm vào yêu thích')
    } finally {
      setIsLoading(false)
    }
  }

  // Xóa khỏi yêu thích
  const removeFromFavorites = async () => {
    if (!profile || !productId) return

    try {
      setIsLoading(true)
      setError(null)

      const token = getAuthToken()
      if (!token) {
        setError('Chưa đăng nhập')
        return
      }

      const response = await fetch(`/api/wishlist?productId=${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      const result = await response.json()

      if (result.success) {
        setIsFavorite(false)
        console.log('💔 Đã xóa khỏi yêu thích')
      } else {
        setError(result.message || 'Lỗi khi xóa khỏi yêu thích')
      }
    } catch (error) {
      console.error('Error removing from favorites:', error)
      setError('Lỗi khi xóa khỏi yêu thích')
    } finally {
      setIsLoading(false)
    }
  }

  // Toggle yêu thích
  const toggleFavorite = async () => {
    if (isFavorite) {
      await removeFromFavorites()
    } else {
      await addToFavorites()
    }
  }

  // Kiểm tra trạng thái khi component mount hoặc productId thay đổi
  useEffect(() => {
    if (profile && productId) {
      checkFavoriteStatus()
    } else {
      setIsFavorite(false)
    }
  }, [profile, productId])

  return {
    isFavorite,
    isLoading,
    error,
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
    checkFavoriteStatus
  }
}
