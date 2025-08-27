import { useState, useEffect } from 'react';

interface FlashSaleProduct {
  id: number;
  name: string;
  price: number;
  discount: number;
  images: string;
  slug: string;
  description: string;
  rating: number;
  category: string;
  category_id: number;
  sold_count: number;
  current_price: number;
  old_price: number;
}

interface UseFlashSaleProductsReturn {
  products: FlashSaleProduct[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useFlashSaleProducts(limit: number = 8): UseFlashSaleProductsReturn {
  const [products, setProducts] = useState<FlashSaleProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFlashSaleProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching flash sale products...');
      const response = await fetch(`/api/products/flash-sale?limit=${limit}`);
      const data = await response.json();
      console.log('Flash sale response:', data);
      
      if (data.success) {
        setProducts(data.data);
        console.log('Flash sale products set:', data.data.length);
      } else {
        setError('Failed to fetch flash sale products');
        console.error('Flash sale API error:', data);
      }
    } catch (err) {
      console.error('Error fetching flash sale products:', err);
      setError('Failed to fetch flash sale products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlashSaleProducts();
  }, [limit]);

  const refetch = () => {
    fetchFlashSaleProducts();
  };

  return {
    products,
    loading,
    error,
    refetch
  };
}
