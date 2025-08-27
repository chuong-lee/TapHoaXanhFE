'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useLocalWishlist } from '@/hooks/useLocalWishlist'

interface FlashSaleProductProps {
  product: {
    id: number
    name: string
    price: number
    discount: number
    images: string
    slug: string
    badge?: string
  }
  index: number
}

// Tối ưu hóa function formatPriceVND
const formatPriceVND = (price: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
}

// Tối ưu hóa component RatingStars
const RatingStars = ({ rating = 4.5 }: { rating?: number }) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className="product-rating">
      <div className="stars">
        {[...Array(fullStars)].map((_, i) => (
          <i key={i} className="fas fa-star active" style={{ color: '#FFD700' }}></i>
        ))}
        {hasHalfStar && (
          <i className="fas fa-star-half-alt active" style={{ color: '#FFD700' }}></i>
        )}
        {[...Array(emptyStars)].map((_, i) => (
          <i key={i} className="fas fa-star" style={{ color: '#D3D3D3' }}></i>
        ))}
      </div>
    </div>
  );
};

export default function FlashSaleProduct({ product, index }: FlashSaleProductProps) {
  const router = useRouter()
  const { toggleWishlist, isInWishlist } = useLocalWishlist()
  const [isAddingToCart, setIsAddingToCart] = useState(false)

  const productNames = [
    "Cà Chua Hữu Cơ Tươi", "Bơ Hữu Cơ", "Rau Bina Tươi", "Cà Rốt Hữu Cơ",
    "Bông Cải Xanh Tươi", "Ớt Chuông Hữu Cơ", "Dưa Chuột Tươi", "Hành Tây Hữu Cơ"
  ]
  
  const ratings = ["4.5", "4.8", "4.3", "4.6", "4.7", "4.4", "4.2", "4.6"]
  const currentPrices = ["12.99", "8.99", "5.99", "6.99", "7.99", "9.99", "4.99", "5.99"]
  const oldPrices = ["16.99", "10.99", "8.99", "9.99", "12.99", "12.99", "6.99", "8.99"]
  const badges = ["Hot", "Mới", "Sale", "Hot", "Mới", "Sale", "Hot", "Mới"]
  const discounts = ["20%", "15%", "30%", "25%", "35%", "18%", "22%", "28%"]
  const slugs = [
    "ca-chua-huu-co", "bo-huu-co", "rau-bina-tuoi", "ca-rot-huu-co",
    "bong-cai-xanh-tuoi", "ot-chuong-huu-co", "dua-chuot-tuoi", "hanh-tay-huu-co"
  ]

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    setIsAddingToCart(true)
    
    // Simulate API call
    setTimeout(() => {
      setIsAddingToCart(false)
      // Show success message
      const event = new CustomEvent('showNotification', {
        detail: { message: `${productNames[index]} đã được thêm vào giỏ hàng!`, type: 'success' }
      })
      window.dispatchEvent(event)
    }, 500)
  }

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    toggleWishlist(product.id)
    
    const isWishlisted = isInWishlist(product.id)
    const message = isWishlisted 
      ? `${productNames[index]} đã được thêm vào yêu thích!` 
      : `${productNames[index]} đã được xóa khỏi yêu thích!`
    
    const event = new CustomEvent('showNotification', {
      detail: { message, type: isWishlisted ? 'success' : 'info' }
    })
    window.dispatchEvent(event)
  }

  return (
    <div className="flash-sale-product" data-discount={`-${discounts[index]}`}>
      <div className="product-image">
        <Image src={`/client/images/product-${index + 1}.png`} alt={`Product ${index + 1}`} width={150} height={150} />
      </div>
      
      <div className="product-info">
        <h4 className="product-name">{productNames[index]}</h4>
        <div className="product-rating">
          <RatingStars rating={parseFloat(ratings[index])} />
        </div>
        <div className="product-price">
          <span className="current-price">{formatPriceVND(parseFloat(currentPrices[index]) * 1000)}</span>
          <span className="old-price">{formatPriceVND(parseFloat(oldPrices[index]) * 1000)}</span>
        </div>
        <div className="product-actions">
          <button 
            className={`add-to-cart-btn ${isAddingToCart ? 'loading' : ''}`}
            onClick={handleAddToCart}
            disabled={isAddingToCart}
          >
            {isAddingToCart ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                Đang thêm...
              </>
            ) : (
              <>
                <i className="fas fa-shopping-cart"></i>
                Thêm vào giỏ
              </>
            )}
          </button>
          <button 
            className="view-details-btn" 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              router.push(`/product/${slugs[index]}`);
            }}
          >
            <i className="fas fa-eye"></i>
            Xem chi tiết
          </button>
        </div>
      </div>
    </div>
  )
}
