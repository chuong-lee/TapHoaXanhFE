import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'

// Key cho localStorage
const WISHLIST_STORAGE_KEY = 'local_wishlist'

export const useLocalWishlist = () => {
  const { profile } = useAuth()
  const [wishlist, setWishlist] = useState<number[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Lấy token từ localStorage
  const getAuthToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('access_token')
    }
    return null
  }

  // Lấy wishlist từ localStorage
  const getLocalWishlist = (): number[] => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(WISHLIST_STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    }
    return []
  }

  // Lưu wishlist vào localStorage
  const saveLocalWishlist = (items: number[]) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items))
    }
  }

  // Đồng bộ wishlist từ server khi đăng nhập
  const syncWishlistFromServer = async () => {
    if (!profile) return

    try {
      setIsLoading(true)
      const token = getAuthToken()
      if (!token) return

      const response = await fetch('/api/wishlist', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      const result = await response.json()

      if (result.success && result.data) {
        // Lấy danh sách product IDs từ server
        const serverWishlist = result.data.map((item: any) => item.productId || item.id)
        
        // Lấy wishlist từ localStorage
        const localWishlist = getLocalWishlist()
        
        // Gộp cả hai danh sách (loại bỏ trùng lặp)
        const mergedWishlist = [...new Set([...localWishlist, ...serverWishlist])]
        
        // Cập nhật state và localStorage
        setWishlist(mergedWishlist)
        saveLocalWishlist(mergedWishlist)
        
        // Đồng bộ lên server những sản phẩm từ localStorage chưa có trên server
        const newItems = localWishlist.filter(id => !serverWishlist.includes(id))
        for (const productId of newItems) {
          await addToServerWishlist(productId)
        }
      }
    } catch (error) {
      console.error('Error syncing wishlist from server:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Thêm vào wishlist server
  const addToServerWishlist = async (productId: number) => {
    if (!profile) return

    try {
      const token = getAuthToken()
      if (!token) return

      await fetch('/api/wishlist', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ productId }),
      })
    } catch (error) {
      console.error('Error adding to server wishlist:', error)
    }
  }

  // Xóa khỏi wishlist server
  const removeFromServerWishlist = async (productId: number) => {
    if (!profile) return

    try {
      const token = getAuthToken()
      if (!token) return

      await fetch(`/api/wishlist?productId=${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
    } catch (error) {
      console.error('Error removing from server wishlist:', error)
    }
  }

  // Thêm vào wishlist
  const addToWishlist = async (productId: number) => {
    if (!wishlist.includes(productId)) {
      const newWishlist = [...wishlist, productId]
      setWishlist(newWishlist)
      saveLocalWishlist(newWishlist)
      
      // Nếu đã đăng nhập, đồng bộ lên server
      if (profile) {
        await addToServerWishlist(productId)
      }
    }
  }

  // Xóa khỏi wishlist
  const removeFromWishlist = async (productId: number) => {
    if (wishlist.includes(productId)) {
      const newWishlist = wishlist.filter(id => id !== productId)
      setWishlist(newWishlist)
      saveLocalWishlist(newWishlist)
      
      // Nếu đã đăng nhập, đồng bộ lên server
      if (profile) {
        await removeFromServerWishlist(productId)
      }
    }
  }

  // Toggle wishlist
  const toggleWishlist = async (productId: number) => {
    if (wishlist.includes(productId)) {
      await removeFromWishlist(productId)
    } else {
      await addToWishlist(productId)
    }
  }

  // Kiểm tra sản phẩm có trong wishlist không
  const isInWishlist = (productId: number): boolean => {
    return wishlist.includes(productId)
  }

  // Khởi tạo wishlist từ localStorage khi component mount
  useEffect(() => {
    const localWishlist = getLocalWishlist()
    setWishlist(localWishlist)
  }, [])

  // Đồng bộ với server khi đăng nhập
  useEffect(() => {
    if (profile) {
      syncWishlistFromServer()
    }
  }, [profile])

  return {
    wishlist,
    isLoading,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    syncWishlistFromServer
  }
}
