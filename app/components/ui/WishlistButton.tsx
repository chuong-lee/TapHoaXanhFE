'use client'

import { useProductWishlist } from '@/hooks/useProductWishlist'

interface WishlistButtonProps {
  product: {
    id: number
    name: string
    price: number
    discount: number
    images: string
    slug: string
  }
  className?: string
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
}

export default function WishlistButton({ 
  product, 
  className = '', 
  size = 'md',
  showText = false 
}: WishlistButtonProps) {
  const { isFavorite, isLoading, toggleFavorite } = useProductWishlist(product.id)

  const sizeClasses = {
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg'
  }

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!isLoading) {
      await toggleFavorite(product)
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={isLoading}
      className={`btn ${sizeClasses[size]} ${className} ${
        isFavorite 
          ? 'btn-danger' 
          : 'btn-outline-danger'
      }`}
      title={isFavorite ? 'Xóa khỏi yêu thích' : 'Thêm vào yêu thích'}
    >
      {isLoading ? (
        <span className="spinner-border spinner-border-sm" role="status">
          <span className="visually-hidden">Đang xử lý...</span>
        </span>
      ) : (
        <>
          <i className={`fas fa-heart ${isFavorite ? 'text-white' : ''}`}></i>
          {showText && (
            <span className="ms-1">
              {isFavorite ? 'Đã yêu thích' : 'Yêu thích'}
            </span>
          )}
        </>
      )}
    </button>
  )
}
