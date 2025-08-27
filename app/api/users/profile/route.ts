import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { executeQuery } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 GET /users/profile - Starting request');
    // Lấy token từ header Authorization
    const authHeader = request.headers.get('authorization');
    console.log('🔍 Auth header:', authHeader ? 'Present' : 'Missing');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Token không hợp lệ' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    console.log('🔍 Token extracted:', token ? 'Present' : 'Missing');
    
    // Verify JWT token
    console.log('🔍 Verifying JWT token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key') as any;
    console.log('🔍 JWT decoded:', decoded);
    
    if (!decoded || !decoded.userId) {
      console.log('🔍 JWT verification failed - no userId');
      return NextResponse.json({ error: 'Token không hợp lệ' }, { status: 401 });
    }

    // Mock users for demo (same as login API)
    const MOCK_USERS = [
      {
        id: 1,
        name: 'Demo User',
        email: 'demo@gmail.com',
        phone: '+84123456789',
        image: '/client/images/profile.jpg',
        role: 'user'
      },
      {
        id: 2,
        name: 'Admin User',
        email: 'admin@gmail.com',
        phone: '+84987654321',
        image: '/client/images/profile.jpg',
        role: 'admin'
      }
    ];

    let user = null;

    // Try to find user in database first
    try {
      const users = await executeQuery<any[]>(`
        SELECT id, name, email, phone, image, role, createdAt, updatedAt
        FROM users 
        WHERE id = ? AND deletedAt IS NULL
      `, [decoded.userId]);

      if (users && users.length > 0) {
        user = users[0];
      }
    } catch (dbError) {
      console.log('Database query failed, using mock data:', dbError);
    }

    // Fallback to mock users if database doesn't work or user not found
    if (!user) {
      const mockUser = MOCK_USERS.find(u => u.id === decoded.userId);
      if (mockUser) {
        user = mockUser;
      }
    }

    if (!user) {
      return NextResponse.json({ error: 'Không tìm thấy user' }, { status: 404 });
    }

    // Try to get address from database (only if user exists in database)
    let defaultAddress = null;
    try {
      const addresses = await executeQuery<any[]>(`
        SELECT id, street, city, district, ward, is_default
        FROM address 
        WHERE user_id = ? AND deletedAt IS NULL
        ORDER BY is_default DESC, createdAt DESC
        LIMIT 1
      `, [decoded.userId]);
      
      if (addresses.length > 0) {
        defaultAddress = addresses[0];
        console.log('✅ Found address for user:', defaultAddress);
      } else {
        console.log('⚠️ No address found for user:', decoded.userId);
      }
    } catch (addressError) {
      console.log('Address query failed:', addressError);
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        image: user.image,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        address: defaultAddress ? {
          id: defaultAddress.id,
          street: defaultAddress.street,
          city: defaultAddress.city,
          district: defaultAddress.district,
          ward: defaultAddress.ward,
          is_default: defaultAddress.is_default
        } : null
      }
    });

  } catch (error) {
    console.error('Error in GET /users/profile:', error);
    
    if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json({ error: 'Token không hợp lệ' }, { status: 401 });
    }
    
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    // Lấy token từ header Authorization
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Token không hợp lệ' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    
    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key') as any;
    
    if (!decoded || !decoded.userId) {
      return NextResponse.json({ error: 'Token không hợp lệ' }, { status: 401 });
    }

    // Lấy dữ liệu từ request body
    const body = await request.json();
    const { name, email, phone, image } = body;

    // Validate dữ liệu
    if (!name || !email) {
      return NextResponse.json({ error: 'Tên và email là bắt buộc' }, { status: 400 });
    }

    // Kiểm tra email đã tồn tại chưa (trừ user hiện tại)
    const existingUsers = await executeQuery<any[]>(`
      SELECT id FROM users 
      WHERE email = ? AND id != ? AND deletedAt IS NULL
    `, [email, decoded.userId]);

    if (existingUsers.length > 0) {
      return NextResponse.json({ error: 'Email đã tồn tại' }, { status: 400 });
    }

    // Cập nhật thông tin user
    await executeQuery(`
      UPDATE users 
      SET name = ?, email = ?, phone = ?, image = ?, updatedAt = NOW()
      WHERE id = ?
    `, [name, email, phone || null, image || null, decoded.userId]);

    // Lấy thông tin user đã cập nhật
    const updatedUsers = await executeQuery<any[]>(`
      SELECT id, name, email, phone, image, role, createdAt, updatedAt
      FROM users 
      WHERE id = ? AND deletedAt IS NULL
    `, [decoded.userId]);

    if (updatedUsers.length === 0) {
      return NextResponse.json({ error: 'Không tìm thấy user' }, { status: 404 });
    }

    const user = updatedUsers[0];

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        image: user.image,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });

  } catch (error) {
    console.error('Error in PUT /users/profile:', error);
    
    if (error instanceof jwt.JsonWebTokenError) {
      return NextResponse.json({ error: 'Token không hợp lệ' }, { status: 401 });
    }
    
    return NextResponse.json({ error: 'Lỗi server' }, { status: 500 });
  }
}
