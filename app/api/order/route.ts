import 'dotenv/config'
import { NextRequest, NextResponse } from 'next/server'
import { executeQuery, getConnection } from '@/lib/db'
import { getUserIdFromToken } from '@/lib/authUtils'

// Interface cho dữ liệu đơn hàng
interface OrderRow {
  id: number
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  total_price: number
  order_code: string
  status: string
  payment: string
  userId: number
  note: string
  street?: string
  city?: string
  district?: string
}

interface OrderItemRow {
  id: number
  quantity: number
  unit_price: number
  product_id: number
  order_id: number
  productVariant_id?: number
  product_name?: string
  product_image?: string
}

interface CreateOrderRequest {
  items: Array<{
    product: number
    quantity: number
    unit_price: number
  }>
  totalPrice: number
  comment?: string
  paymentMethod: string
}

// GET /api/order - Lấy danh sách đơn hàng của user đang đăng nhập
export async function GET(request: NextRequest) {
  try {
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

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit

    // Build WHERE clause - Bắt buộc lọc theo user ID
    let whereClause = 'WHERE o.userId = ?'
    const params: (string | number)[] = [userId]

    if (status) {
      whereClause += ' AND o.status = ?'
      params.push(status)
    }

    // Query đơn hàng với địa chỉ
    const orders = await executeQuery<OrderRow[]>(`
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
        a.district
      FROM \`order\` o
      LEFT JOIN address a ON o.userId = a.user_id AND a.is_default = 1
      ${whereClause}
      ORDER BY o.createdAt DESC
      LIMIT ? OFFSET ?
    `, [...params, limit, offset])

    // Lấy tổng số đơn hàng
    const countResult = await executeQuery<{ total: number }[]>(`
      SELECT COUNT(*) as total
      FROM \`order\` o
      ${whereClause}
    `, params)

    const total = countResult[0]?.total || 0

    // Lấy chi tiết sản phẩm cho mỗi đơn hàng
    const ordersWithItems = await Promise.all(
      orders.map(async (order: OrderRow) => {
        const items = await executeQuery<OrderItemRow[]>(`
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
        `, [order.id])

        return {
          ...order,
          items
        }
      })
    )

    return NextResponse.json({
      success: true,
      data: ordersWithItems,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error) {
    console.error('Lỗi khi lấy danh sách đơn hàng:', error)
    return NextResponse.json(
      { success: false, message: 'Lỗi khi lấy danh sách đơn hàng' },
      { status: 500 }
    )
  }
}

// POST /api/order - Tạo đơn hàng mới
export async function POST(request: NextRequest) {
  const connection = await getConnection()
  
  try {
    await connection.beginTransaction()

    // Lấy user ID từ JWT token
    let userId: number
    try {
      userId = await getUserIdFromToken(request)
    } catch (error) {
      console.log('JWT verification failed, using default userId:', error)
      userId = 1 // Fallback to default user ID
    }

    const body: CreateOrderRequest = await request.json()
    const { items, totalPrice, comment, paymentMethod } = body

    // Tạo mã đơn hàng
    const orderCode = `ORDER${Date.now()}${Math.floor(Math.random() * 1000)}`

    // Tạo đơn hàng
    const orderResult = await connection.execute(`
      INSERT INTO \`order\` (
        total_price, 
        note, 
        order_code, 
        status, 
        payment, 
        userId
      ) VALUES (?, ?, ?, ?, ?, ?)
    `, [totalPrice, comment || '', orderCode, 'pending', paymentMethod, userId])

    const orderId = (orderResult[0] as any).insertId

    // Thêm các sản phẩm vào đơn hàng
    for (const item of items) {
      await connection.execute(`
        INSERT INTO order_item (
          quantity, 
          unit_price, 
          product_id, 
          order_id, 
          productVariant_id
        ) VALUES (?, ?, ?, ?, ?)
      `, [item.quantity, item.unit_price, item.product, orderId, null])
    }

    await connection.commit()

    // Lấy thông tin đơn hàng vừa tạo
    const newOrder = await executeQuery<OrderRow[]>(`
      SELECT * FROM \`order\` WHERE id = ?
    `, [orderId])

    const orderItems = await executeQuery<OrderItemRow[]>(`
      SELECT 
        oi.*,
        p.name as product_name,
        p.images as product_image
      FROM order_item oi
      LEFT JOIN product p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [orderId])

    return NextResponse.json({
      success: true,
      message: 'Tạo đơn hàng thành công',
      data: {
        ...newOrder[0],
        items: orderItems
      }
    })

  } catch (error) {
    await connection.rollback()
    console.error('Lỗi khi tạo đơn hàng:', error)
    return NextResponse.json(
      { success: false, message: 'Lỗi khi tạo đơn hàng' },
      { status: 500 }
    )
  } finally {
    connection.release()
  }
}

// PUT /api/order - Cập nhật đơn hàng
export async function PUT(request: NextRequest) {
  const connection = await getConnection()
  
  try {
    await connection.beginTransaction()

    const body = await request.json()
    const { id, status, payment } = body

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Thiếu ID đơn hàng' },
        { status: 400 }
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
    `, [status, payment, id])

    await connection.commit()

    // Lấy thông tin đơn hàng đã cập nhật
    const updatedOrder = await executeQuery<OrderRow[]>(`
      SELECT * FROM \`order\` WHERE id = ?
    `, [id])

    return NextResponse.json({
      success: true,
      message: 'Cập nhật đơn hàng thành công',
      data: updatedOrder[0]
    })

  } catch (error) {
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

// DELETE /api/order - Xóa đơn hàng
export async function DELETE(request: NextRequest) {
  const connection = await getConnection()
  
  try {
    await connection.beginTransaction()

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Thiếu ID đơn hàng' },
        { status: 400 }
      )
    }

    // Xóa các sản phẩm trong đơn hàng
    await connection.execute(`
      DELETE FROM order_item WHERE order_id = ?
    `, [id])

    // Xóa đơn hàng
    await connection.execute(`
      DELETE FROM \`order\` WHERE id = ?
    `, [id])

    await connection.commit()

    return NextResponse.json({
      success: true,
      message: 'Xóa đơn hàng thành công'
    })

  } catch (error) {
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
