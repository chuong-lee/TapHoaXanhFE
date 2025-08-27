'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useLocalWishlist } from '@/hooks/useLocalWishlist'
import { useWishlistProducts } from '@/hooks/useWishlistProducts'
import Link from 'next/link'
import Image from 'next/image'

interface WishlistItem {
  id: number
  product: {
    id: number
    name: string
    price: number
    discount: number
    images: string
    slug: string
  }
  createdAt: string
}

interface LocalWishlistItem {
  id: number
  name: string
  price: number
  discount: number
  images: string
  slug: string
  addedAt: string
}

export default function WishlistPage() {
  const { profile } = useAuth()
  const { wishlist, removeFromWishlist, syncWishlistFromServer, isLoading: syncLoading } = useLocalWishlist()
  const { products: wishlistProducts, loading: productsLoading, error: productsError } = useWishlistProducts()
  const [serverWishlist, setServerWishlist] = useState<WishlistItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showSyncMessage, setShowSyncMessage] = useState(false)

  // Lấy token từ localStorage
  const getAuthToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('access_token')
    }
    return null
  }

  // Lấy danh sách sản phẩm yêu thích từ server
  const fetchServerWishlist = async () => {
    if (!profile) return

    try {
      setLoading(true)
      setError(null)

      const token = getAuthToken()
      if (!token) {
        setError('Chưa đăng nhập')
        return
      }

      const response = await fetch('/api/wishlist', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      const result = await response.json()

      if (result.success) {
        setServerWishlist(result.data || [])
      } else {
        setError(result.message || 'Lỗi khi tải danh sách yêu thích')
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error)
      setError('Lỗi khi tải danh sách yêu thích')
    } finally {
      setLoading(false)
    }
  }

  // Xóa sản phẩm khỏi server wishlist
  const removeFromServerWishlist = async (productId: number) => {
    try {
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
        // Cập nhật lại danh sách
        setServerWishlist(prev => prev.filter(item => item.product.id !== productId))
    
      } else {
        setError(result.message || 'Lỗi khi xóa khỏi yêu thích')
      }
    } catch (error) {
      console.error('Error removing from wishlist:', error)
      setError('Lỗi khi xóa khỏi yêu thích')
    }
  }

  // Xử lý ảnh
  const fixImgSrc = (src: string | null | undefined): string => {
    if (!src || typeof src !== 'string' || !src.trim() || src === 'null' || src === 'undefined') return '/client/images/product.png';
    src = src.toString().trim();
    if (src.startsWith('http')) return src;
    src = src.replace(/^\.\//, '');
    if (src.startsWith('/')) return src;
    if (src.startsWith('client/images/')) return '/' + src;
    if (src.startsWith('images/')) return '/' + src;
    return '/' + src;
  }

  // Xử lý xóa sản phẩm (local hoặc server)
  const handleRemoveFromWishlist = async (productId: number) => {
    if (profile) {
      await removeFromServerWishlist(productId)
    } else {
      await removeFromWishlist(productId)
    }
  }

  // Xử lý đồng bộ
  const handleSync = async () => {
    await syncWishlistFromServer()
    setShowSyncMessage(true)
    setTimeout(() => setShowSyncMessage(false), 3000)
  }

  useEffect(() => {
    if (profile) {
      fetchServerWishlist()
    } else {
      setLoading(false)
    }
  }, [profile])

  // Hiển thị thông báo đồng bộ
  if (showSyncMessage) {
    return (
      <div className="container main-content py-4" style={{ paddingTop: 110 }}>
        <div className="alert alert-success text-center">
          <h4>✅ Đồng bộ thành công!</h4>
          <p>Các sản phẩm yêu thích đã được đồng bộ lên tài khoản của bạn.</p>
          <Link href="/wishlist" className="btn btn-primary">Xem danh sách yêu thích</Link>
        </div>
      </div>
    )
  }

  if (!profile && wishlist.length === 0) {
    return (
      <div className="container main-content py-4" style={{ paddingTop: 110 }}>
        <div className="alert alert-warning text-center">
          <h4>Vui lòng đăng nhập</h4>
          <p>Bạn cần đăng nhập để xem danh sách sản phẩm yêu thích.</p>
          <Link href="/login" className="btn btn-primary">Đăng nhập</Link>
        </div>
      </div>
    )
  }

  if (loading || productsLoading) {
    return (
      <div className="container main-content py-4" style={{ paddingTop: 110 }}>
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Đang tải...</span>
          </div>
          <p className="mt-2">Đang tải danh sách yêu thích...</p>
        </div>
      </div>
    )
  }

  // Kết hợp danh sách local và server
  const allWishlistItems = profile ? serverWishlist : wishlistProducts.map(product => ({
    id: product.id,
    createdAt: new Date().toISOString(),
    product: {
      id: product.id,
      name: product.name,
      price: product.price,
      discount: product.discount,
      images: product.images,
      slug: product.slug
    }
  }))

  return (
    <>
      {/* Breadcrumb Section */}
      <div className="breadcrumb-section">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                  <li className="breadcrumb-item">
                    <Link href="/" className="text-decoration-none">
                      <i className="fas fa-home me-1"></i>
                      Trang chủ
                    </Link>
                  </li>
                  <li className="breadcrumb-item active" aria-current="page">
                    Sản phẩm yêu thích
                  </li>
                </ol>
              </nav>
            </div>
          </div>
        </div>
      </div>

      <div className="container main-content py-4" style={{ paddingTop: 110 }}>
        <div className="row">
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2>
                <i className="fas fa-heart text-danger me-2"></i>
                Sản phẩm yêu thích
              </h2>
              
              {/* Hiển thị nút đồng bộ nếu có sản phẩm local và đã đăng nhập */}
              {profile && wishlist.length > 0 && (
                <button
                  onClick={handleSync}
                  disabled={syncLoading}
                  className="btn btn-primary"
                >
                  {syncLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                      Đang đồng bộ...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-sync-alt me-2"></i>
                      Đồng bộ ({wishlist.length} sản phẩm)
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Hiển thị thông báo có sản phẩm local chưa đồng bộ */}
            {profile && wishlist.length > 0 && (
              <div className="alert alert-info">
                <i className="fas fa-info-circle me-2"></i>
                Bạn có {wishlist.length} sản phẩm yêu thích chưa đồng bộ. 
                <button 
                  onClick={handleSync}
                  className="btn btn-sm btn-primary ms-2"
                  disabled={syncLoading}
                >
                  Đồng bộ ngay
                </button>
              </div>
            )}

            {(error || productsError) && (
              <div className="alert alert-danger">
                <i className="fas fa-exclamation-triangle me-2"></i>
                {error || productsError}
              </div>
            )}

            {allWishlistItems.length === 0 ? (
              <div className="text-center py-5">
                <i className="fas fa-heart-broken text-muted" style={{ fontSize: '4rem' }}></i>
                <h4 className="mt-3 text-muted">Chưa có sản phẩm yêu thích</h4>
                <p className="text-muted">Hãy khám phá và thêm sản phẩm vào danh sách yêu thích của bạn.</p>
                <Link href="/product" className="btn btn-primary">
                  <i className="fas fa-shopping-bag me-2"></i>
                  Xem sản phẩm
                </Link>
              </div>
            ) : (
              <div className="row">
                {allWishlistItems.map((item) => (
                  <div key={item.id} className="col-md-6 col-lg-4 mb-4">
                    <div className="card h-100 shadow-sm">
                      <div className="position-relative">
                        <Image
                          src={fixImgSrc(item.product.images)}
                          alt={item.product.name}
                          width={300}
                          height={200}
                          className="card-img-top"
                          style={{ objectFit: 'cover', height: '200px' }}
                        />
                        <button
                          onClick={() => handleRemoveFromWishlist(item.product.id)}
                          className="btn btn-sm btn-danger position-absolute top-0 end-0 m-2"
                          style={{ borderRadius: '50%', width: '35px', height: '35px' }}
                          title="Xóa khỏi yêu thích"
                        >
                          <i className="fas fa-times"></i>
                        </button>
                      </div>
                      <div className="card-body d-flex flex-column">
                        <h6 className="card-title">{item.product.name}</h6>
                        <div className="mt-auto">
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <span className="text-success fw-bold">
                              {(item.product.price - item.product.discount).toLocaleString()}₫
                            </span>
                            {item.product.discount > 0 && (
                              <span className="text-muted text-decoration-line-through">
                                {item.product.price.toLocaleString()}₫
                              </span>
                            )}
                          </div>
                          <div className="d-flex gap-2">
                            <Link
                              href={`/product/${item.product.slug}`}
                              className="btn btn-primary btn-sm flex-fill"
                            >
                              <i className="fas fa-eye me-1"></i>
                              Xem chi tiết
                            </Link>
                            <button className="btn btn-success btn-sm">
                              <i className="fas fa-cart-plus"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="card-footer text-muted small">
                        <i className="fas fa-clock me-1"></i>
                        Thêm vào: {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

