"use client";

import React, { useState, useEffect } from 'react';

const Footer = () => {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Hiển thị button khi scroll xuống 300px
      if (window.scrollY > 300) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <>
      <footer style={{
        background: "#fff",
        borderTop: "1px solid #eee",
        padding: "32px 0 16px 0",
        marginTop: 40
      }}>
        <div className="container">
      <div className="row" style={{ marginBottom: 24 }}>
        <div className="col-md-4 mb-3">
          <h6 className="fw-bold mb-2">GIỚI THIỆU TẠP HÓA XANH</h6>
          <div style={{ fontSize: 15, color: "#444" }}>
            Tạp Hóa Xanh là hệ thống siêu thị trực tuyến chuyên cung cấp các mặt hàng tạp hóa thiết yếu, thực phẩm hữu cơ và các sản phẩm gia đình chất lượng cao. Chúng tôi cam kết mang đến cho khách hàng những sản phẩm an toàn, giá cả hợp lý và dịch vụ giao hàng nhanh chóng, thuận tiện.<br />
            <span style={{ display: "block", margin: "8px 0" }}> Văn phòng: 123 Nguyễn Thị Minh Khai, Quận 12 , TP.HCM</span>
            <span>MST: 1234567890</span><br />
            <span>📞 028 38 20 27 28</span><br />
            <span>✉️ support@taphoaxanh.com</span>
          </div>
        </div>
        <div className="col-md-2 mb-3">
          <h6 className="fw-bold mb-2">THÔNG TIN</h6>
          <ul className="list-unstyled" style={{ fontSize: 15, color: "#444" }}>
            <li>GIỚI THIỆU</li>
            <li>SẢN PHẨM MỚI</li>
            <li>CHÍNH SÁCH BẢO MẬT</li>
            <li>ĐIỀU KHOẢN DỊCH VỤ</li>
            <li>TIN TỨC</li>
          </ul>
        </div>
        <div className="col-md-3 mb-3">
          <h6 className="fw-bold mb-2">DỊCH VỤ</h6>
          <ul className="list-unstyled" style={{ fontSize: 15, color: "#444" }}>
            <li>HƯỚNG DẪN MUA HÀNG</li>
            <li>VẬN CHUYỂN & GIAO HÀNG</li>
            <li>THẺ THÀNH VIÊN</li>
            <li>PHIẾU QUÀ TẶNG</li>
            <li>QUÀ TẶNG KHI MUA SẮM</li>
          </ul>
        </div>
        <div className="col-md-3 mb-3">
          <h6 className="fw-bold mb-2">LIÊN HỆ</h6>
          <ul className="list-unstyled" style={{ fontSize: 15, color: "#444" }}>
            <li>LIÊN HỆ CHÚNG TÔI</li>
            <li>HỖ TRỢ KHÁCH HÀNG</li>
            <li>CÁC CÂU HỎI THƯỜNG GẶP</li>
          </ul>
        </div>
      </div>
      <div className="d-flex justify-content-center align-items-center" style={{ fontSize: 14, color: "#888" }}>
        <span>© Bản quyền thuộc về Tạp Hóa Xanh</span>
        
      </div>
    </div>
      </footer>
      
      {/* Back to Top Button */}
      <button 
        className={`back-to-top ${showBackToTop ? 'show' : ''}`}
        onClick={scrollToTop}
        style={{
          position: 'fixed',
          bottom: '120px',
          right: '30px',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          backgroundColor: '#28a745',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '18px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          transition: 'all 0.3s ease',
          opacity: showBackToTop ? 1 : 0,
          visibility: showBackToTop ? 'visible' : 'hidden',
          transform: showBackToTop ? 'translateY(0)' : 'translateY(20px)',
          zIndex: 1000
        }}
        onMouseEnter={(e) => {
          const target = e.target as HTMLButtonElement;
          target.style.backgroundColor = '#218838';
          target.style.transform = 'translateY(-2px)';
        }}
        onMouseLeave={(e) => {
          const target = e.target as HTMLButtonElement;
          target.style.backgroundColor = '#28a745';
          target.style.transform = 'translateY(0)';
        }}
      >
        <i className="fas fa-chevron-up"></i>
      </button>
    </>
  );
};

export default Footer;
