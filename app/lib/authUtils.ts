import jwt from 'jsonwebtoken'
import { NextRequest } from 'next/server'

export interface JWTPayload {
  userId: number
  email?: string
  name?: string
  [key: string]: any
}

/**
 * Verify JWT token từ request header
 * @param request NextRequest object
 * @returns Promise<JWTPayload> - JWT payload nếu token hợp lệ
 * @throws Error nếu token không hợp lệ
 */
export async function verifyAuthToken(request: NextRequest): Promise<JWTPayload> {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Token không hợp lệ')
  }

  const token = authHeader.split(' ')[1]
  if (!token || token === 'null' || token === 'undefined') {
    throw new Error('Token không hợp lệ')
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key') as JWTPayload
    if (!decoded.userId) {
      throw new Error('Token không chứa thông tin user')
    }
    return decoded
  } catch (jwtError) {
    console.error('JWT verification failed:', jwtError)
    throw new Error('Token không hợp lệ')
  }
}

/**
 * Lấy user ID từ JWT token
 * @param request NextRequest object
 * @returns Promise<number> - User ID
 * @throws Error nếu token không hợp lệ
 */
export async function getUserIdFromToken(request: NextRequest): Promise<number> {
  const payload = await verifyAuthToken(request)
  return payload.userId
}

// Utility functions for authentication token management

export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token') || localStorage.getItem('access_token');
};

export const setAuthToken = (token: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('access_token', token);
  localStorage.setItem('token', token); // Lưu thêm với tên token để tương thích
};

export const removeAuthToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};

export const isAuthenticated = (): boolean => {
  return getAuthToken() !== null;
};

export const getAuthHeaders = (): Record<string, string> => {
  const token = getAuthToken();
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};
