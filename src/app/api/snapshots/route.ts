import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import DeviceStat from '@/models/DeviceStat';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// POST /api/snapshots — Take a detailed CPU/device snapshot
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();

    const snapshot = await DeviceStat.create({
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

    return Response.json({
      message: 'Snapshot captured successfully',
      snapshot: {
        id: snapshot._id,
        timestamp: snapshot.timestamp,
        cpu: {
          usage: snapshot.cpuUsage,
          status: snapshot.cpuUsage > 80 ? 'critical' : snapshot.cpuUsage > 50 ? 'warning' : 'normal',
        },
        memory: {
          total: snapshot.memoryTotal,
          used: snapshot.memoryUsed,
          free: snapshot.memoryFree,
          usagePercent: snapshot.memoryTotal > 0 ? Math.round((snapshot.memoryUsed / snapshot.memoryTotal) * 100) : 0,
          status: snapshot.memoryTotal > 0 && (snapshot.memoryUsed / snapshot.memoryTotal) > 0.8 ? 'critical' : 'normal',
        },
        battery: {
          level: snapshot.batteryLevel,
          charging: snapshot.batteryCharging,
          status: snapshot.batteryLevel < 20 ? 'low' : snapshot.batteryLevel < 50 ? 'medium' : 'good',
        },
        storage: {
          total: snapshot.storageTotal,
          used: snapshot.storageUsed,
          free: snapshot.storageFree,
          usagePercent: snapshot.storageTotal > 0 ? Math.round((snapshot.storageUsed / snapshot.storageTotal) * 100) : 0,
        },
        device: {
          model: snapshot.deviceModel,
          os: snapshot.osVersion,
          runningApps: snapshot.appCount,
        },
        performanceScore: snapshot.performanceScore,
        performanceGrade: snapshot.performanceScore >= 90 ? 'A+' : snapshot.performanceScore >= 80 ? 'A' : snapshot.performanceScore >= 70 ? 'B' : snapshot.performanceScore >= 60 ? 'C' : snapshot.performanceScore >= 50 ? 'D' : 'F',
        recommendations: generateRecommendations(snapshot),
      },
    }, { status: 201 });
  } catch (error: any) {
    console.error('Snapshot POST error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function generateRecommendations(snapshot: any): string[] {
  const recs: string[] = [];
  if (snapshot.cpuUsage > 70) recs.push('High CPU usage detected. Close background apps to improve performance.');
  if (snapshot.memoryTotal > 0 && (snapshot.memoryUsed / snapshot.memoryTotal) > 0.75) recs.push('Memory is running low. Consider closing unused apps.');
  if (snapshot.batteryLevel < 30) recs.push('Battery is low. Enable power saving mode.');
  if (snapshot.storageTotal > 0 && (snapshot.storageUsed / snapshot.storageTotal) > 0.85) recs.push('Storage is almost full. Delete unused files or apps.');
  if (snapshot.appCount > 15) recs.push(`${snapshot.appCount} apps running. Kill unnecessary apps for better performance.`);
  if (recs.length === 0) recs.push('Your device is performing well! No immediate action needed.');
  return recs;
}

// GET /api/snapshots — Get snapshot history with comparison
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '20');

    const snapshots = await DeviceStat.find({ userId: auth.userId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();

    // Compare latest with previous
    let comparison = null;
    if (snapshots.length >= 2) {
      const latest = snapshots[0];
      const previous = snapshots[1];
      comparison = {
        cpuChange: Math.round((latest.cpuUsage - previous.cpuUsage) * 10) / 10,
        memoryChange: Math.round(latest.memoryUsed - previous.memoryUsed),
        batteryChange: Math.round(latest.batteryLevel - previous.batteryLevel),
        scoreChange: Math.round(latest.performanceScore - previous.performanceScore),
        improved: latest.performanceScore > previous.performanceScore,
      };
    }

    return Response.json({ snapshots, comparison, total: snapshots.length });
  } catch (error: any) {
    console.error('Snapshot GET error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
