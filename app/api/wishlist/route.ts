import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'
import jwt from 'jsonwebtoken'

// GET /api/wishlist - Lấy danh sách sản phẩm yêu thích hoặc kiểm tra trạng thái
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')
    
    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({
        success: false,
        message: 'Token không hợp lệ'
      }, { status: 401 })
    }

    const token = authHeader.split(' ')[1]
    
    // Verify JWT token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key') as any;
    } catch (jwtError) {
      return NextResponse.json({
        success: false,
        message: 'Token không hợp lệ hoặc đã hết hạn'
      }, { status: 401 })
    }

    const userId = decoded.userId

    // Nếu có productId, kiểm tra trạng thái yêu thích
    if (productId) {
      const wishlist = await executeQuery<any[]>(`
        SELECT id FROM wishlist 
        WHERE user_id = ? AND product_id = ? AND deletedAt IS NULL
        LIMIT 1
      `, [userId, productId])

      const isFavorite = wishlist.length > 0

      return NextResponse.json({
        success: true,
        isFavorite,
        data: {
          productId: parseInt(productId),
          userId
        }
      })
    }

    // Nếu không có productId, lấy toàn bộ danh sách yêu thích
    const wishlistItems = await executeQuery<any[]>(`
      SELECT 
        w.id,
        w.createdAt,
        p.id as product_id,
        p.name,
        p.price,
        p.discount,
        p.images,
        p.slug
      FROM wishlist w
      JOIN product p ON w.product_id = p.id
      WHERE w.user_id = ? AND w.deletedAt IS NULL AND p.deletedAt IS NULL
      ORDER BY w.createdAt DESC
    `, [userId])

    return NextResponse.json({
      success: true,
      data: wishlistItems.map(item => ({
        id: item.id,
        createdAt: item.createdAt,
        product: {
          id: item.product_id,
          name: item.name,
          price: item.price,
          discount: item.discount,
          images: item.images,
          slug: item.slug
        }
      }))
    })

  } catch (error) {
    console.error('Error fetching wishlist:', error)
    return NextResponse.json({
      success: false,
      message: 'Lỗi khi tải danh sách yêu thích',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

// POST /api/wishlist - Thêm sản phẩm vào yêu thích
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { productId } = body
    
    if (!productId) {
      return NextResponse.json({
        success: false,
        message: 'Thiếu productId'
      }, { status: 400 })
    }

    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({
        success: false,
        message: 'Token không hợp lệ'
      }, { status: 401 })
    }

    const token = authHeader.split(' ')[1]
    
    // Verify JWT token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key') as any;
    } catch (jwtError) {
      return NextResponse.json({
        success: false,
        message: 'Token không hợp lệ hoặc đã hết hạn'
      }, { status: 401 })
    }

    const userId = decoded.userId

    // Kiểm tra sản phẩm có tồn tại không
    const productCheck = await executeQuery<any[]>(`
      SELECT id FROM product WHERE id = ? AND deletedAt IS NULL
    `, [productId])
    
    if (productCheck.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Sản phẩm không tồn tại'
      }, { status: 404 })
    }

    // Kiểm tra đã có trong yêu thích chưa
    const existingWishlist = await executeQuery<any[]>(`
      SELECT id FROM wishlist 
      WHERE user_id = ? AND product_id = ? AND deletedAt IS NULL
      LIMIT 1
    `, [userId, productId])

    if (existingWishlist.length > 0) {
      return NextResponse.json({
        success: false,
        message: 'Sản phẩm đã có trong danh sách yêu thích'
      }, { status: 400 })
    }

    // Thêm vào yêu thích
    const insertResult = await executeQuery<any>(`
      INSERT INTO wishlist (
        user_id,
        product_id,
        createdAt,
        updatedAt
      ) VALUES (?, ?, NOW(), NOW())
    `, [userId, productId])

    console.log(`❤️ Added product ${productId} to favorites for user ${userId}`)

    return NextResponse.json({
      success: true,
      message: 'Đã thêm vào danh sách yêu thích',
      data: {
        favoriteId: insertResult.insertId,
        productId,
        userId
      }
    })

  } catch (error) {
    console.error('Error adding to favorites:', error)
    return NextResponse.json({
      success: false,
      message: 'Lỗi khi thêm vào yêu thích',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

// DELETE /api/wishlist - Xóa sản phẩm khỏi yêu thích
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')
    
    if (!productId) {
      return NextResponse.json({
        success: false,
        message: 'Thiếu productId'
      }, { status: 400 })
    }

    // Get token from Authorization header
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({
        success: false,
        message: 'Token không hợp lệ'
      }, { status: 401 })
    }

    const token = authHeader.split(' ')[1]
    
    // Verify JWT token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key') as any;
    } catch (jwtError) {
      return NextResponse.json({
        success: false,
        message: 'Token không hợp lệ hoặc đã hết hạn'
      }, { status: 401 })
    }

    const userId = decoded.userId

    // Xóa khỏi yêu thích (soft delete)
    const deleteResult = await executeQuery<any>(`
      UPDATE wishlist 
      SET deletedAt = NOW() 
      WHERE user_id = ? AND product_id = ? AND deletedAt IS NULL
    `, [userId, productId])

    if (deleteResult.affectedRows === 0) {
      return NextResponse.json({
        success: false,
        message: 'Sản phẩm không có trong danh sách yêu thích'
      }, { status: 404 })
    }

    console.log(`💔 Removed product ${productId} from favorites for user ${userId}`)

    return NextResponse.json({
      success: true,
      message: 'Đã xóa khỏi danh sách yêu thích',
      data: {
        productId: parseInt(productId),
        userId
      }
    })

  } catch (error) {
    console.error('Error removing from favorites:', error)
    return NextResponse.json({
      success: false,
      message: 'Lỗi khi xóa khỏi yêu thích',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
