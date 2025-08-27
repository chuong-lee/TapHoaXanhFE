import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'
import jwt from 'jsonwebtoken'

// POST /api/wishlist/sync - Đồng bộ nhiều sản phẩm từ localStorage lên server
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { productIds } = body
    
    if (!productIds || !Array.isArray(productIds) || productIds.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Thiếu danh sách sản phẩm'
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
    const results = {
      success: 0,
      alreadyExists: 0,
      failed: 0,
      errors: [] as string[]
    }

    // Thêm từng sản phẩm vào wishlist
    for (const productId of productIds) {
      try {
        // Kiểm tra sản phẩm có tồn tại không
        const productCheck = await executeQuery<any[]>(`
          SELECT id FROM product WHERE id = ? AND deletedAt IS NULL
        `, [productId])
        
        if (productCheck.length === 0) {
          results.failed++
          results.errors.push(`Sản phẩm ID ${productId} không tồn tại`)
          continue
        }

        // Kiểm tra đã có trong yêu thích chưa
        const existingWishlist = await executeQuery<any[]>(`
          SELECT id FROM wishlist 
          WHERE user_id = ? AND product_id = ? AND deletedAt IS NULL
          LIMIT 1
        `, [userId, productId])

        if (existingWishlist.length > 0) {
          results.alreadyExists++
          continue
        }

        // Thêm vào yêu thích
        await executeQuery<any>(`
          INSERT INTO wishlist (
            user_id,
            product_id,
            createdAt,
            updatedAt
          ) VALUES (?, ?, NOW(), NOW())
        `, [userId, productId])

        results.success++
        console.log(`✅ Synced product ${productId} to favorites for user ${userId}`)

      } catch (error) {
        console.error(`Error syncing product ${productId}:`, error)
        results.failed++
        results.errors.push(`Lỗi khi đồng bộ sản phẩm ID ${productId}`)
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Đồng bộ hoàn tất',
      data: {
        total: productIds.length,
        ...results
      }
    })

  } catch (error) {
    console.error('Error syncing wishlist:', error)
    return NextResponse.json({
      success: false,
      message: 'Lỗi khi đồng bộ wishlist',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
