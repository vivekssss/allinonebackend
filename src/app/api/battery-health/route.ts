import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import BatteryHealth from '@/models/BatteryHealth';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// POST /api/battery-health — Save battery health data
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();

    const record = await BatteryHealth.create({
      userId: auth.userId,
      batteryLevel: body.batteryLevel ?? 0,
      batteryHealth: body.batteryHealth || 'good',
      cycleCount: body.cycleCount ?? 0,
      cyclesRemaining: body.cyclesRemaining ?? 600,
      temperature: body.temperature ?? 25,
      voltage: body.voltage ?? 3.8,
      estimatedLifespanMonths: body.estimatedLifespanMonths ?? 24,
      chargingSpeed: body.chargingSpeed || 'normal',
      lastFullCharge: body.lastFullCharge || new Date(),
      degradationPercent: body.degradationPercent ?? 0,
      capacityMah: body.capacityMah ?? 4000,
      designCapacityMah: body.designCapacityMah ?? 5000,
      chargingWatts: body.chargingWatts ?? 0,
      isCharging: body.isCharging ?? false,
      powerSource: body.powerSource || 'battery',
      screenOnTime: body.screenOnTime ?? 0,
      estimatedTimeRemaining: body.estimatedTimeRemaining ?? 0,
    });

    return Response.json({ message: 'Battery health saved', record }, { status: 201 });
  } catch (error: any) {
    console.error('BatteryHealth POST error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/battery-health — Get battery health history & lifespan estimate
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '30');
    const days = parseInt(searchParams.get('days') || '30');

    const since = new Date();
    since.setDate(since.getDate() - days);

    const records = await BatteryHealth.find({
      userId: auth.userId,
      timestamp: { $gte: since },
    })
      .sort({ timestamp: -1 })
      .limit(limit)
      .lean();

    // Get latest record for current status
    const latest = records[0] || null;

    // Calculate trends
    const oldest = records[records.length - 1];
    const degradationTrend = oldest && latest
      ? {
          startDegradation: oldest.degradationPercent || 0,
          currentDegradation: latest.degradationPercent || 0,
          changeOverPeriod: (latest.degradationPercent || 0) - (oldest.degradationPercent || 0),
        }
      : null;

    // Estimate device lifespan
    const avgDegradation = records.length > 0
      ? records.reduce((acc, r) => acc + (r.degradationPercent || 0), 0) / records.length
      : 0;

    const lifespan = {
      estimatedTotalMonths: latest?.estimatedLifespanMonths || 24,
      monthsUsed: latest?.cycleCount ? Math.round(latest.cycleCount / 30) : 0,
      monthsRemaining: latest
        ? Math.max(0, (latest.estimatedLifespanMonths || 24) - Math.round((latest.cycleCount || 0) / 30))
        : 24,
      healthGrade: avgDegradation < 10 ? 'A+' : avgDegradation < 20 ? 'A' : avgDegradation < 35 ? 'B' : avgDegradation < 50 ? 'C' : 'D',
    };

    return Response.json({
      current: latest,
      history: records,
      degradationTrend,
      lifespan,
    });
  } catch (error: any) {
    console.error('BatteryHealth GET error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
