'use client'

import { useEffect, useState } from 'react'
import { useLocalWishlist } from '@/hooks/useLocalWishlist'

export default function WishlistNotification() {
  const { wishlist } = useLocalWishlist()
  const [showNotification, setShowNotification] = useState(false)
  const [lastCount, setLastCount] = useState(0)

  useEffect(() => {
    // Hiển thị thông báo khi có sản phẩm mới được thêm vào local wishlist
    if (wishlist && wishlist.length > lastCount && lastCount > 0) {
      setShowNotification(true)
      setTimeout(() => setShowNotification(false), 3000)
    }
    if (wishlist) {
      setLastCount(wishlist.length)
    }
  }, [wishlist, lastCount])

  if (!showNotification) return null

  return (
    <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 1050 }}>
      <div className="toast show" role="alert">
        <div className="toast-header bg-success text-white">
          <i className="fas fa-heart me-2"></i>
          <strong className="me-auto">Sản phẩm yêu thích</strong>
          <button 
            type="button" 
            className="btn-close btn-close-white" 
            onClick={() => setShowNotification(false)}
          ></button>
        </div>
        <div className="toast-body">
          <p className="mb-1">✅ Đã thêm sản phẩm vào danh sách yêu thích!</p>
          <small className="text-muted">
            {wishlist ? wishlist.length : 0} sản phẩm trong wishlist
          </small>
        </div>
      </div>
    </div>
  )
}
