'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

import { useAuth } from '../context/AuthContext';
import { profileService } from '../lib/profileService';

import AddressManager from '../components/user/AddressManager';

import api from '@/lib/axios';

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  images: string;
}

interface Order {
  id: number;
  createdAt: string;
  price: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  deliveryDate: string;
  items: OrderItem[];
  address: string;
  user: any;
  quantity: number;
  comment: string;
}

export default function ProfilePage() {
  const { profile, setProfile, refreshProfile } = useAuth();
  const [form, setForm] = useState({ 
    name: profile?.name || '', 
    phone: profile?.phone || '', 
    email: profile?.email || '', 
    image: profile?.image || '' 
  });
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Orders state
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showOrderDetailModal, setShowOrderDetailModal] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({ name: profile.name, phone: profile.phone, email: profile.email, image: profile.image });
    }
  }, [profile]);

  // Fetch orders function
  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      // Lấy token từ localStorage
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (!token) {
        console.error('No token found');
        setOrders([]);
        return;
      }

      const response = await api.get('/order', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const apiOrders = (response.data as any)?.data || (response.data as any) || [];
      
      const mappedOrders = apiOrders.map((order: any) => ({
        id: order.id,
        createdAt: order.createdAt || new Date().toISOString(),
        price: order.total_price || order.price || order.payment_amount || 0,
        status: order.status || order.payment_status || 'pending',
        paymentMethod: order.payment || order.paymentMethod || order.payment_method || 'COD',
        paymentStatus: order.paymentStatus || order.payment_status || 'pending',
        deliveryDate: order.deliveryDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        items: order.items || [],
        address: order.street && order.city && order.district 
          ? `${order.street}, ${order.district}, ${order.city}`
          : 'Chưa có địa chỉ giao hàng',
        user: order.user || null,
        quantity: order.quantity || 1,
        comment: order.note || order.comment || ''
      }));
      
      setOrders(mappedOrders);
    } catch (error: any) {
      console.error('Error fetching orders:', error);
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Fetch orders from API
  useEffect(() => {
    fetchOrders();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setForm((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdateLoading(true);
    setUpdateSuccess(null);
    setUpdateError(null);
    try {
      const updated = await profileService.updateProfile(form);
      setProfile(updated);
      setUpdateSuccess('Profile updated successfully!');
    } catch {
      setUpdateError('Failed to update profile');
    } finally {
      setUpdateLoading(false);
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [id]: value }));
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordSuccess(null);
    setPasswordError(null);
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match');
      setPasswordLoading(false);
      return;
    }
    try {
      await profileService.updatePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
        confirmPassword: passwordForm.confirmPassword,
      });
      setPasswordSuccess('Password updated successfully!');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      refreshProfile();
    } catch {
      setPasswordError('Failed to update password');
    } finally {
      setPasswordLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('vi-VN') + '₫';
  };

  const getStatusDisplay = (status: string) => {
    const statusMap: { [key: string]: { label: string; color: string; icon: string } } = {
      // Trạng thái đơn hàng
      'pending': { label: 'Chờ xử lý', color: '#ffc107', icon: 'fas fa-clock' },
      'confirmed': { label: 'Đã chấp nhận', color: '#28a745', icon: 'fas fa-check-circle' },
      'shipping': { label: 'Đang giao hàng', color: '#17a2b8', icon: 'fas fa-truck' },
      'delivered': { label: 'Đã giao hàng', color: '#6f42c1', icon: 'fas fa-box-check' },
      'cancelled': { label: 'Đã hủy', color: '#dc3545', icon: 'fas fa-times-circle' },
      
      // Trạng thái thanh toán
      'payment_pending': { label: 'Chưa thanh toán', color: '#ffc107', icon: 'fas fa-credit-card' },
      'payment_success': { label: 'Thanh toán thành công', color: '#28a745', icon: 'fas fa-check-circle' },
      'payment_failed': { label: 'Thanh toán thất bại', color: '#dc3545', icon: 'fas fa-exclamation-triangle' },
      'payment_insufficient_funds': { label: 'Số dư không đủ', color: '#dc3545', icon: 'fas fa-exclamation-circle' },
      'payment_processing': { label: 'Đang xử lý thanh toán', color: '#17a2b8', icon: 'fas fa-spinner fa-spin' },
      'payment_refunded': { label: 'Đã hoàn tiền', color: '#6c757d', icon: 'fas fa-undo' },
      'payment_partial': { label: 'Thanh toán một phần', color: '#fd7e14', icon: 'fas fa-percentage' }
    };
    return statusMap[status] || { label: 'Không xác định', color: '#6c757d', icon: 'fas fa-question-circle' };
  };

  // Hàm hủy đơn hàng
  const handleCancelOrder = async (orderId: number) => {
    if (!confirm('Bạn có chắc chắn muốn hủy đơn hàng này?')) {
      return;
    }
    
    try {
      // Lấy token từ localStorage
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (!token) {
        alert('Vui lòng đăng nhập để thực hiện thao tác này');
        return;
      }
      
      const response = await api.put(`/order/${orderId}/cancel`, {}, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if ((response.data as any).success) {
        alert('Đơn hàng đã được hủy thành công');
        // Cập nhật trạng thái đơn hàng ngay lập tức trong state
        setOrders(prevOrders => 
          prevOrders.map(order => 
            order.id === orderId 
              ? { ...order, status: 'cancelled' }
              : order
          )
        );
      } else {
        alert('Có lỗi xảy ra khi hủy đơn hàng');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.response?.data?.message || 'Có lỗi xảy ra khi hủy đơn hàng';
      alert(errorMessage);
    }
  };

  // Hàm xem chi tiết đơn hàng
  const handleViewOrderDetail = async (orderId: number) => {
    try {
      // Lấy token từ localStorage
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (!token) {
        alert('Vui lòng đăng nhập để xem chi tiết đơn hàng');
        return;
      }

      const response = await api.get(`/order/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if ((response.data as any).success) {
        const orderDetail = (response.data as any).data;
        // Mở modal chi tiết đơn hàng
        setSelectedOrder(orderDetail);
        setShowOrderDetailModal(true);
      }
    } catch (error: any) {
      alert('Không thể tải chi tiết đơn hàng');
    }
  };

  // Hàm xem hóa đơn
  const handleViewInvoice = (orderId: number) => {
    // Lấy token từ localStorage
    const token = localStorage.getItem('token') || localStorage.getItem('access_token');
    if (!token) {
      alert('Vui lòng đăng nhập để xem hóa đơn');
      return;
    }
    // Mở hóa đơn trong tab mới với token
    window.open(`/invoice/${orderId}?token=${encodeURIComponent(token)}`, '_blank');
  };

  // Hàm theo dõi đơn hàng
  const handleTrackOrder = (orderId: number) => {
    // Lấy token từ localStorage
    const token = localStorage.getItem('token') || localStorage.getItem('access_token');
    if (!token) {
      alert('Vui lòng đăng nhập để theo dõi đơn hàng');
      return;
    }
    // Mở trang theo dõi đơn hàng với token
    window.open(`/track-order/${orderId}?token=${encodeURIComponent(token)}`, '_blank');
  };

  if (!profile) return <div className="container py-5">Loading...</div>;

  return (
    <>
      {/* Order Detail Modal */}
      {showOrderDetailModal && selectedOrder && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.5)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <div style={{
            background: '#fff',
            borderRadius: 16,
            padding: '32px',
            maxWidth: '700px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px'
            }}>
              <h3 style={{ margin: 0 }}>Chi tiết đơn hàng #{selectedOrder.id}</h3>
              <button 
                onClick={() => setShowOrderDetailModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#6c757d'
                }}
              >
                ×
              </button>
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <strong>Ngày đặt:</strong> {formatDate(selectedOrder.createdAt)}
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <strong>Tổng tiền:</strong> {formatPrice(selectedOrder.price)}
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <strong>Phương thức thanh toán:</strong> {selectedOrder.paymentMethod}
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <strong>Trạng thái:</strong> {getStatusDisplay(selectedOrder.status).label}
            </div>
            
            <div style={{ marginBottom: '16px' }}>
              <strong>Ghi chú:</strong> {selectedOrder.comment || 'Không có'}
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <strong>Địa chỉ giao hàng:</strong> {selectedOrder.address}
            </div>

            {/* Chi tiết sản phẩm */}
            {selectedOrder.items && selectedOrder.items.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <strong>Sản phẩm:</strong>
                <div style={{ marginTop: '12px' }}>
                  {selectedOrder.items.map((item: any, index: number) => (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '12px',
                      border: '1px solid #e9ecef',
                      borderRadius: '8px',
                      marginBottom: '8px'
                    }}>
                      <img 
                        src={item.images} 
                        alt={item.name}
                        style={{ 
                          width: '50px', 
                          height: '50px', 
                          objectFit: 'cover', 
                          borderRadius: '4px',
                          marginRight: '12px'
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 'bold' }}>{item.name}</div>
                        <div style={{ color: '#6c757d', fontSize: '14px' }}>
                          Số lượng: {item.quantity} x {formatPrice(item.price)}
                        </div>
                      </div>
                      <div style={{ fontWeight: 'bold', color: '#28a745' }}>
                        {formatPrice(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end',
              flexWrap: 'wrap'
            }}>
              <button 
                onClick={() => setShowOrderDetailModal(false)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 6,
                  border: '1px solid #6c757d',
                  background: 'transparent',
                  color: '#6c757d',
                  cursor: 'pointer'
                }}
              >
                Đóng
              </button>
              <button 
                onClick={() => handleTrackOrder(selectedOrder.id)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 6,
                  border: '1px solid #007bff',
                  background: '#007bff',
                  color: 'white',
                  cursor: 'pointer'
                }}
              >
                Theo dõi đơn hàng
              </button>
              <button 
                onClick={() => handleViewInvoice(selectedOrder.id)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 6,
                  border: '1px solid #28a745',
                  background: '#28a745',
                  color: 'white',
                  cursor: 'pointer'
                }}
              >
                Xem hóa đơn
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Breadcrumb Section */}
      <div className="breadcrumb-section">
        <div className="container">
          <h3 className="text-center">Tài Khoản</h3>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item">
                <Link href="/">Trang Chủ</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">Tài Khoản</li>
            </ol>
          </nav>
        </div>
      </div>

      <main className="main-content">
        <div className="my-account">
          <div className="container">
            <h1 className="page-title">Tài khoản của tôi</h1>
            <div className="breadcrumb">
              <Link href="/">Trang chủ</Link>
              <span>/</span>
              <span>Tài khoản của tôi</span>
            </div>
            
            <div className="row">
              <div className="col-lg-4">
                <div className="list-group list-group-pane" id="list-tab" role="tablist">
                  <a className="list-group-item list-group-item-action active" id="list-home-list" data-bs-toggle="list" href="#list-home" role="tab" aria-controls="list-home">
                    Thông tin cá nhân
                  </a>
                  <a className="list-group-item list-group-item-action" id="list-messages-list" data-bs-toggle="list" href="#list-messages" role="tab" aria-controls="list-messages">
                    Quản lý địa chỉ
                  </a>
                  <a className="list-group-item list-group-item-action" id="list-profile-list" data-bs-toggle="list" href="#list-profile" role="tab" aria-controls="list-profile">
                    Đơn hàng của tôi
                  </a>
                  
                  <a className="list-group-item list-group-item-action" id="list-password-list" data-bs-toggle="list" href="#list-password" role="tab" aria-controls="list-password">
                    Quản lý mật khẩu
                  </a>
                  <a className="list-group-item list-group-item-action" id="list-logout-list" data-bs-toggle="list" href="#list-logout" role="tab" aria-controls="list-settings">
                    Đăng xuất
                  </a>
                </div>
              </div>
              
              <div className="col-lg-8">
                <div className="tab-content" id="nav-tabContent">
                  {/* Thông tin cá nhân */}
                  <div className="tab-pane fade show active" id="list-home" role="tabpanel" aria-labelledby="list-home-list">
                    <div className="profile-section">
                      <div className="profile-header d-flex align-items-center mb-4">
                        <div className="profile-image position-relative">
                          <Image 
                            className="rounded-circle" 
                            src={form.image || '/client/images/profile.jpg'} 
                            alt="Profile Image" 
                            width={100} 
                            height={100} 
                          />
                          <div className="edit-icon"><i className="fas fa-edit"></i></div>
                        </div>
                      </div>
                      <form className="profile-form" id="profile-form" onSubmit={handleSubmit}>
                        <div className="row">
                          <div className="col-md-6 mb-3">
                            <label className="form-label" htmlFor="name">Họ và tên*</label>
                            <input 
                              className="form-control" 
                              id="name" 
                              type="text" 
                              value={form.name} 
                              onChange={handleChange} 
                              required 
                            />
                          </div>
                          <div className="col-md-6 mb-3">
                            <label className="form-label" htmlFor="phone">Số điện thoại*</label>
                            <input 
                              className="form-control" 
                              id="phone" 
                              type="tel" 
                              value={form.phone} 
                              onChange={handleChange} 
                              required 
                            />
                          </div>
                        </div>
                        <div className="mb-3">
                          <label className="form-label" htmlFor="email">Email*</label>
                          <input 
                            className="form-control" 
                            id="email" 
                            type="email" 
                            value={form.email} 
                            onChange={handleChange} 
                            required 
                          />
                        </div>
                        <button 
                          className="update-profile-btn add-card-btn" 
                          type="submit" 
                          disabled={updateLoading}
                        >
                          {updateLoading ? 'Đang cập nhật...' : 'Cập nhật thông tin'}
                        </button>
                        {updateSuccess && <div className="text-success mt-3">{updateSuccess}</div>}
                        {updateError && <div className="text-danger mt-3">{updateError}</div>}
                      </form>
                    </div>
                  </div>

                  {/* Quản lý địa chỉ */}
                  <div className="tab-pane fade" id="list-messages" role="tabpanel" aria-labelledby="list-messages-list">
                    <AddressManager />
                  </div>

                  {/* Đơn hàng của tôi */}
                  <div className="tab-pane fade" id="list-profile" role="tabpanel" aria-labelledby="list-profile-list">
                    <div className="orders-section">
                      <h3>Đơn hàng của tôi</h3>
                      {ordersLoading ? (
                        <div className="text-center py-4">
                          <div className="spinner-border" role="status">
                            <span className="visually-hidden">Loading...</span>
                          </div>
                        </div>
                      ) : orders.length === 0 ? (
                        <div className="text-center py-4">
                          <p>Bạn chưa có đơn hàng nào</p>
                          <Link href="/" className="btn btn-primary">
                            Mua sắm ngay
                          </Link>
                        </div>
                      ) : (
                        <div style={{ display: 'grid', gap: '24px' }}>
                          {orders.map((order) => {
                            const statusInfo = getStatusDisplay(order.status);
                            return (
                              <div key={order.id} style={{
                                border: '1px solid #e9ecef',
                                borderRadius: '12px',
                                overflow: 'hidden'
                              }}>
                                <div style={{
                                  padding: '16px',
                                  background: '#f8f9fa',
                                  borderBottom: '1px solid #e9ecef'
                                }}>
                                  <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                  }}>
                                    <div>
                                      <strong>Đơn hàng #{order.id}</strong>
                                      <div style={{ fontSize: '14px', color: '#6c757d' }}>
                                        {formatDate(order.createdAt)}
                                      </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                      <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#28a745' }}>
                                        {formatPrice(order.price)}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                
                                <div style={{ padding: '16px' }}>
                                  <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '12px'
                                  }}>
                                    <div>
                                      <strong>Phương thức thanh toán:</strong> {order.paymentMethod}
                                    </div>
                                    <div>
                                      <strong>Ngày giao dự kiến:</strong> {formatDate(order.deliveryDate)}
                                    </div>
                                  </div>
                                  
                                  <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '12px'
                                  }}>
                                    <div>
                                      <strong>Địa chỉ giao hàng:</strong> {order.address}
                                    </div>
                                  </div>
                                  
                                  <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '12px'
                                  }}>
                                    <div>
                                      <strong>Trạng thái thanh toán:</strong>
                                      <span style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        padding: '4px 8px',
                                        borderRadius: 12,
                                        fontSize: 12,
                                        fontWeight: 600,
                                        marginLeft: '8px',
                                        background: (order.paymentStatus === 'paid' || order.price === 0) ? '#d4edda' : 
                                                   order.paymentStatus === 'pending' ? '#fff3cd' : '#f8d7da',
                                        color: (order.paymentStatus === 'paid' || order.price === 0) ? '#155724' : 
                                               order.paymentStatus === 'pending' ? '#856404' : '#721c24'
                                      }}>
                                        <i className={`fas fa-${(order.paymentStatus === 'paid' || order.price === 0) ? 'check-circle' : 
                                                           order.paymentStatus === 'pending' ? 'clock' : 'times-circle'}`}></i>
                                        {(order.paymentStatus === 'paid' || order.price === 0) ? 'Đã thanh toán' : 
                                         order.paymentStatus === 'pending' ? 'Chờ thanh toán' : 'Chưa thanh toán'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                
                                <div className="order-status" style={{
                                  padding: '16px',
                                  borderTop: '1px solid #e9ecef',
                                  background: '#f8f9fa'
                                }}>
                                  <span className="status" style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '6px 12px',
                                    borderRadius: 20,
                                    fontSize: 12,
                                    fontWeight: 600,
                                    background: statusInfo.color,
                                    color: 'white',
                                    marginBottom: 8
                                  }}>
                                    <i className={statusInfo.icon}></i>
                                    {statusInfo.label}
                                  </span>
                                  <p style={{ 
                                    margin: 0, 
                                    color: '#6c757d',
                                    fontSize: 14 
                                  }}>
                                    Đơn hàng của bạn {statusInfo.label.toLowerCase()}
                                  </p>
                                </div>
                                
                                <div className="order-actions" style={{
                                  padding: '16px',
                                  display: 'flex',
                                  gap: 12,
                                  borderTop: '1px solid #e9ecef'
                                }}>
                                  <button 
                                    className="view-detail-btn" 
                                    style={{
                                      padding: '8px 16px',
                                      borderRadius: 6,
                                      border: '1px solid #6c757d',
                                      background: 'transparent',
                                      color: '#6c757d',
                                      fontSize: 14,
                                      fontWeight: 500,
                                      cursor: 'pointer',
                                      transition: 'all 0.2s'
                                    }}
                                    onClick={() => handleViewOrderDetail(order.id)}
                                  >
                                    Chi tiết
                                  </button>
                                  <button 
                                    className="track-order-btn" 
                                    style={{
                                      padding: '8px 16px',
                                      borderRadius: 6,
                                      border: '1px solid #007bff',
                                      background: '#007bff',
                                      color: 'white',
                                      fontSize: 14,
                                      fontWeight: 500,
                                      cursor: 'pointer',
                                      transition: 'all 0.2s'
                                    }}
                                    onClick={() => handleTrackOrder(order.id)}
                                  >
                                    Theo dõi đơn hàng
                                  </button>
                                  <button 
                                    className="invoice-btn" 
                                    style={{
                                      padding: '8px 16px',
                                      borderRadius: 6,
                                      border: '1px solid #28a745',
                                      background: '#28a745',
                                      color: 'white',
                                      fontSize: 14,
                                      fontWeight: 500,
                                      cursor: 'pointer',
                                      transition: 'all 0.2s'
                                    }}
                                    onClick={() => handleViewInvoice(order.id)}
                                  >
                                    Hóa đơn
                                  </button>
                                  {(order.status === 'pending' || order.status === 'confirmed') && (
                                    <button 
                                      className="cancel-order-btn" 
                                      style={{
                                        padding: '8px 16px',
                                        borderRadius: 6,
                                        border: '1px solid #dc3545',
                                        background: 'transparent',
                                        color: '#dc3545',
                                        fontSize: 14,
                                        fontWeight: 500,
                                        cursor: 'pointer',
                                        transition: 'all 0.2s'
                                      }}
                                      onClick={() => handleCancelOrder(order.id)}
                                    >
                                      Hủy đơn hàng
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  

                  {/* Quản lý mật khẩu */}
                  <div className="tab-pane fade" id="list-password" role="tabpanel" aria-labelledby="list-password-list">
                    <div className="password-section">
                      <h3>Đổi mật khẩu</h3>
                      <form onSubmit={handlePasswordSubmit}>
                        <div className="mb-3">
                          <label className="form-label" htmlFor="oldPassword">Mật khẩu hiện tại*</label>
                          <input
                            type="password"
                            className="form-control"
                            id="oldPassword"
                            value={passwordForm.oldPassword}
                            onChange={handlePasswordChange}
                            required
                          />
                        </div>
                        <div className="mb-3">
                          <label className="form-label" htmlFor="newPassword">Mật khẩu mới*</label>
                          <input
                            type="password"
                            className="form-control"
                            id="newPassword"
                            value={passwordForm.newPassword}
                            onChange={handlePasswordChange}
                            required
                          />
                        </div>
                        <div className="mb-3">
                          <label className="form-label" htmlFor="confirmPassword">Xác nhận mật khẩu mới*</label>
                          <input
                            type="password"
                            className="form-control"
                            id="confirmPassword"
                            value={passwordForm.confirmPassword}
                            onChange={handlePasswordChange}
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={passwordLoading}
                        >
                          {passwordLoading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
                        </button>
                        {passwordSuccess && <div className="text-success mt-3">{passwordSuccess}</div>}
                        {passwordError && <div className="text-danger mt-3">{passwordError}</div>}
                      </form>
                    </div>
                  </div>

                  {/* Đăng xuất */}
                  <div className="tab-pane fade" id="list-logout" role="tabpanel" aria-labelledby="list-logout-list">
                    <div className="logout-section">
                      <h3>Đăng xuất</h3>
                      <p>Bạn có muốn đăng xuất khỏi tài khoản?</p>
                      <button
                        className="btn btn-danger"
                        onClick={() => {
                          localStorage.removeItem('token');
                          localStorage.removeItem('access_token');
                          localStorage.removeItem('refresh_token');
                          window.location.href = '/';
                        }}
                      >
                        Đăng xuất
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

