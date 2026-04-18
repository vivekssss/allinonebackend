import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import UserPreference from '@/models/UserPreference';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// GET /api/user-preferences — Get user settings
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    let prefs = await UserPreference.findOne({ userId: auth.userId }).lean();

    // Create defaults if not found
    if (!prefs) {
      prefs = await UserPreference.create({ userId: auth.userId });
    }

    return Response.json({ preferences: prefs });
  } catch (error: any) {
    console.error('User preferences GET error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/user-preferences — Update user settings
export async function PUT(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();

    const allowedFields = [
      'autoBoostEnabled',
      'autoBoostSchedule',
      'theme',
      'notificationsEnabled',
      'boostOnLowMemory',
      'lowMemoryThreshold',
      'cameraQuality',
      'videoQuality',
      'musicRepeatMode',
      'musicShuffleEnabled',
    ];

    const updateData: any = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field];
      }
    }

    const prefs = await UserPreference.findOneAndUpdate(
      { userId: auth.userId },
      updateData,
      { new: true, upsert: true }
    );

    return Response.json({ message: 'Preferences updated', preferences: prefs });
  } catch (error: any) {
    console.error('User preferences PUT error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
