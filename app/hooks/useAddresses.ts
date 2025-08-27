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

export function useAddresses() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAddresses = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get('/address');
      
      if ((response.data as any).success) {
        setAddresses((response.data as any).data || []);
      } else {
        setAddresses([]);
      }
    } catch (err: any) {
      console.error('Error fetching addresses:', err);
      setError(err.response?.data?.error || 'Không thể tải danh sách địa chỉ');
      setAddresses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  return {
    addresses,
    loading,
    error,
    refetch: fetchAddresses
  };
}
