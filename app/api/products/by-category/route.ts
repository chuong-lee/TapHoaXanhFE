import { NextRequest, NextResponse } from 'next/server';
import { executeQuery } from '../../../lib/db';

interface Product {
  id: number;
  name: string;
  price: number;
  discount: number;
  images: string;
  slug: string;
  description: string;
  category_id: number;
  category_name: string;
  purchase: number;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const limit = parseInt(searchParams.get('limit') || '10');

    let whereClause = 'WHERE p.deletedAt IS NULL';
    let params: any[] = [];

    // Định nghĩa các category filter
    const categoryFilters = {
      'drinks': [
        'đồ uống', 'drink', 'nước', 'beverage', 'sữa', 'nước ép', 'trà', 'cà phê'
      ],
      'seafood': [
        'thực phẩm tươi sống', 'thủy hải sản', 'seafood', 'cá', 'tôm', 'cua', 'mực', 'hải sản', 'thủy sản'
      ]
    };

    if (category === 'drinks') {
      whereClause += ` AND (LOWER(p.name) LIKE ? OR LOWER(p.description) LIKE ? OR LOWER(p.name) LIKE ?)`;
      params.push('%nước%', '%nước%', '%juice%');
    } else if (category === 'seafood') {
      // Demo: lấy một số sản phẩm ngẫu nhiên cho seafood
      whereClause += ` AND p.id IN (1, 2, 3, 4, 5)`;
    }

    const query = `
      SELECT 
        p.id,
        p.name,
        p.price,
        p.discount,
        p.images,
        p.slug,
        p.description,
        p.category_id,
        c.name as category_name,
        COALESCE(p.purchase, 0) as purchase
      FROM product p
      LEFT JOIN category c ON p.category_id = c.id
      ${whereClause}
      ORDER BY p.createdAt DESC, p.id DESC
      LIMIT ?
    `;

    params.push(limit);

    const rows = await executeQuery<Product[]>(query, params);

    const products = rows.map(row => ({
      id: row.id,
      name: row.name,
      price: parseFloat(row.price.toString()),
      discount: parseFloat(row.discount.toString()),
      images: row.images || '/client/images/placeholder.png',
      slug: row.slug,
      description: row.description,
      category: {
        id: row.category_id,
        name: row.category_name
      },
      purchase: row.purchase
    }));

    return NextResponse.json({
      success: true,
      data: products,
      total: products.length,
      category: category || 'all'
    });

  } catch (error) {
    console.error('Error fetching products by category:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch products',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
