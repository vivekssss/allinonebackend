import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import DeepClean from '@/models/DeepClean';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// POST /api/deep-clean — Submit deep clean results
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();

    const record = await DeepClean.create({
      userId: auth.userId,
      status: body.status || 'completed',
      totalScannedFiles: body.totalScannedFiles || 0,
      duplicateFilesCount: body.duplicateFilesCount || 0,
      duplicateFilesSizeMB: body.duplicateFilesSizeMB || 0,
      cacheJunkSizeMB: body.cacheJunkSizeMB || 0,
      largeFilesCount: body.largeFilesCount || 0,
      largeFilesSizeMB: body.largeFilesSizeMB || 0,
      obsoleteApkSizeMB: body.obsoleteApkSizeMB || 0,
      totalSpaceFreedMB: body.totalSpaceFreedMB || 0,
    });

    return Response.json({ message: 'Deep clean recorded', record }, { status: 201 });
  } catch (error: any) {
    console.error('DeepClean POST error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/deep-clean — Get historical deep clean data
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const history = await DeepClean.find({ userId: auth.userId })
      .sort({ timestamp: -1 })
      .limit(10)
      .lean();

    // Summary of total freed space
    const totalFreedLifetime = history.reduce((acc, rec) => acc + (rec.totalSpaceFreedMB || 0), 0);

    return Response.json({
      history,
      latest: history[0] || null,
      totalFreedLifetime,
    });
  } catch (error: any) {
    console.error('DeepClean GET error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
