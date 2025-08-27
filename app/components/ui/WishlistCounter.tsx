'use client'

import { useLocalWishlist } from '@/hooks/useLocalWishlist'
import { useAuth } from '@/context/AuthContext'
import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function WishlistCounter() {
  const { profile } = useAuth()
  const { wishlist } = useLocalWishlist()
  const [serverWishlistCount, setServerWishlistCount] = useState(0)

  // Lấy số lượng wishlist từ server
  const getServerWishlistCount = async () => {
    if (!profile) return

    try {
      const token = localStorage.getItem('access_token')
      if (!token) return

      const response = await fetch('/api/wishlist', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      const result = await response.json()

      if (result.success) {
        setServerWishlistCount(result.data?.length || 0)
      }
    } catch (error) {
      console.error('Error fetching server wishlist count:', error)
    }
  }

  useEffect(() => {
    if (profile) {
      getServerWishlistCount()
    }
  }, [profile])

  // Tính tổng số sản phẩm trong wishlist
      const totalCount = profile ? serverWishlistCount + wishlist.length : wishlist.length

  if (totalCount === 0) return null

  return (
    <Link href="/wishlist" className="position-relative text-decoration-none">
      <i className="fas fa-heart text-danger"></i>
      <span 
        className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
        style={{ fontSize: '0.6rem', transform: 'translate(-50%, -50%)' }}
      >
        {totalCount}
      </span>
    </Link>
  )
}
