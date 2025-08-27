import { useState, useEffect } from 'react';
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

export const useOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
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

  const handleCancelOrder = async (orderId: number) => {
    if (!confirm('Bạn có chắc chắn muốn hủy đơn hàng này?')) {
      return;
    }
    
    try {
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

  const handleViewOrderDetail = async (orderId: number) => {
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (!token) {
        alert('Vui lòng đăng nhập để xem chi tiết đơn hàng');
        return null;
      }

      const response = await api.get(`/order/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if ((response.data as any).success) {
        return (response.data as any).data;
      }
      return null;
    } catch (error: any) {
      alert('Không thể tải chi tiết đơn hàng');
      return null;
    }
  };

  const handleViewInvoice = (orderId: number) => {
    window.open(`/invoice/${orderId}`, '_blank');
  };

  const handleTrackOrder = (orderId: number) => {
    window.open(`/track-order/${orderId}`, '_blank');
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return {
    orders,
    ordersLoading,
    fetchOrders,
    handleCancelOrder,
    handleViewOrderDetail,
    handleViewInvoice,
    handleTrackOrder
  };
};
