import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'

interface NewsItem {
  id: number
  name: string
  summary: string
  images: string
  description: string
  views: number
  likes: number
  comments_count: number
  author_id: number
  category_id: number
  type: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
  category?: {
    id: number
    name: string
  }
}

// GET /api/news - Lấy danh sách tin tức
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('category_id')
    const type = searchParams.get('type')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const offset = (page - 1) * limit

    // Build WHERE clause
    let whereClause = 'WHERE n.deletedAt IS NULL'
    const params: (string | number)[] = []

    if (categoryId) {
      whereClause += ' AND n.category_id = ?'
      params.push(parseInt(categoryId))
    }

    if (type) {
      whereClause += ' AND n.type = ?'
      params.push(type)
    }

    // Query tin tức với thông tin category
    const news = await executeQuery<NewsItem[]>(`
      SELECT 
        n.id,
        n.name,
        n.summary,
        n.images,
        n.description,
        n.views,
        n.likes,
        n.comments_count,
        n.author_id,
        n.category_id,
        n.type,
        n.createdAt,
        n.updatedAt,
        n.deletedAt,
        c.id as category_id,
        c.name as category_name
      FROM news n
      LEFT JOIN category c ON n.category_id = c.id
      ${whereClause}
      ORDER BY n.createdAt DESC
      LIMIT ? OFFSET ?
    `, [...params, limit, offset])

    // Đếm tổng số tin tức
    const countResult = await executeQuery<[{ total: number }]>(`
      SELECT COUNT(*) as total
      FROM news n
      ${whereClause}
    `, params)

    const total = countResult[0]?.total || 0

    // Map lại dữ liệu để bao gồm thông tin category
    const mappedNews = news.map(item => ({
      ...item,
      category: item.category_id ? {
        id: item.category_id,
        name: (item as any).category_name || 'Không phân loại'
      } : undefined
    }))

    return NextResponse.json({
      success: true,
      data: mappedNews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })

  } catch (error) {
    console.error('Lỗi khi lấy danh sách tin tức:', error)
    return NextResponse.json(
      { success: false, message: 'Lỗi khi lấy danh sách tin tức' },
      { status: 500 }
    )
  }
}

// POST /api/news - Tạo tin tức mới
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, summary, images, description, category_id, type } = body

    // Validate required fields
    if (!name || !summary || !description) {
      return NextResponse.json(
        { success: false, message: 'Thiếu thông tin bắt buộc' },
        { status: 400 }
      )
    }

    // Insert tin tức mới
    const result = await executeQuery<any[]>(`
      INSERT INTO news (
        name, 
        summary, 
        images, 
        description, 
        views, 
        likes, 
        comments_count, 
        author_id, 
        category_id, 
        type
      ) VALUES (?, ?, ?, ?, 0, 0, 0, 1, ?, ?)
    `, [name, summary, images || '', description, category_id || 1, type || 'article'])

    const newsId = (result[0] as any).insertId

    // Lấy tin tức vừa tạo
    const newNews = await executeQuery<NewsItem[]>(`
      SELECT 
        n.*,
        c.name as category_name
      FROM news n
      LEFT JOIN category c ON n.category_id = c.id
      WHERE n.id = ?
    `, [newsId])

    return NextResponse.json({
      success: true,
      message: 'Tạo tin tức thành công',
      data: {
        ...newNews[0],
        category: newNews[0].category_id ? {
          id: newNews[0].category_id,
          name: (newNews[0] as any).category_name || 'Không phân loại'
        } : undefined
      }
    })

  } catch (error) {
    console.error('Lỗi khi tạo tin tức:', error)
    return NextResponse.json(
      { success: false, message: 'Lỗi khi tạo tin tức' },
      { status: 500 }
    )
  }
}
