'use client'

import { useRef, FormEvent, Suspense } from 'react'
import { useForgotPassword } from '../hooks/useForgotPassword'

function ForgotPasswordFormContent() {
  const { forgotPassword, isLoading, error, success } = useForgotPassword()
  const emailRef = useRef<HTMLInputElement>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const email = emailRef.current?.value || '';

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return;
    }

    const result = await forgotPassword(email);
    
    if (result.success && emailRef.current) {
      emailRef.current.value = '';
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto col-md-8 col-lg-6 col-12">
      <div className="mb-4">
        <label className="form-label fw-semibold">Email</label>
        <input
          type="email"
          className="form-control form-control-lg"
          ref={emailRef}
          placeholder="Nhập email của bạn"
          required
          disabled={isLoading}
        />
        <div className="form-text">
          Chúng tôi sẽ gửi link đặt lại mật khẩu đến email này
        </div>
      </div>
      
      {isLoading ? (
        <button type="button" className="btn btn-primary w-100 btn-lg" disabled>
          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
          Đang gửi...
        </button>
      ) : (
        <button type="submit" className="btn btn-primary w-100 btn-lg">
          Gửi email đặt lại mật khẩu
        </button>
      )}
      
      {error && (
        <div className="alert alert-danger mt-3" role="alert">
          <i className="fas fa-exclamation-triangle me-2"></i>
          {error}
        </div>
      )}
      
      {success && (
        <div className="alert alert-success mt-3" role="alert">
          <i className="fas fa-check-circle me-2"></i>
          {success}
        </div>
      )}
    </form>
  )
}

export default function ForgotPasswordForm() {
  return (
    <Suspense fallback={
      <div className="mx-auto col-md-8 col-lg-6 col-12">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Đang tải...</p>
        </div>
      </div>
    }>
      <ForgotPasswordFormContent />
    </Suspense>
  );
}
