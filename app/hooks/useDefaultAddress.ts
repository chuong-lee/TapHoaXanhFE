import { useState, useEffect } from 'react';
import api from '@/lib/axios';

interface Address {
  id: number;
  street: string;
  city: string;
  district: string;
  ward: string;
  is_default: boolean;
  user_id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export function useDefaultAddress() {
  const [address, setAddress] = useState<Address | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDefaultAddress = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get<ApiResponse<Address>>('/address/default');
      
      if (response.data.success && response.data.data) {
        setAddress(response.data.data);
      } else {
        setAddress(null);
      }
    } catch (err: any) {
      console.error('Error fetching default address:', err);
      setError(err.response?.data?.error || err.message || 'Không thể tải địa chỉ mặc định');
      setAddress(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDefaultAddress();
  }, []);

  return {
    address,
    loading,
    error,
    refetch: fetchDefaultAddress
  };
}
