'use client'

import React from 'react'
import Link from 'next/link'
import { formatDate, formatPrice, getStatusDisplay } from '@/utils/formatters'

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

interface OrderListProps {
  orders: Order[];
  loading: boolean;
  onViewDetail: (orderId: number) => void;
  onTrackOrder: (orderId: number) => void;
  onViewInvoice: (orderId: number) => void;
  onCancelOrder: (orderId: number) => void;
  onRefresh: () => void;
}

export default function OrderList({ 
  orders, 
  loading, 
  onViewDetail, 
  onTrackOrder, 
  onViewInvoice, 
  onCancelOrder, 
  onRefresh 
}: OrderListProps) {
  if (loading) {
    return (
      <div className="orders-section">
        <h3>Đơn hàng của tôi</h3>
        <div className="text-center py-4">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="orders-section">
        <h3>Đơn hàng của tôi</h3>
        <div className="text-center py-4">
          <p>Bạn chưa có đơn hàng nào</p>
          <Link href="/" className="btn btn-primary">
            Mua sắm ngay
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-section">
      <h3>Đơn hàng của tôi</h3>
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
                  onClick={() => onViewDetail(order.id)}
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
                  onClick={() => onTrackOrder(order.id)}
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
                  onClick={() => onViewInvoice(order.id)}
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
                    onClick={() => onCancelOrder(order.id)}
                  >
                    Hủy đơn hàng
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
} 