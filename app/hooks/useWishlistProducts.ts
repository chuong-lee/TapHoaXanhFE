import { useState, useEffect } from 'react'
import { useLocalWishlist } from './useLocalWishlist'

interface Product {
  id: number
  name: string
  price: number
  discount: number
  images: string
  slug: string
  description?: string
  category?: {
    id: number
    name: string
  }
}

export const useWishlistProducts = () => {
  const { wishlist } = useLocalWishlist()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchWishlistProducts = async () => {
      if (wishlist.length === 0) {
        setProducts([])
        return
      }

      try {
        setLoading(true)
        setError(null)

        // Fetch tất cả sản phẩm và lọc theo wishlist
        const response = await fetch('/api/products?limit=1000')
        const result = await response.json()

        let allProducts: Product[] = []
        if (Array.isArray(result)) {
          allProducts = result
        } else if (result && result.data && Array.isArray(result.data)) {
          allProducts = result.data
        }

        // Lọc sản phẩm theo wishlist
        const wishlistProducts = allProducts.filter(product => 
          wishlist.includes(product.id)
        )

        setProducts(wishlistProducts)
      } catch (error) {
        console.error('Error fetching wishlist products:', error)
        setError('Lỗi khi tải thông tin sản phẩm')
      } finally {
        setLoading(false)
      }
    }

    fetchWishlistProducts()
  }, [wishlist])

  return {
    products,
    loading,
    error
  }
}
