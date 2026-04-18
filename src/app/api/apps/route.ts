import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import AppInfo from '@/models/AppInfo';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// GET /api/apps — Get all tracked apps with details
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get('filter'); // 'running', 'dangerous', 'all'
    const sortBy = searchParams.get('sort') || 'cpuUsage'; // 'cpuUsage', 'memoryUsage', 'storageUsage'

    const query: any = { userId: auth.userId };
    if (filter === 'running') query.isRunning = true;
    if (filter === 'dangerous') query.dangerLevel = 'dangerous';

    const apps = await AppInfo.find(query)
      .sort({ [sortBy]: -1 })
      .lean();

    // Compute aggregate stats
    const runningApps = apps.filter(a => a.isRunning);
    const totalCpu = runningApps.reduce((acc, a) => acc + a.cpuUsage, 0);
    const totalMemory = runningApps.reduce((acc, a) => acc + a.memoryUsage, 0);
    const totalStorage = apps.reduce((acc, a) => acc + a.storageUsage, 0);
    const dangerousCount = apps.filter(a => a.dangerLevel === 'dangerous').length;
    const moderateCount = apps.filter(a => a.dangerLevel === 'moderate').length;

    // Compute security score (0-100, higher is safer)
    const dangerWeight = dangerousCount * 25 + moderateCount * 10;
    const securityScore = Math.max(0, Math.min(100, 100 - dangerWeight));

    return Response.json({
      apps,
      stats: {
        totalApps: apps.length,
        runningApps: runningApps.length,
        totalCpuUsage: Math.round(totalCpu * 10) / 10,
        totalMemoryUsage: Math.round(totalMemory),
        totalStorageUsage: Math.round(totalStorage),
        dangerousApps: dangerousCount,
        moderateApps: moderateCount,
        safeApps: apps.length - dangerousCount - moderateCount,
        securityScore,
      },
    });
  } catch (error: any) {
    console.error('Apps GET error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/apps — Sync device app list
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { apps } = await req.json();

    if (!Array.isArray(apps)) {
      return Response.json({ error: 'apps must be an array' }, { status: 400 });
    }

    const results = [];
    for (const app of apps) {
      const result = await AppInfo.findOneAndUpdate(
        { userId: auth.userId, packageName: app.packageName },
        {
          userId: auth.userId,
          packageName: app.packageName,
          appName: app.appName,
          category: app.category || 'user',
          cpuUsage: app.cpuUsage || 0,
          memoryUsage: app.memoryUsage || 0,
          storageUsage: app.storageUsage || 0,
          batteryDrain: app.batteryDrain || 0,
          isRunning: app.isRunning ?? true,
          lastActive: app.lastActive || new Date(),
          dangerLevel: app.dangerLevel || 'safe',
          description: app.description || '',
        },
        { upsert: true, new: true }
      );
      results.push(result);
    }

    return Response.json({ message: 'Apps synced', count: results.length }, { status: 201 });
  } catch (error: any) {
    console.error('Apps POST error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/apps — Kill specific app
export async function PUT(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { packageName, action } = await req.json();

    if (!packageName) {
      return Response.json({ error: 'packageName is required' }, { status: 400 });
    }

    if (action === 'kill') {
      const app = await AppInfo.findOneAndUpdate(
        { userId: auth.userId, packageName },
        { isRunning: false, $inc: { timesKilled: 1 } },
        { new: true }
      );
      return Response.json({ message: `${app?.appName} killed`, app });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    console.error('Apps PUT error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/apps — Bulk kill dangerous/moderate apps
export async function DELETE(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const level = searchParams.get('level') || 'dangerous'; // 'dangerous', 'moderate', 'all-threats'

    const query: any = { userId: auth.userId, isRunning: true };
    if (level === 'dangerous') {
      query.dangerLevel = 'dangerous';
    } else if (level === 'moderate') {
      query.dangerLevel = { $in: ['dangerous', 'moderate'] };
    } else if (level === 'all-threats') {
      query.dangerLevel = { $in: ['dangerous', 'moderate'] };
    }

    // Get apps before killing to compute freed resources
    const appsToKill = await AppInfo.find(query).lean();

    const totalMemoryFreed = appsToKill.reduce((acc, a) => acc + a.memoryUsage, 0);
    const totalCpuFreed = appsToKill.reduce((acc, a) => acc + a.cpuUsage, 0);
    const totalBatteryFreed = appsToKill.reduce((acc, a) => acc + (a.batteryDrain || 0), 0);

    // Kill all matched apps
    await AppInfo.updateMany(query, {
      isRunning: false,
      $inc: { timesKilled: 1 },
    });

    return Response.json({
      message: `${appsToKill.length} apps killed`,
      appsKilled: appsToKill.map(a => ({
        appName: a.appName,
        packageName: a.packageName,
        memoryFreed: a.memoryUsage,
        cpuFreed: a.cpuUsage,
        batteryFreed: a.batteryDrain || 0,
        dangerLevel: a.dangerLevel,
      })),
      totalFreed: {
        memory: Math.round(totalMemoryFreed),
        cpu: Math.round(totalCpuFreed * 10) / 10,
        battery: Math.round(totalBatteryFreed),
        appsCount: appsToKill.length,
      },
    });
  } catch (error: any) {
    console.error('Apps DELETE error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
