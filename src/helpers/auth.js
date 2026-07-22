import { cookies, headers } from 'next/headers';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'whatssapbot_super_secret_key_123';

export async function getUserFromToken() {
  const cookieStore = await cookies();
  const headersList = await headers();
  
  // 1. Try to get token from HTTP-only cookie
  let token = cookieStore.get('auth_token')?.value;

  // 2. Fallback to Bearer token in Authorization header
  if (!token) {
    const authHeader = headersList.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  }

  if (!token) return null;
  
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}
