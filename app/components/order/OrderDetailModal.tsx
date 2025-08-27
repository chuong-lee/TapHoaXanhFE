import React from 'react';
import { formatDate, formatPrice, getStatusDisplay } from '@/utils/formatters';

interface OrderDetailModalProps {
  order: any;
  onClose: () => void;
  onViewInvoice: (orderId: number) => void;
}

export default function OrderDetailModal({ order, onClose, onViewInvoice }: OrderDetailModalProps) {
  return (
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
        maxWidth: '600px',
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
          <h3 style={{ margin: 0 }}>Chi tiết đơn hàng #{order.id}</h3>
          <button 
            onClick={onClose}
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
          <strong>Ngày đặt:</strong> {formatDate(order.createdAt)}
        </div>
        
        <div style={{ marginBottom: '16px' }}>
          <strong>Tổng tiền:</strong> {formatPrice(order.price)}
        </div>
        
        <div style={{ marginBottom: '16px' }}>
          <strong>Phương thức thanh toán:</strong> {order.paymentMethod}
        </div>
        
        <div style={{ marginBottom: '16px' }}>
          <strong>Trạng thái:</strong> {getStatusDisplay(order.status).label}
        </div>
        
        <div style={{ marginBottom: '16px' }}>
          <strong>Ghi chú:</strong> {order.comment || 'Không có'}
        </div>
        
        <div style={{ marginBottom: '24px' }}>
          <strong>Địa chỉ giao hàng:</strong> {order.address}
        </div>
        
        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'flex-end'
        }}>
          <button 
            onClick={onClose}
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
            onClick={() => onViewInvoice(order.id)}
            style={{
              padding: '8px 16px',
              borderRadius: 6,
              border: '1px solid #007bff',
              background: '#007bff',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            Xem hóa đơn
          </button>
        </div>
      </div>
    </div>
  );
}
