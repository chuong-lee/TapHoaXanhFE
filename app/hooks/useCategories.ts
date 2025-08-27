import { useState, useEffect } from 'react';
import api from '@/lib/axios';

interface Category {
  id: number;
  name: string;
  description?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}

export function useCategoriesQuery(enabled: boolean = true) {
  const [data, setData] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const fetchCategories = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await api.get('/categories');
        
        if ((response.data as any).success) {
          setData((response.data as any).data || []);
        } else {
          setData([]);
        }
      } catch (err: any) {
        console.error('Error fetching categories:', err);
        setError(err.response?.data?.error || 'Không thể tải danh mục');
        setData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, [enabled]);

  return {
    data,
    isLoading,
    error
  };
}
