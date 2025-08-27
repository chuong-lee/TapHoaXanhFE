'use client'

import { useRef, FormEvent, Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import api from '@/lib/axios'
import Link from 'next/link'

function ResetPasswordFormContent() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  
  const passwordRef = useRef<HTMLInputElement>(null)
  const confirmPasswordRef = useRef<HTMLInputElement>(null)
  
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    const password = passwordRef.current?.value || ''
    const confirmPassword = confirmPasswordRef.current?.value || ''

    // Validation
    if (!token) {
      setError('Token không hợp lệ hoặc đã hết hạn')
      setIsLoading(false)
      return
    }

    if (password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự')
      setIsLoading(false)
      return
    }

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp')
      setIsLoading(false)
      return
    }

    try {
      await api.post('/auth/reset-password', {
        token,
        password
      })

      setSuccess('Đặt lại mật khẩu thành công! Bạn sẽ được chuyển đến trang đăng nhập.')
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        router.push('/login')
      }, 3000)
    } catch (err) {
      const error = err as Error & { response?: { data?: { message?: string } } }
      console.error('Reset password error:', error)
      setError(error.response?.data?.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="text-center">
        <div className="alert alert-danger" role="alert">
          <i className="fas fa-exclamation-triangle me-2"></i>
          Token không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu link đặt lại mật khẩu mới.
        </div>
        <Link href="/forgot-password" className="btn btn-primary">
          Yêu cầu link mới
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto col-md-8 col-lg-6 col-12">
      <div className="mb-4">
        <label className="form-label fw-semibold">Mật khẩu mới</label>
        <div className="input-group">
          <input
            type={showPassword ? 'text' : 'password'}
            className="form-control form-control-lg"
            ref={passwordRef}
            placeholder="Nhập mật khẩu mới"
            required
            disabled={isLoading}
          />
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => setShowPassword(!showPassword)}
            disabled={isLoading}
          >
            <i className={`fas fa-${showPassword ? 'eye-slash' : 'eye'}`}></i>
          </button>
        </div>
        <div className="form-text">
          Mật khẩu phải có ít nhất 6 ký tự
        </div>
      </div>

      <div className="mb-4">
        <label className="form-label fw-semibold">Xác nhận mật khẩu</label>
        <div className="input-group">
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            className="form-control form-control-lg"
            ref={confirmPasswordRef}
            placeholder="Nhập lại mật khẩu mới"
            required
            disabled={isLoading}
          />
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            disabled={isLoading}
          >
            <i className={`fas fa-${showConfirmPassword ? 'eye-slash' : 'eye'}`}></i>
          </button>
        </div>
      </div>
      
      {isLoading ? (
        <button type="button" className="btn btn-primary w-100 btn-lg" disabled>
          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
          Đang xử lý...
        </button>
      ) : (
        <button type="submit" className="btn btn-primary w-100 btn-lg">
          Đặt lại mật khẩu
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

export default function ResetPasswordForm() {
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
      <ResetPasswordFormContent />
    </Suspense>
  )
}
