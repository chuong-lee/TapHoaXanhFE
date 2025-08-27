import api from './axios';
import { removeAuthToken } from './authUtils';

export interface AddressDto {
  id: number;
  street: string;
  city: string;
  district: string;
  ward?: string;
  is_default: boolean;
}

export interface ProfileDto {
  id: number;
  name: string;
  phone: string;
  email: string;
  image: string;
  address?: AddressDto | null;
}

// Định nghĩa interface cho API response
interface ProfileResponse {
  success: boolean;
  user: ProfileDto;
}

export const profileService = {
  getProfile: async (): Promise<ProfileDto> => {
    const res = await api.get<ProfileResponse>('/users/profile');
    return res.data.user;
  },
  updateProfile: async (data: Partial<ProfileDto>): Promise<ProfileDto> => {
    const res = await api.put<ProfileResponse>('/users/profile', data);
    return res.data.user;
  },
  updatePassword: async (data: { oldPassword: string; newPassword: string; confirmPassword: string }) => {
    const res = await api.put('/users/password', data);
    return res.data;
  },
  logout: async () => {
    // Remove token from localStorage
    removeAuthToken();
    return { success: true };
  },
  uploadAvatar: async (file: File): Promise<{ imageUrl: string; message: string }> => {
    const formData = new FormData();
    formData.append('avatar', file);
    
    // Sử dụng Next.js API route để upload file
    const res = await fetch('/api/users/avatar', {
      method: 'POST',
      body: formData,
    });
    
    if (!res.ok) {
      throw new Error('Upload không thành công');
    }
    
    const result = await res.json();
    
    // Sau khi upload thành công, cập nhật profile với avatar mới
    if (result.imageUrl) {
      await api.put('/users', { image: result.imageUrl });
    }
    
    return result;
  },
};