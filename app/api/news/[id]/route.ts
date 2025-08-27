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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const newsId = parseInt(id)
    
    console.log('🔄 Fetching news with ID:', newsId)
    
    if (isNaN(newsId)) {
      return NextResponse.json({
        success: false,
        message: 'Invalid news ID'
      }, { status: 400 })
    }

    // Lấy chi tiết tin tức từ database
    const news = await executeQuery<NewsItem[]>(`
      SELECT 
        n.*,
        c.name as category_name
      FROM news n
      LEFT JOIN category c ON n.category_id = c.id
      WHERE n.id = ? AND n.deletedAt IS NULL
    `, [newsId])

    if (news.length === 0) {
      console.log('❌ News not found for ID:', newsId)
      return NextResponse.json({
        success: false,
        message: 'News not found'
      }, { status: 404 })
    }

    const newsItem = news[0]
    console.log('✅ Found news:', newsItem.name)

    // Tăng lượt xem
    await executeQuery(`
      UPDATE news SET views = views + 1 WHERE id = ?
    `, [newsId])

    // Format dữ liệu trả về
    const formattedNews = {
      ...newsItem,
      views: newsItem.views + 1, // Cập nhật lượt xem ngay lập tức
      category: newsItem.category_id ? {
        id: newsItem.category_id,
        name: (newsItem as any).category_name || 'Không phân loại'
      } : undefined
    }

    return NextResponse.json({
      success: true,
      data: formattedNews
    })
  } catch (error) {
    console.error('❌ Error fetching news:', error)
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch news',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

// PUT /api/news/[id] - Cập nhật tin tức
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const newsId = parseInt(id)
    const body = await request.json()
    const { name, summary, images, description, category_id, type } = body

    if (isNaN(newsId)) {
      return NextResponse.json(
        { success: false, message: 'ID tin tức không hợp lệ' },
        { status: 400 }
      )
    }

    // Kiểm tra tin tức có tồn tại không
    const existingNews = await executeQuery<NewsItem[]>(`
      SELECT * FROM news WHERE id = ? AND deletedAt IS NULL
    `, [newsId])

    if (existingNews.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Không tìm thấy tin tức' },
        { status: 404 }
      )
    }

    // Cập nhật tin tức
    await executeQuery(`
      UPDATE news SET 
        name = ?,
        summary = ?,
        images = ?,
        description = ?,
        category_id = ?,
        type = ?,
        updatedAt = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [name, summary, images, description, category_id, type, newsId])

    // Lấy tin tức đã cập nhật
    const updatedNews = await executeQuery<NewsItem[]>(`
      SELECT 
        n.*,
        c.name as category_name
      FROM news n
      LEFT JOIN category c ON n.category_id = c.id
      WHERE n.id = ?
    `, [newsId])

    return NextResponse.json({
      success: true,
      message: 'Cập nhật tin tức thành công',
      data: {
        ...updatedNews[0],
        category: updatedNews[0].category_id ? {
          id: updatedNews[0].category_id,
          name: (updatedNews[0] as any).category_name || 'Không phân loại'
        } : undefined
      }
    })

  } catch (error) {
    console.error('Lỗi khi cập nhật tin tức:', error)
    return NextResponse.json(
      { success: false, message: 'Lỗi khi cập nhật tin tức' },
      { status: 500 }
    )
  }
}

// DELETE /api/news/[id] - Xóa tin tức (soft delete)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const newsId = parseInt(id)

    if (isNaN(newsId)) {
      return NextResponse.json(
        { success: false, message: 'ID tin tức không hợp lệ' },
        { status: 400 }
      )
    }

    // Kiểm tra tin tức có tồn tại không
    const existingNews = await executeQuery<NewsItem[]>(`
      SELECT * FROM news WHERE id = ? AND deletedAt IS NULL
    `, [newsId])

    if (existingNews.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Không tìm thấy tin tức' },
        { status: 404 }
      )
    }

    // Soft delete
    await executeQuery(`
      UPDATE news SET deletedAt = CURRENT_TIMESTAMP WHERE id = ?
    `, [newsId])

    return NextResponse.json({
      success: true,
      message: 'Xóa tin tức thành công'
    })

  } catch (error) {
    console.error('Lỗi khi xóa tin tức:', error)
    return NextResponse.json(
      { success: false, message: 'Lỗi khi xóa tin tức' },
      { status: 500 }
    )
  }
}
