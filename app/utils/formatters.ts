export const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatPrice = (price: number) => {
  return price.toLocaleString('vi-VN') + '₫';
};

export const getStatusDisplay = (status: string) => {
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
