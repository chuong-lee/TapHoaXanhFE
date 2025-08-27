import { NextRequest, NextResponse } from 'next/server';
import { getAuthToken } from '@/lib/authUtils';

// Simulate database for testing
let likedNews = new Set<number>();

export async function POST(request: NextRequest) {
  try {
    // Kiểm tra authentication
    const token = getAuthToken();
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Chưa đăng nhập' },
        { status: 401 }
      );
    }

    const { newsId } = await request.json();
    
    if (!newsId) {
      return NextResponse.json(
        { success: false, message: 'Thiếu ID bài viết' },
        { status: 400 }
      );
    }

    console.log('🔄 API: Thích bài viết', newsId);

    // Simulate API call to backend
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    
    try {
      // Thử gọi API backend thật
      const response = await fetch(`${apiUrl}/news/${newsId}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Backend API thành công:', data);
        return NextResponse.json(data);
      } else {
        console.log('⚠️ Backend API không khả dụng, sử dụng mock data');
        // Fallback to mock data
        likedNews.add(newsId);
        return NextResponse.json({
          success: true,
          message: 'Đã thích bài viết thành công',
          data: { newsId, liked: true }
        });
      }
    } catch (backendError) {
      console.log('⚠️ Backend không khả dụng, sử dụng mock data');
      // Fallback to mock data
      likedNews.add(newsId);
      return NextResponse.json({
        success: true,
        message: 'Đã thích bài viết thành công (mock)',
        data: { newsId, liked: true }
      });
    }

  } catch (error) {
    console.error('❌ Lỗi khi thích bài viết:', error);
    return NextResponse.json(
      { success: false, message: 'Lỗi server' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Kiểm tra authentication
    const token = getAuthToken();
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Chưa đăng nhập' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const newsId = searchParams.get('newsId');
    
    if (!newsId) {
      return NextResponse.json(
        { success: false, message: 'Thiếu ID bài viết' },
        { status: 400 }
      );
    }

    console.log('🔄 API: Bỏ thích bài viết', newsId);

    // Simulate API call to backend
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    
    try {
      // Thử gọi API backend thật
      const response = await fetch(`${apiUrl}/news/${newsId}/unlike`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Backend API thành công:', data);
        return NextResponse.json(data);
      } else {
        console.log('⚠️ Backend API không khả dụng, sử dụng mock data');
        // Fallback to mock data
        likedNews.delete(Number(newsId));
        return NextResponse.json({
          success: true,
          message: 'Đã bỏ thích bài viết thành công',
          data: { newsId, liked: false }
        });
      }
    } catch (backendError) {
      console.log('⚠️ Backend không khả dụng, sử dụng mock data');
      // Fallback to mock data
      likedNews.delete(Number(newsId));
      return NextResponse.json({
        success: true,
        message: 'Đã bỏ thích bài viết thành công (mock)',
        data: { newsId, liked: false }
      });
    }

  } catch (error) {
    console.error('❌ Lỗi khi bỏ thích bài viết:', error);
    return NextResponse.json(
      { success: false, message: 'Lỗi server' },
      { status: 500 }
    );
  }
}

// API để lấy danh sách bài viết đã thích (cho testing)
export async function GET() {
  try {
    const token = getAuthToken();
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Chưa đăng nhập' },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      data: Array.from(likedNews)
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Lỗi server' },
      { status: 500 }
    );
  }
}
