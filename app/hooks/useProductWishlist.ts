import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useLocalWishlist } from './useLocalWishlist'

export const useProductWishlist = (productId: number) => {
  const { profile } = useAuth()
  const { isInWishlist, addToWishlist, removeFromWishlist } = useLocalWishlist()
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

  // Kiểm tra trạng thái yêu thích từ server
  const checkServerFavoriteStatus = async () => {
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

  // Toggle yêu thích
  const toggleFavorite = async (product: {
    id: number
    name: string
    price: number
    discount: number
    images: string
    slug: string
  }) => {
    if (isFavorite) {
      await removeFromWishlist(productId)
      setIsFavorite(false)
    } else {
      await addToWishlist(product.id)
      setIsFavorite(true)
    }
  }

  // Kiểm tra trạng thái khi component mount hoặc productId thay đổi
  useEffect(() => {
    if (profile && productId) {
      // Nếu đã đăng nhập, kiểm tra từ server
      checkServerFavoriteStatus()
    } else if (productId) {
      // Nếu chưa đăng nhập, kiểm tra từ local
      setIsFavorite(isInWishlist(productId))
    } else {
      setIsFavorite(false)
    }
  }, [profile, productId])

  // Cập nhật trạng thái khi local wishlist thay đổi (cho trường hợp chưa đăng nhập)
  useEffect(() => {
    if (!profile && productId) {
      setIsFavorite(isInWishlist(productId))
    }
  }, [profile, productId, isInWishlist])

  return {
    isFavorite,
    isLoading,
    error,
    toggleFavorite,
    checkServerFavoriteStatus
  }
}
