import 'dotenv/config'
import { NextRequest, NextResponse } from 'next/server'
import { executeQuery, getConnection } from '@/lib/db'
import { getUserIdFromToken } from '@/lib/authUtils'

// PUT /api/order/[id]/cancel - Hủy đơn hàng
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const connection = await getConnection()
  
  try {
    const { id } = await params
    const orderId = parseInt(id)
    
    // Lấy user ID từ JWT token
    let userId: number
    try {
      userId = await getUserIdFromToken(request)
    } catch (error) {
      return NextResponse.json(
        { success: false, message: error instanceof Error ? error.message : 'Token không hợp lệ' },
        { status: 401 }
      )
    }

    await connection.beginTransaction()

    // Kiểm tra đơn hàng có thuộc về user này không
    const orderCheck = await executeQuery<any[]>(`
      SELECT id, status, userId FROM \`order\` WHERE id = ?
    `, [orderId])

    if (orderCheck.length === 0) {
      await connection.rollback()
      return NextResponse.json(
        { success: false, message: 'Đơn hàng không tồn tại' },
        { status: 404 }
      )
    }

    const order = orderCheck[0]
    if (order.userId !== userId) {
      await connection.rollback()
      return NextResponse.json(
        { success: false, message: 'Bạn không có quyền hủy đơn hàng này' },
        { status: 403 }
      )
    }

    // Kiểm tra trạng thái đơn hàng có thể hủy không
    if (order.status !== 'pending' && order.status !== 'confirmed') {
      await connection.rollback()
      return NextResponse.json(
        { success: false, message: 'Đơn hàng không thể hủy ở trạng thái hiện tại' },
        { status: 400 }
      )
    }

    // Cập nhật trạng thái đơn hàng thành cancelled
    await connection.execute(`
      UPDATE \`order\` 
      SET 
        status = 'cancelled',
        updatedAt = CURRENT_TIMESTAMP(6)
      WHERE id = ?
    `, [orderId])

    await connection.commit()

    return NextResponse.json({
      success: true,
      message: 'Hủy đơn hàng thành công'
    })

  } catch (error) {
    await connection.rollback()
    console.error('Lỗi khi hủy đơn hàng:', error)
    return NextResponse.json(
      { success: false, message: 'Lỗi khi hủy đơn hàng' },
      { status: 500 }
    )
  } finally {
    connection.release()
  }
}
