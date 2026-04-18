import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// POST /api/auth/logout — Invalidate token (client-side token removal)
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    // In a JWT-based system, logout is handled client-side by removing the token
    // For enhanced security, we could maintain a blacklist, but for now:
    return Response.json({
      message: 'Logged out successfully',
      instructions: 'Remove the token from client storage',
    });
  } catch (error: any) {
    console.error('Logout error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
