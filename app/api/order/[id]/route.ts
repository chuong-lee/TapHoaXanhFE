import 'dotenv/config'
import { NextRequest, NextResponse } from 'next/server'
import { executeQuery, getConnection } from '@/lib/db'
import { getUserIdFromToken } from '@/lib/authUtils'

// GET /api/order/[id] - Lấy chi tiết đơn hàng theo ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const orderId = id
    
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
    
    // Lấy thông tin đơn hàng với địa chỉ
    const orderResult = await executeQuery<any[]>(`
      SELECT 
        o.id,
        o.createdAt,
        o.updatedAt,
        o.deletedAt,
        o.total_price,
        o.order_code,
        o.status,
        o.payment,
        o.userId,
        o.note,
        a.street,
        a.city,
        a.district,
        u.name as user_name,
        u.email as user_email
      FROM \`order\` o
      LEFT JOIN address a ON o.userId = a.user_id AND a.is_default = 1
      LEFT JOIN user u ON o.userId = u.id
      WHERE o.id = ? AND o.userId = ?
    `, [orderId, userId])

    if (orderResult.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Đơn hàng không tồn tại hoặc bạn không có quyền truy cập' },
        { status: 404 }
      )
    }

    const order = orderResult[0]

    // Lấy chi tiết sản phẩm trong đơn hàng
    const itemsResult = await executeQuery<any[]>(`
      SELECT 
        oi.id,
        oi.quantity,
        oi.unit_price,
        oi.product_id,
        oi.order_id,
        oi.productVariant_id,
        p.name as product_name,
        p.images as product_image
      FROM order_item oi
      LEFT JOIN product p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [orderId])

    // Map dữ liệu để phù hợp với frontend
    const mappedOrder = {
      id: order.id,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      total_price: order.total_price,
      order_code: order.order_code,
      status: order.status,
      payment: order.payment,
      note: order.note,
      street: order.street,
      city: order.city,
      district: order.district,
      user: {
        name: order.user_name,
        email: order.user_email
      },
      items: itemsResult.map(item => ({
        id: item.id,
        name: item.product_name,
        price: item.unit_price,
        quantity: item.quantity,
        images: item.product_image
      }))
    }
    
    return NextResponse.json({
      success: true,
      data: mappedOrder
    })
  } catch (error: any) {
    console.error('Lỗi khi lấy chi tiết đơn hàng:', error)
    return NextResponse.json(
      { success: false, message: 'Lỗi khi lấy chi tiết đơn hàng' },
      { status: 500 }
    )
  }
}

// PUT /api/order/[id] - Cập nhật đơn hàng theo ID
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const connection = await getConnection()
  
  try {
    const { id } = await params
    const orderId = id
    const body = await request.json()
    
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
        { success: false, message: 'Bạn không có quyền cập nhật đơn hàng này' },
        { status: 403 }
      )
    }

    // Cập nhật đơn hàng
    await connection.execute(`
      UPDATE \`order\` 
      SET 
        status = ?,
        payment = ?,
        updatedAt = CURRENT_TIMESTAMP(6)
      WHERE id = ?
    `, [body.status || order.status, body.payment || order.payment, orderId])

    await connection.commit()

    // Lấy thông tin đơn hàng đã cập nhật
    const updatedOrder = await executeQuery<any[]>(`
      SELECT * FROM \`order\` WHERE id = ?
    `, [orderId])

    return NextResponse.json({
      success: true,
      message: 'Cập nhật đơn hàng thành công',
      data: updatedOrder[0]
    })

  } catch (error: any) {
    await connection.rollback()
    console.error('Lỗi khi cập nhật đơn hàng:', error)
    return NextResponse.json(
      { success: false, message: 'Lỗi khi cập nhật đơn hàng' },
      { status: 500 }
    )
  } finally {
    connection.release()
  }
}

// DELETE /api/order/[id] - Xóa đơn hàng theo ID
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const connection = await getConnection()
  
  try {
    const { id } = await params
    const orderId = id
    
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
        { success: false, message: 'Bạn không có quyền xóa đơn hàng này' },
        { status: 403 }
      )
    }

    // Xóa các sản phẩm trong đơn hàng
    await connection.execute(`
      DELETE FROM order_item WHERE order_id = ?
    `, [orderId])

    // Xóa đơn hàng
    await connection.execute(`
      DELETE FROM \`order\` WHERE id = ?
    `, [orderId])

    await connection.commit()

    return NextResponse.json({
      success: true,
      message: 'Xóa đơn hàng thành công'
    })

  } catch (error: any) {
    await connection.rollback()
    console.error('Lỗi khi xóa đơn hàng:', error)
    return NextResponse.json(
      { success: false, message: 'Lỗi khi xóa đơn hàng' },
      { status: 500 }
    )
  } finally {
    connection.release()
  }
}
