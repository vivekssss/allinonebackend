import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import OptimizationAction from '@/models/OptimizationAction';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// POST /api/optimization — Run an optimization action
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();

    const action = await OptimizationAction.create({
      userId: auth.userId,
      actionType: body.actionType || 'full_optimization',
      status: body.status || 'completed',
      appsKilled: body.appsKilled || [],
      beforeStats: body.beforeStats || {},
      afterStats: body.afterStats || {},
      totalMemoryFreed: body.totalMemoryFreed || 0,
      totalCpuFreed: body.totalCpuFreed || 0,
      cacheCleared: body.cacheCleared || 0,
      duration: body.duration || 0,
    });

    return Response.json({ message: 'Optimization logged', action }, { status: 201 });
  } catch (error: any) {
    console.error('Optimization POST error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/optimization — Get optimization history
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const type = searchParams.get('type');

    const query: any = { userId: auth.userId };
    if (type) query.actionType = type;

    const actions = await OptimizationAction.find(query)
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();

    // Lifetime stats
    const allActions = await OptimizationAction.find({ userId: auth.userId }).lean();
    const lifetimeStats = {
      totalOptimizations: allActions.length,
      totalMemoryFreed: allActions.reduce((acc, a) => acc + (a.totalMemoryFreed || 0), 0),
      totalCpuFreed: allActions.reduce((acc, a) => acc + (a.totalCpuFreed || 0), 0),
      totalCacheCleared: allActions.reduce((acc, a) => acc + (a.cacheCleared || 0), 0),
      totalAppsKilled: allActions.reduce((acc, a) => acc + (a.appsKilled?.length || 0), 0),
      avgScoreImprovement: allActions.length > 0
        ? allActions.reduce((acc, a) =>
            acc + ((a.afterStats?.performanceScore || 0) - (a.beforeStats?.performanceScore || 0)), 0
          ) / allActions.length
        : 0,
    };

    return Response.json({ actions, lifetimeStats });
  } catch (error: any) {
    console.error('Optimization GET error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
