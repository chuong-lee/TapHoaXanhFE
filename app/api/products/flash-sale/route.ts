import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '../../../lib/db';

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
}

// GET /api/products/flash-sale - Get flash sale products
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '8');
    
    // Get products with discount = 50 as flash sale products
    const rows = await executeQuery<FlashSaleProduct[]>(`
      SELECT 
        p.id,
        p.name,
        p.price,
        p.discount,
        p.images,
        p.slug,
        p.description,
        4.5 as rating,
        c.name as category,
        p.category_id as category_id,
        COALESCE(p.purchase, 0) as sold_count
      FROM product p
      LEFT JOIN category c ON p.category_id = c.id
      WHERE p.discount = 50 AND p.deletedAt IS NULL
      ORDER BY p.id DESC
      LIMIT ?
    `, [limit]);
    
    // Format product data
    const products = rows.map(row => ({
      id: row.id,
      name: row.name,
      price: parseFloat(row.price.toString()),
      discount: parseFloat(row.discount.toString()),
      images: row.images || '/client/images/placeholder.png',
      slug: row.slug,
      description: row.description,
      rating: parseFloat((row.rating || '4.5').toString()),
      category: row.category,
      category_id: row.category_id,
      sold_count: row.sold_count,
      current_price: parseFloat(row.price.toString()) * (1 - parseFloat(row.discount.toString()) / 100),
      old_price: parseFloat(row.price.toString())
    }));
    
    return NextResponse.json({
      success: true,
      data: products,
      total: products.length
    });
  } catch (error) {
    console.error('Error fetching flash sale products:', error);
    
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch flash sale products',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
