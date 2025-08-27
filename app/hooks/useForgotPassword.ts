import { useState } from 'react'
import api from '@/lib/axios'

interface ForgotPasswordResponse {
  success: boolean
  message: string
}

export const useForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const forgotPassword = async (email: string): Promise<ForgotPasswordResponse> => {
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await api.post('/auth/forgot-password', { email })
      
      setSuccess('Email đặt lại mật khẩu đã được gửi. Vui lòng kiểm tra hộp thư của bạn.')
      
      return {
        success: true,
        message: 'Email đặt lại mật khẩu đã được gửi thành công'
      }
    } catch (err) {
      const error = err as Error & { response?: { data?: { message?: string } } }
      const errorMessage = error.response?.data?.message || 'Có lỗi xảy ra. Vui lòng thử lại sau.'
      
      setError(errorMessage)
      
      return {
        success: false,
        message: errorMessage
      }
    } finally {
      setIsLoading(false)
    }
  }

  const resetState = () => {
    setError('')
    setSuccess('')
    setIsLoading(false)
  }

  return {
    forgotPassword,
    isLoading,
    error,
    success,
    resetState
  }
}
