import React from 'react';

export default function LogoutSection() {
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
    window.location.href = '/login';
  };

  return (
    <div className="logout-section">
      <p>Bạn có chắc chắn muốn đăng xuất?</p>
      <button 
        onClick={handleLogout}
        style={{
          padding: '12px 24px',
          borderRadius: 6,
          border: '1px solid #dc3545',
          background: '#dc3545',
          color: 'white',
          cursor: 'pointer'
        }}
      >
        Đăng xuất
      </button>
    </div>
  );
}
