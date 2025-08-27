import { NextRequest, NextResponse } from 'next/server'
import { executeQuery } from '@/lib/db'

interface Post {
  id: number
  title: string
  content: string
  description: string
  image: string
  category: string
  views: number
  readTime: string
  createdAt: string
  updatedAt: string
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const postId = parseInt(id)
    
    if (isNaN(postId)) {
      return NextResponse.json({
        success: false,
        message: 'Invalid post ID'
      }, { status: 400 })
    }

    // Lấy chi tiết post từ database
    const posts = await executeQuery<Post[]>(`
      SELECT 
        n.id,
        n.name as title,
        n.description as content,
        n.summary as description,
        n.images as image,
        c.name as category,
        n.views,
        '5 phút' as readTime,
        n.createdAt,
        n.updatedAt
      FROM news n
      LEFT JOIN category c ON n.category_id = c.id
      WHERE n.id = ? AND n.deletedAt IS NULL
    `, [postId])
    
    if (posts.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Post not found'
      }, { status: 404 })
    }
    
    const post = posts[0]
    
    // Tăng lượt xem
    await executeQuery(`
      UPDATE news SET views = views + 1 WHERE id = ?
    `, [postId])
    
    return NextResponse.json({
      success: true,
      data: {
        ...post,
        views: post.views + 1 // Cập nhật lượt xem ngay lập tức
      }
    })
  } catch (error) {
    console.error('Error fetching post:', error)
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch post',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}