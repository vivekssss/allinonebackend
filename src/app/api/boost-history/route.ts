import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import BoostHistory from '@/models/BoostHistory';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// POST /api/boost-history — Log a boost action
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();

    const boost = await BoostHistory.create({
      userId: auth.userId,
      beforeStats: body.beforeStats || {},
      afterStats: body.afterStats || {},
      appsKilled: body.appsKilled || [],
      memoryFreed: body.memoryFreed || 0,
      boostType: body.boostType || 'manual',
    });

    return Response.json(
      { message: 'Boost logged successfully', boost },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Boost history POST error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/boost-history — Get boost history
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '20');

    const boosts = await BoostHistory.find({ userId: auth.userId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();

    // Summary stats
    const totalBoosts = await BoostHistory.countDocuments({ userId: auth.userId });
    const totalMemoryFreed = boosts.reduce((acc, b) => acc + (b.memoryFreed || 0), 0);
    const totalAppsKilled = boosts.reduce((acc, b) => acc + (b.appsKilled?.length || 0), 0);

    return Response.json({
      boosts,
      summary: {
        totalBoosts,
        totalMemoryFreed,
        totalAppsKilled,
      },
    });
  } catch (error: any) {
    console.error('Boost history GET error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
