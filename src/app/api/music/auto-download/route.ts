import { NextRequest } from 'next/server';
import { runAutoDownloadCycle, cleanupOldMusic } from '@/lib/music';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    // 1. Run Background Automations
    const queuedCount = await runAutoDownloadCycle();
    
    // 2. Prevent Storage Bloat
    await cleanupOldMusic();

    return Response.json({ 
      message: 'Self-optimization and music auto-download check complete.',
      queuedCount 
    });
  } catch (error: any) {
    console.error('Auto-Download API Error:', error);
    return Response.json({ error: 'Failed to run auto-download cycle' }, { status: 500 });
  }
}
