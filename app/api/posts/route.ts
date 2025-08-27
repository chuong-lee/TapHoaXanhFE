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

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const category = searchParams.get('category')
    
    // Build WHERE clause
    let whereClause = 'WHERE n.deletedAt IS NULL'
    const params: (string | number)[] = []

    if (category) {
      whereClause += ' AND c.name LIKE ?'
      params.push(`%${category}%`)
    }

    // Query posts từ database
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
      ${whereClause}
      ORDER BY n.createdAt DESC
      LIMIT ?
    `, [...params, limit])

    return NextResponse.json({
      success: true,
      data: posts,
      total: posts.length
    })
  } catch (error) {
    console.error('Error fetching posts:', error)
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch posts',
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}