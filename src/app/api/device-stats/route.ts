import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import DeviceStat from '@/models/DeviceStat';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// POST /api/device-stats — Save a device performance snapshot
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();

    const stat = await DeviceStat.create({
      userId: auth.userId,
      cpuUsage: body.cpuUsage || 0,
      memoryTotal: body.memoryTotal || 0,
      memoryUsed: body.memoryUsed || 0,
      memoryFree: body.memoryFree || 0,
      batteryLevel: body.batteryLevel || 0,
      batteryCharging: body.batteryCharging || false,
      storageTotal: body.storageTotal || 0,
      storageUsed: body.storageUsed || 0,
      storageFree: body.storageFree || 0,
      deviceModel: body.deviceModel || '',
      osVersion: body.osVersion || '',
      appCount: body.appCount || 0,
      performanceScore: body.performanceScore || 0,
    });

    return Response.json(
      { message: 'Device stats saved', stat },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Device stats POST error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/device-stats — Retrieve performance history
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const days = parseInt(searchParams.get('days') || '7');

    const dateThreshold = new Date();
    dateThreshold.setDate(dateThreshold.getDate() - days);

    const stats = await DeviceStat.find({
      userId: auth.userId,
      timestamp: { $gte: dateThreshold },
    })
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();

    // Calculate averages
    const avgStats = stats.length > 0
      ? {
          avgCpuUsage: stats.reduce((a, b) => a + b.cpuUsage, 0) / stats.length,
          avgMemoryUsed: stats.reduce((a, b) => a + b.memoryUsed, 0) / stats.length,
          avgPerformanceScore: stats.reduce((a, b) => a + b.performanceScore, 0) / stats.length,
          avgBatteryLevel: stats.reduce((a, b) => a + b.batteryLevel, 0) / stats.length,
          totalSnapshots: stats.length,
        }
      : null;

    return Response.json({ stats, averages: avgStats });
  } catch (error: any) {
    console.error('Device stats GET error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
