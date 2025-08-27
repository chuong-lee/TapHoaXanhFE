import React from 'react';

interface PasswordFormProps {
  form: {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  };
  loading: boolean;
  success: string | null;
  error: string | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function PasswordForm({ form, loading, success, error, onChange, onSubmit }: PasswordFormProps) {
  return (
    <div className="change-password">
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label htmlFor="oldPassword">Mật khẩu hiện tại</label>
          <span className="required">*</span>
          <input 
            id="oldPassword" 
            type="password" 
            placeholder="Nhập mật khẩu hiện tại" 
            value={form.oldPassword} 
            onChange={onChange} 
            required 
          />
        </div>
        <div className="form-group">
          <label htmlFor="newPassword">Mật khẩu mới</label>
          <span className="required">*</span>
          <input 
            id="newPassword" 
            type="password" 
            placeholder="Nhập mật khẩu mới" 
            value={form.newPassword} 
            onChange={onChange} 
            required 
          />
        </div>
        <div className="form-group">
          <label htmlFor="confirmPassword">Xác nhận mật khẩu mới</label>
          <span className="required">*</span>
          <input 
            id="confirmPassword" 
            type="password" 
            placeholder="Nhập lại mật khẩu mới" 
            value={form.confirmPassword} 
            onChange={onChange} 
            required 
          />
        </div>
        <button 
          className="update-password-btn" 
          type="submit"
          disabled={loading}
        >
          {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
        </button>
        {success && <div className="text-success mt-3">{success}</div>}
        {error && <div className="text-danger mt-3">{error}</div>}
      </form>
    </div>
  );
}
