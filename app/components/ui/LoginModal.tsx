'use client';

import { useState } from 'react';
import Link from 'next/link';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
  onLoginClick?: () => void;
}

export default function LoginModal({ isOpen, onClose, message = 'Bạn cần đăng nhập để thực hiện chức năng này', onLoginClick }: LoginModalProps) {
  const [isClosing, setIsClosing] = useState(false);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 200);
  };

  if (!isOpen) return null;

  return (
    <div 
      className={`modal fade ${isOpen ? 'show' : ''}`} 
      style={{ 
        display: isOpen ? 'block' : 'none',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 1050
      }}
      onClick={handleClose}
    >
      <div 
        className={`modal-dialog modal-dialog-centered ${isClosing ? 'modal-closing' : ''}`}
        style={{
          transform: isClosing ? 'scale(0.9)' : 'scale(1)',
          transition: 'transform 0.2s ease-out'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content" style={{
          borderRadius: '16px',
          border: 'none',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)'
        }}>
          <div className="modal-header" style={{
            borderBottom: '1px solid #e0fbe2',
            padding: '24px 24px 16px 24px'
          }}>
            <h5 className="modal-title fw-bold" style={{ color: '#22c55e' }}>
              🔐 Yêu cầu đăng nhập
            </h5>
            <button 
              type="button" 
              className="btn-close" 
              onClick={handleClose}
              style={{ fontSize: '1.2rem' }}
            >
              ×
            </button>
          </div>
          
          <div className="modal-body" style={{ padding: '24px' }}>
            <div className="text-center mb-4">
              <div style={{ fontSize: '3rem', marginBottom: '16px' }}>💚</div>
              <p style={{ 
                color: '#666', 
                fontSize: '16px', 
                lineHeight: '1.6',
                marginBottom: '24px'
              }}>
                {message}
              </p>
            </div>
            
            <div style={{ display: 'flex', gap: '12px' }}>
              <Link 
                href="/login" 
                className="btn flex-fill"
                style={{
                  background: '#22c55e',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px 24px',
                  fontWeight: '600',
                  textDecoration: 'none',
                  textAlign: 'center'
                }}
                onClick={() => {
                  handleClose();
                  if (onLoginClick) onLoginClick();
                }}
              >
                Đăng nhập
              </Link>
              
              <Link 
                href="/register" 
                className="btn flex-fill"
                style={{
                  background: 'transparent',
                  color: '#22c55e',
                  border: '2px solid #22c55e',
                  borderRadius: '8px',
                  padding: '12px 24px',
                  fontWeight: '600',
                  textDecoration: 'none',
                  textAlign: 'center'
                }}
                onClick={handleClose}
              >
                Đăng ký
              </Link>
            </div>
          </div>
          
          <div className="modal-footer" style={{
            borderTop: '1px solid #e0fbe2',
            padding: '16px 24px 24px 24px',
            justifyContent: 'center'
          }}>
            <button 
              type="button" 
              className="btn btn-link"
              onClick={handleClose}
              style={{
                color: '#666',
                textDecoration: 'none',
                border: 'none',
                background: 'none'
              }}
            >
              Để sau
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
