"use client";

import Image from "next/image";
import Link from 'next/link';
import { useState } from 'react';

export default function ContactUs() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error' | null
    message: string
  }>({ type: null, message: '' })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitStatus({ type: null, message: '' })

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        setSubmitStatus({
          type: 'success',
          message: data.message
        })
        // Reset form
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        })
      } else {
        setSubmitStatus({
          type: 'error',
          message: data.message
        })
      }
    } catch (error) {
      setSubmitStatus({
        type: 'error',
        message: 'Có lỗi xảy ra khi gửi tin nhắn. Vui lòng thử lại sau.'
      })
    } finally {
      setIsSubmitting(false)
    }
  }
  return (
    <section>
      <div className="contact-page">
        {/* Breadcrumb Section */}
        <div className="breadcrumb-section">
          <div className="container">
            <h3 className="text-center">Liên Hệ</h3>
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb mb-0">
                <li className="breadcrumb-item">
                  <Link href="/">Trang Chủ</Link>
                </li>
                <li className="breadcrumb-item active" aria-current="page">Liên Hệ</li>
              </ol>
            </nav>
          </div>
        </div>

        {/* Main content*/}
        <div className="contact-main container">
          <div className="row align-items-start">
            {/* Form*/}
            <div className="col-lg-6">
              <form className="contact-form" onSubmit={handleSubmit}>
                {/* Status Message */}
                {submitStatus.type && (
                  <div className={`alert ${submitStatus.type === 'success' ? 'alert-success' : 'alert-danger'} mb-3`} role="alert">
                    {submitStatus.message}
                  </div>
                )}

                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="firstName">
                      Họ*
                    </label>
                    <input
                      className="form-control"
                      type="text"
                      id="firstName"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      placeholder="Nhập họ của bạn"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="lastName">
                      Tên*
                    </label>
                    <input
                      className="form-control"
                      type="text"
                      id="lastName"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      placeholder="Nhập tên của bạn"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="email">
                      Email*
                    </label>
                    <input
                      className="form-control"
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="example@gmail.com"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="phone">
                      Số điện thoại*
                    </label>
                    <input
                      className="form-control"
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="0123456789"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label" htmlFor="subject">
                      Tiêu đề*
                    </label>
                    <input
                      className="form-control"
                      type="text"
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      placeholder="Nhập tiêu đề tin nhắn"
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label" htmlFor="message">
                      Nội dung tin nhắn*
                    </label>
                    <textarea
                      className="form-control"
                      id="message"
                      name="message"
                      rows={4}
                      value={formData.message}
                      onChange={handleInputChange}
                      placeholder="Nhập nội dung tin nhắn của bạn..."
                      required
                      disabled={isSubmitting}
                    />
                  </div>
                  <div className="col-12">
                    <button 
                      className="btn-send border-0" 
                      type="submit"
                      disabled={isSubmitting}
                      style={{
                        opacity: isSubmitting ? 0.7 : 1,
                        cursor: isSubmitting ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Đang gửi...
                        </>
                      ) : (
                        'Gửi tin nhắn'
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
            {/* Image*/}
            <div className="col-lg-6 d-none d-lg-block">
              <div className="contact-image">
                <img
                  className="img-fluid rounded"
                  src="/images/contact-illustration.png"
                  alt="Contact Illustration"
                />
              </div>
            </div>
          </div>
        </div>
        {/* Contact Info*/}
        <div className="contact-info container mt-5">
          <div className="row text-center">
            <div className="col-md-4">
              <div className="info-box">
                <img className="icon" src="/icons/address.svg" alt="Address" />
                <div className="info-title">Address</div>
                <div className="info-text">
                  8502 Preston Rd. Inlewood, Maine 98380
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="info-box">
                <img className="icon" src="/icons/phone.svg" alt="Phone" />
                <div className="info-title">Phone</div>
                <div className="info-text">+0123-456-789</div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="info-box">
                <img className="icon" src="/icons/email.svg" alt="Email" />
                <div className="info-title">Email</div>
                <div className="info-text">BRC@gmail.com</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
