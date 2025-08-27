import React from 'react';
import Image from 'next/image';

interface ProfileFormProps {
  form: {
    name: string;
    phone: string;
    email: string;
    image: string;
  };
  loading: boolean;
  success: string | null;
  error: string | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function ProfileForm({ form, loading, success, error, onChange, onSubmit }: ProfileFormProps) {
  return (
    <div className="profile-section">
      <div className="profile-header d-flex align-items-center mb-4">
        <div className="profile-image position-relative">
          <Image 
            className="rounded-circle" 
            src={form.image || '/client/images/profile.jpg'} 
            alt="Profile Image" 
            width={100} 
            height={100} 
          />
          <div className="edit-icon"><i className="fas fa-edit"></i></div>
        </div>
      </div>
      <form className="profile-form" id="profile-form" onSubmit={onSubmit}>
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label" htmlFor="name">Họ và tên*</label>
            <input 
              className="form-control" 
              id="name" 
              type="text" 
              value={form.name} 
              onChange={onChange} 
              required 
            />
          </div>
          <div className="col-md-6 mb-3">
            <label className="form-label" htmlFor="phone">Số điện thoại*</label>
            <input 
              className="form-control" 
              id="phone" 
              type="tel" 
              value={form.phone} 
              onChange={onChange} 
              required 
            />
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label" htmlFor="email">Email*</label>
          <input 
            className="form-control" 
            id="email" 
            type="email" 
            value={form.email} 
            onChange={onChange} 
            required 
          />
        </div>
        <button 
          className="update-profile-btn add-card-btn" 
          type="submit" 
          disabled={loading}
        >
          {loading ? 'Đang cập nhật...' : 'Cập nhật thông tin'}
        </button>
        {success && <div className="text-success mt-3">{success}</div>}
        {error && <div className="text-danger mt-3">{error}</div>}
      </form>
    </div>
  );
}
