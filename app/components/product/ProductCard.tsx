'use client'

import React, { useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from '@/hooks/useCart'
import { useAddToCartWithAuth } from '@/hooks/useAddToCartWithAuth'
import { useLocalWishlist } from '@/hooks/useLocalWishlist'

interface Product {
  id: number
  name: string
  price: number
  discount: number
  images: string
  slug: string
  description: string
  quantity: number
  categoryId?: number
  category?: string
  barcode?: string
  expiry_date?: string
  origin?: string
  weight_unit?: string
  brandId?: number
  purchase?: number
  category_childId?: number
  createdAt?: string
  updatedAt?: string
  deletedAt?: string | null
}

interface ProductCardProps {
  product: Product
  index?: number
  showWishlist?: boolean
  showAddToCart?: boolean
  showQuickView?: boolean
  className?: string
}

// Tối ưu hóa function fixImgSrc với useMemo
const fixImgSrc = (src: string) => {
  if (!src) return "/client/images/product-placeholder-1.png";
  if (src.startsWith("http")) return src;
  if (src.startsWith("/")) return src;
  if (src.startsWith("client/images/")) return "/" + src;
  return "/client/images/" + src;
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

// Tối ưu hóa component RatingStars với memo
const RatingStars = ({ rating = 4.5, showNumber = true }: { rating?: number, showNumber?: boolean }) => {
  const stars = useMemo(() => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    return { fullStars, hasHalfStar, emptyStars };
  }, [rating]);

  return (
    <div className="product-rating d-flex align-items-center">
      <div className="stars">
        {[...Array(stars.fullStars)].map((_, i) => (
          <i key={i} className="fas fa-star active" style={{ color: '#FFD700' }}></i>
        ))}
        {stars.hasHalfStar && (
          <i className="fas fa-star-half-alt active" style={{ color: '#FFD700' }}></i>
        )}
        {[...Array(stars.emptyStars)].map((_, i) => (
          <i key={i} className="fas fa-star" style={{ color: '#D3D3D3' }}></i>
        ))}
      </div>
      {showNumber && (
        <span className="rating-text ms-1" style={{ color: '#666', fontSize: '0.9rem' }}>({rating.toFixed(1)})</span>
      )}
    </div>
  );
};

export default function ProductCard({ 
  product, 
  index = 0, 
  showWishlist = true, 
  showAddToCart = true, 
  showQuickView = true,
  className = ""
}: ProductCardProps) {
  const router = useRouter()
  const { addToCart } = useCart()
  const { handleAddToCart: handleAddToCartWithAuth } = useAddToCartWithAuth()
  const { toggleWishlist, isInWishlist, isLoading: wishlistLoading } = useLocalWishlist()

  // Tối ưu hóa event handlers với useMemo
  const handleAddToCart = useMemo(() => (product: Product) => {
    const finalPrice = product.price - product.discount;
    
    const cartItem = {
      ...product,
      price: finalPrice,
      stock: 0,
      images: Array.isArray(product.images) ? product.images.join(',') : product.images,
    };
    
    handleAddToCartWithAuth(cartItem, 1);
  }, [handleAddToCartWithAuth]);

  const handleViewDetail = useMemo(() => (product: Product) => {
    router.push(`/product/${product.slug}`);
  }, [router]);

  const handleToggleWishlist = useMemo(() => async (productId: number) => {
    await toggleWishlist(productId);
  }, [toggleWishlist]);

  return (
    <div className={`product-card wow fadeInLeft ${className}`} data-wow-delay={`${index * 0.1}s`} data-wow-duration="0.5s">
      <div className="product-image-container">
        <img 
          className="product-image" 
          src={fixImgSrc(product.images)} 
          alt={product.name} 
          title={product.name} 
          loading="lazy"
        />
      </div>
      <div className="product-info">
        <div className="product-category">
          {(product as any).category?.name || 
           (typeof (product as any).category === 'string' ? (product as any).category : 'Sản phẩm tươi')}
        </div>
        <div className="product-name">{product.name}</div>
        <div className="product-price">
          {product.discount > 0 ? (
            <>
              <span className="text-decoration-line-through text-muted me-2">
                {formatPriceVND(product.price)}
              </span>
              <span className="text-danger fw-bold">
                {formatPriceVND(Math.round(product.price * (1 - product.discount / 100)))}
              </span>
            </>
          ) : (
            <span className="fw-bold">{formatPriceVND(product.price)}</span>
          )}
        </div>
        <RatingStars rating={4.2} />
        <div className="product-description">{product.description}</div>
      </div>
      <div className="product-actions">
        {showWishlist && (
          <button 
            className={`wishlist-btn ${isInWishlist(product.id) ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              handleToggleWishlist(product.id);
            }}
            disabled={wishlistLoading}
            title={isInWishlist(product.id) ? 'Bỏ thích' : 'Thích'}
          >
            {wishlistLoading ? (
              <i className="fas fa-spinner fa-spin"></i>
            ) : (
              <i className={`fas fa-heart ${isInWishlist(product.id) ? 'text-danger' : ''}`}></i>
            )}
          </button>
        )}
        {showAddToCart && (
          <button 
            className="add-to-cart-btn" 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleAddToCart(product as Product);
            }}
          >
            Add to cart
          </button>
        )}
        {showQuickView && (
          <button 
            className="quick-view-btn" 
            onClick={(e) => {
              e.stopPropagation();
              handleViewDetail(product as Product);
            }}
            title="Xem chi tiết"
          >
            <i className="fas fa-eye"></i>
          </button>
        )}
      </div>
    </div>
  )
}
