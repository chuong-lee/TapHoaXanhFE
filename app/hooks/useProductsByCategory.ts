import { useState, useEffect } from 'react';

interface Category {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  price: number;
  discount: number;
  images: string;
  slug: string;
  description: string;
  category: Category;
  purchase: number;
}

interface UseProductsByCategoryReturn {
  products: Product[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useProductsByCategory(category: string = 'all', limit: number = 10): UseProductsByCategoryReturn {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log(`Fetching products for category: ${category}`);
      
      const url = category === 'all' 
        ? `/api/products?limit=${limit}`
        : `/api/products/by-category?category=${category}&limit=${limit}`;
      
      const response = await fetch(url);
      const data = await response.json();

      console.log('Products response:', data);

      if (data.success) {
        setProducts(data.data);
        console.log(`Products set for ${category}:`, data.data.length);
      } else {
        setError('Failed to fetch products');
        console.error('Products API error:', data);
      }
    } catch (err) {
      console.error('Error fetching products by category:', err);
      setError('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category, limit]);

  const refetch = () => {
    fetchProducts();
  };

  return {
    products,
    loading,
    error,
    refetch
  };
}
