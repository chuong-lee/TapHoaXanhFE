'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useAuth } from '@/context/AuthContext'
import LoginModal from '@/components/ui/LoginModal'

interface NewsItem {
  id: number
  name: string
  summary: string
  images: string
  description: string
  views: number
  likes: number
  comments_count: number
  author_id: number
  category_id: number
  type: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  category?: {
    id: number
    name: string
  }
}

export default function PostPage() {
  const { profile } = useAuth()
  const [news, setNews] = useState<NewsItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [likedNews, setLikedNews] = useState<Set<number>>(new Set())
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [loginModalMessage, setLoginModalMessage] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalNews, setTotalNews] = useState(0)
  const itemsPerPage = 10

  const fixImageSrc = (src: string) => {
    if (!src || src === 'null' || src === 'undefined') return '/images/placeholder.png';
    if (src.startsWith('http')) return src;
    if (src.startsWith('/')) return src;
    if (src.startsWith('client/images/')) return '/' + src;
    if (src.startsWith('images/')) return '/' + src;
    return '/images/' + src;
  }

  useEffect(() => {
    // Gọi API news với phân trang
    fetch(`/api/news?page=${currentPage}&limit=${itemsPerPage}`)
      .then(res => {
        if (!res.ok) {
          throw new Error(`API Error: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        console.log('API Response:', data);
        
        let newsArray = []
        
        // Xử lý response
        if (data && data.success && data.data && Array.isArray(data.data)) {
          newsArray = data.data
          // Cập nhật thông tin phân trang
          if (data.pagination) {
            setTotalPages(data.pagination.totalPages)
            setTotalNews(data.pagination.total)
          }
        } else if (Array.isArray(data)) {
          newsArray = data
        } else if (data && data.news && Array.isArray(data.news)) {
          newsArray = data.news
        }
        
        console.log('News found:', newsArray.length);
        
        // Debug: Kiểm tra structure của item đầu tiên
        if (newsArray.length > 0) {
          console.log('Sample news structure:', newsArray[0]);
        }
        
        if (newsArray.length === 0) {
          console.log('Không có tin tức nào từ API');
          setNews([]);
          setIsLoading(false);
          return;
        }
        
        // Lọc bỏ các bài viết đã bị xóa
        const activeNews = newsArray.filter((item: NewsItem) => !item.deletedAt);
        
        console.log('Active news count:', activeNews.length);
        console.log('Setting news state...');
        
        setNews(activeNews);
        setIsLoading(false);
        
        console.log('News state updated, loading set to false');
      })
      .catch(error => {
        console.error('Lỗi khi tải tin tức:', error);
        setNews([]);
        setIsLoading(false);
      });
  }, [currentPage, itemsPerPage]);

  // Load trạng thái thích khi user đã đăng nhập
  useEffect(() => {
    if (profile && profile.id) {
      console.log('🔄 Loading trạng thái thích cho user:', profile.id);
      
      fetch('/api/news/like')
        .then(res => {
          if (res.ok) {
            return res.json();
          }
          throw new Error('Failed to load liked news');
        })
        .then(data => {
          if (data.success && data.data) {
            console.log('✅ Loaded liked news:', data.data);
            setLikedNews(new Set(data.data));
          }
        })
        .catch(error => {
          console.log('⚠️ Không thể load trạng thái thích:', error);
        });
    }
  }, [profile]);

  const getRandomCategory = () => {
    const categories = ['Tin Khuyến Mãi', 'Sản Phẩm Mới', 'Sức Khỏe', 'Ẩm Thực', 'Lifestyle'];
    return categories[Math.floor(Math.random() * categories.length)];
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top khi chuyển trang
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const handleLikeNews = async (newsId: number, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    console.log('🔄 Click nút thích cho bài viết:', newsId)
    console.log('👤 Trạng thái đăng nhập:', !!profile)
    console.log('💖 Bài viết đã thích:', Array.from(likedNews))
    
    // Kiểm tra đăng nhập
    if (!profile) {
      console.log('❌ Chưa đăng nhập, hiển thị modal')
      setLoginModalMessage('Bạn cần đăng nhập để thích bài viết này')
      setShowLoginModal(true)
      return
    }

    try {
      const isLiked = likedNews.has(newsId)
      console.log('💖 Trạng thái thích hiện tại:', isLiked)
      
      if (isLiked) {
        // Bỏ thích
        console.log('🔄 Đang bỏ thích bài viết...')
        const response = await fetch(`/api/news/like?newsId=${newsId}`, {
          method: 'DELETE',
        })
        
        console.log('📡 Response status:', response.status)
        
        if (response.ok) {
          const data = await response.json()
          console.log('✅ Bỏ thích thành công:', data)
          
          setLikedNews(prev => {
            const newSet = new Set(prev)
            newSet.delete(newsId)
            return newSet
          })
          
          // Cập nhật số lượt thích trong danh sách news
          setNews(prev => prev.map(item => 
            item.id === newsId 
              ? { ...item, likes: Math.max(0, item.likes - 1) }
              : item
          ))
        } else {
          const errorData = await response.json()
          console.error('❌ Lỗi khi bỏ thích:', errorData)
          alert('Có lỗi xảy ra khi bỏ thích bài viết')
        }
      } else {
        // Thích
        console.log('🔄 Đang thích bài viết...')
        const response = await fetch('/api/news/like', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ newsId }),
        })
        
        console.log('📡 Response status:', response.status)
        
        if (response.ok) {
          const data = await response.json()
          console.log('✅ Thích thành công:', data)
          
          setLikedNews(prev => new Set([...prev, newsId]))
          
          // Cập nhật số lượt thích trong danh sách news
          setNews(prev => prev.map(item => 
            item.id === newsId 
              ? { ...item, likes: item.likes + 1 }
              : item
          ))
        } else {
          const errorData = await response.json()
          console.error('❌ Lỗi khi thích:', errorData)
          alert('Có lỗi xảy ra khi thích bài viết')
        }
      }
    } catch (error) {
      console.error('❌ Lỗi khi thích/bỏ thích bài viết:', error)
      alert('Có lỗi xảy ra, vui lòng thử lại')
    }
  }

  if (isLoading) {
    return (
        <div className="container py-4">
          <div className="text-center">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Đang tải...</span>
            </div>
            <p className="mt-3">Đang tải tin tức...</p>
          </div>
        </div>
      
    )
  }

  return (
    <section>
      {/* Breadcrumb Section */}
      <div className="breadcrumb-section">
        <div className="container">
          <h3 className="text-center">Bài Viết</h3>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item">
                <Link href="/">Trang Chủ</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">Bài Viết</li>
            </ol>
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="container my-4">
        {/* Header */}
        <div className="text-center mb-5">
          <h1 className="fw-bold" style={{color: '#22c55e', fontSize: '2.5rem'}}>Tin Tức & Khuyến Mãi</h1>
          <p className="text-muted" style={{fontSize: 18}}>Cập nhật những tin tức mới nhất từ Tạp Hóa Xanh</p>
        </div>

        <div style={{display: 'flex', gap: 32}}>
          {/* Main content */}
          <div style={{flex: 3}}>
            {news.length === 0 ? (
              <div style={{
                background: '#fff',
                borderRadius: 16,
                boxShadow: '0 2px 12px rgba(34,197,94,0.10)',
                border: '1.5px solid #e0fbe2',
                padding: 40,
                textAlign: 'center'
              }}>
                <div style={{fontSize: '3rem', marginBottom: 16}}>📰</div>
                <h4 style={{color: '#22c55e', marginBottom: 16}}>Không có bài viết nào</h4>
                <p style={{color: '#666', marginBottom: 20}}>
                  Hiện tại chưa có bài viết nào từ API. 
                  Hãy kiểm tra kết nối API hoặc thêm dữ liệu vào backend.
                </p>
                <button 
                  className="btn"
                  style={{
                    background: '#22c55e',
                    color: 'white',
                    border: 'none',
                    borderRadius: 8,
                    padding: '12px 24px',
                    fontWeight: 600
                  }}
                  onClick={() => window.location.reload()}
                >
                  Thử lại
                </button>
              </div>
            ) : (
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24}}>
                {news.map(item => (
                  <Link href={`/news/${item.id}`} key={item.id} style={{textDecoration: 'none', color: 'inherit'}}>
                    <div style={{
                      background: '#fff',
                      borderRadius: 16,
                      boxShadow: '0 2px 12px rgba(34,197,94,0.10)',
                      border: '1.5px solid #e0fbe2',
                      padding: 20,
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 8px 32px rgba(34,197,94,0.18)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 2px 12px rgba(34,197,94,0.10)';
                    }}>
                      <Image 
                        src={fixImageSrc(item.images)} 
                        alt={item.name} 
                        width={400}
                        height={180}
                        style={{
                          width: '100%', 
                          height: 180, 
                          objectFit: 'cover', 
                          borderRadius: 12,
                          marginBottom: 16
                        }} 
                      />
                      <div style={{marginBottom: 12}}>
                        <span style={{
                          background: '#e0fbe2', 
                          color: '#22c55e', 
                          borderRadius: 8, 
                          padding: '4px 12px', 
                          fontSize: 12,
                          fontWeight: 600
                        }}>
                          {item.category?.name || getRandomCategory()}
                        </span>
                      </div>
                      <h5 style={{
                        fontWeight: 700, 
                        fontSize: '1.1rem',
                        marginBottom: 8,
                        lineHeight: 1.4,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}>
                        {item.name}
                      </h5>
                      <p style={{
                        color: '#666', 
                        fontSize: 14,
                        marginBottom: 12,
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        lineHeight: 1.5
                      }}>
                        {item.summary || item.description || 'Khám phá những thông tin thú vị về sản phẩm và dịch vụ của chúng tôi...'}
                      </p>
                      <div style={{
                        color: '#888', 
                        fontSize: 13,
                        marginTop: 'auto',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        justifyContent: 'space-between'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span>📅 {new Date(item.createdAt).toLocaleDateString('vi-VN')}</span>
                          <span>👁️ {item.views} </span>
                          <span>💬 {item.comments_count} </span>
                        </div>
                        
                        {/* Nút thích */}
                        <button
                          onClick={(e) => handleLikeNews(item.id, e)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                            padding: '4px 8px',
                            borderRadius: '6px',
                            transition: 'all 0.2s ease',
                            color: likedNews.has(item.id) ? '#e74c3c' : '#888'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = likedNews.has(item.id) ? 'rgba(231, 76, 60, 0.1)' : 'rgba(34, 197, 94, 0.1)'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent'
                          }}
                        >
                          <span style={{ fontSize: '16px' }}>
                            {likedNews.has(item.id) ? '❤️' : '🤍'}
                          </span>
                          <span style={{ fontWeight: likedNews.has(item.id) ? '600' : '400' }}>
                            {item.likes}
                          </span>
                        </button>
                      </div>
                    </div>
                  </Link>
                ))}
                             </div>
             )}

             {/* Phân trang */}
             {totalPages > 1 && (
               <div style={{
                 display: 'flex',
                 justifyContent: 'center',
                 alignItems: 'center',
                 marginTop: 40,
                 gap: 8
               }}>
                 {/* Nút Previous */}
                 <button
                   onClick={() => handlePageChange(currentPage - 1)}
                   disabled={currentPage === 1}
                   style={{
                     padding: '8px 16px',
                     border: '1px solid #e0fbe2',
                     background: currentPage === 1 ? '#f5f5f5' : '#fff',
                     color: currentPage === 1 ? '#999' : '#22c55e',
                     borderRadius: 8,
                     cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                     fontSize: 14,
                     fontWeight: 600,
                     transition: 'all 0.2s'
                   }}
                   onMouseEnter={(e) => {
                     if (currentPage !== 1) {
                       e.currentTarget.style.background = '#e0fbe2';
                     }
                   }}
                   onMouseLeave={(e) => {
                     if (currentPage !== 1) {
                       e.currentTarget.style.background = '#fff';
                     }
                   }}
                 >
                   ← Trước
                 </button>

                 {/* Các nút số trang */}
                 {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                   // Hiển thị tối đa 5 trang, với logic để hiển thị trang hiện tại ở giữa
                   const showPage = 
                     page === 1 || 
                     page === totalPages || 
                     (page >= currentPage - 2 && page <= currentPage + 2);
                   
                   if (!showPage) {
                     if (page === currentPage - 3 || page === currentPage + 3) {
                       return (
                         <span key={page} style={{ padding: '8px 12px', color: '#999' }}>
                           ...
                         </span>
                       );
                     }
                     return null;
                   }

                   return (
                     <button
                       key={page}
                       onClick={() => handlePageChange(page)}
                       style={{
                         padding: '8px 12px',
                         border: '1px solid #e0fbe2',
                         background: page === currentPage ? '#22c55e' : '#fff',
                         color: page === currentPage ? '#fff' : '#22c55e',
                         borderRadius: 8,
                         cursor: 'pointer',
                         fontSize: 14,
                         fontWeight: page === currentPage ? 700 : 600,
                         minWidth: '40px',
                         transition: 'all 0.2s'
                       }}
                       onMouseEnter={(e) => {
                         if (page !== currentPage) {
                           e.currentTarget.style.background = '#e0fbe2';
                         }
                       }}
                       onMouseLeave={(e) => {
                         if (page !== currentPage) {
                           e.currentTarget.style.background = '#fff';
                         }
                       }}
                     >
                       {page}
                     </button>
                   );
                 })}

                 {/* Nút Next */}
                 <button
                   onClick={() => handlePageChange(currentPage + 1)}
                   disabled={currentPage === totalPages}
                   style={{
                     padding: '8px 16px',
                     border: '1px solid #e0fbe2',
                     background: currentPage === totalPages ? '#f5f5f5' : '#fff',
                     color: currentPage === totalPages ? '#999' : '#22c55e',
                     borderRadius: 8,
                     cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                     fontSize: 14,
                     fontWeight: 600,
                     transition: 'all 0.2s'
                   }}
                   onMouseEnter={(e) => {
                     if (currentPage !== totalPages) {
                       e.currentTarget.style.background = '#e0fbe2';
                     }
                   }}
                   onMouseLeave={(e) => {
                     if (currentPage !== totalPages) {
                       e.currentTarget.style.background = '#fff';
                     }
                   }}
                 >
                   Sau →
                 </button>
               </div>
             )}

             {/* Thông tin phân trang */}
             {totalNews > 0 && (
               <div style={{
                 textAlign: 'center',
                 marginTop: 20,
                 color: '#666',
                 fontSize: 14
               }}>
                 Hiển thị {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalNews)} 
                 trong tổng số {totalNews} bài viết
               </div>
             )}
           </div>

          {/* Sidebar */}
          <div className="fw-bold d-sm-none " style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 24}}>
            {/* Danh mục */}
            <div style={{
              background: '#fff', 
              borderRadius: 16, 
              padding: 24,
              border: '1.5px solid #e0fbe2',
              boxShadow: '0 2px 8px rgba(34,197,94,0.05)'
            }}>
              <h5 className="fw-bold mb-3" style={{color: '#22c55e'}}>Danh Mục</h5>
              <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>
                <div style={{color: '#22c55e', padding: '8px 0', cursor: 'pointer', borderBottom: '1px solid #f0f0f0'}}>
                  🛒 Tin Khuyến Mãi
                </div>
                <div style={{color: '#22c55e', padding: '8px 0', cursor: 'pointer', borderBottom: '1px solid #f0f0f0'}}>
                  🆕 Sản Phẩm Mới
                </div>
                <div style={{color: '#22c55e', padding: '8px 0', cursor: 'pointer', borderBottom: '1px solid #f0f0f0'}}>
                  💚 Sức Khỏe & Dinh Dưỡng
                </div>
                <div style={{color: '#22c55e', padding: '8px 0', cursor: 'pointer', borderBottom: '1px solid #f0f0f0'}}>
                  🍽️ Ẩm Thực
                </div>
                <div style={{color: '#22c55e', padding: '8px 0', cursor: 'pointer'}}>
                  🌟 Lifestyle
                </div>
              </div>
            </div>

            {/* Tin nổi bật */}
            <div style={{
              background: '#fff', 
              borderRadius: 16, 
              padding: 24,
              border: '1.5px solid #e0fbe2',
              boxShadow: '0 2px 8px rgba(34,197,94,0.05)'
            }}>
              <h5 className="fw-bold mb-3" style={{color: '#22c55e'}}>Tin Nổi Bật</h5>
              <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
                <div style={{padding: '12px 0', borderBottom: '1px solid #f0f0f0'}}>
                  <div style={{fontWeight: 600, marginBottom: 4}}>Khuyến mãi cuối tuần</div>
                  <span style={{color: '#22c55e', fontWeight: 600}}>Giảm đến 50%</span>
                </div>
                <div style={{padding: '12px 0', borderBottom: '1px solid #f0f0f0'}}>
                  <div style={{fontWeight: 600, marginBottom: 4}}>Sản phẩm mới tháng 12</div>
                  <span style={{color: '#22c55e', fontWeight: 600}}>Đã có mặt</span>
                </div>
                <div style={{padding: '12px 0', borderBottom: '1px solid #f0f0f0'}}>
                  <div style={{fontWeight: 600, marginBottom: 4}}>Chương trình tích điểm</div>
                  <span style={{color: '#22c55e', fontWeight: 600}}>Nhận quà ngay</span>
                </div>
                <div style={{padding: '12px 0'}}>
                  <div style={{fontWeight: 600, marginBottom: 4}}>Giao hàng miễn phí</div>
                  <span style={{color: '#22c55e', fontWeight: 600}}>Đơn từ 200k</span>
                </div>
              </div>
            </div>

            {/* Thẻ phổ biến */}
            <div style={{
              background: '#fff', 
              borderRadius: 16, 
              padding: 24,
              border: '1.5px solid #e0fbe2',
              boxShadow: '0 2px 8px rgba(34,197,94,0.05)'
            }}>
              <h5 className="fw-bold mb-3" style={{color: '#22c55e'}}>Thẻ Phổ Biến</h5>
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 8}}>
                <span style={{
                  background: '#e0fbe2', 
                  color: '#22c55e',
                  borderRadius: 20, 
                  padding: '6px 16px',
                  fontSize: 13,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}>Khuyến Mãi</span>
                <span style={{
                  background: '#e0fbe2', 
                  color: '#22c55e',
                  borderRadius: 20, 
                  padding: '6px 16px',
                  fontSize: 13,
                  cursor: 'pointer'
                }}>Sản Phẩm Mới</span>
                <span style={{
                  background: '#e0fbe2', 
                  color: '#22c55e',
                  borderRadius: 20, 
                  padding: '6px 16px',
                  fontSize: 13,
                  cursor: 'pointer'
                }}>Sức Khỏe</span>
                <span style={{
                  background: '#e0fbe2', 
                  color: '#22c55e',
                  borderRadius: 20, 
                  padding: '6px 16px',
                  fontSize: 13,
                  cursor: 'pointer'
                }}>Ẩm Thực</span>
                <span style={{
                  background: '#e0fbe2', 
                  color: '#22c55e',
                  borderRadius: 20, 
                  padding: '6px 16px',
                  fontSize: 13,
                  cursor: 'pointer'
                }}>Lifestyle</span>
                <span style={{
                  background: '#e0fbe2', 
                  color: '#22c55e',
                  borderRadius: 20, 
                  padding: '6px 16px',
                  fontSize: 13,
                  cursor: 'pointer'
                }}>Tạp Hóa</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Login Modal */}
      <LoginModal 
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        message={loginModalMessage}
      />
    </section>
  )
}
