import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import DownloadTask from '@/models/DownloadTask';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// POST /api/downloads — Queue a new download
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();

    // 🎥 YouTube Logic
    const url = body.url || '';
    const isYouTube = url.includes('youtube.com') || url.includes('youtu.be');
    let fileType = body.fileType || 'other';
    let meta = {
      title: body.title || 'Download',
      thumbnail: body.thumbnail || '',
      duration: body.duration || 0,
      fileSize: body.fileSize || 0,
    };

    if (isYouTube) {
      try {
        const { YTSearcher } = require('ytdlp-nodejs'); // Dynamic import for safety
        const videoInfo = await new YTSearcher().getVideoInfo(body.url);
        if (videoInfo) {
          meta.title = videoInfo.title || meta.title;
          meta.thumbnail = videoInfo.thumbnail || meta.thumbnail;
          meta.duration = videoInfo.duration || meta.duration;
          fileType = 'video';
        }
      } catch (err) {
        console.warn('YouTube Metadata Fetch Failed:', err);
      }
    }

    const task = await DownloadTask.create({
      userId: auth.userId,
      url: body.url,
      title: meta.title,
      filename: meta.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() + (fileType === 'audio' ? '.mp3' : '.mp4'),
      fileType,
      fileSize: meta.fileSize,
      status: 'queued',
      progress: 0,
      thumbnail: meta.thumbnail,
      duration: meta.duration,
    });

    return Response.json({ message: 'Download queued', task }, { status: 201 });
  } catch (error: any) {
    console.error('Downloads POST error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/downloads — Get download history
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const status = searchParams.get('status');

    const query: any = { userId: auth.userId };
    if (status) query.status = status;

    const tasks = await DownloadTask.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    // Stats
    const allTasks = await DownloadTask.find({ userId: auth.userId }).lean();
    const stats = {
      total: allTasks.length,
      completed: allTasks.filter(t => t.status === 'completed').length,
      queued: allTasks.filter(t => t.status === 'queued').length,
      downloading: allTasks.filter(t => t.status === 'downloading').length,
      failed: allTasks.filter(t => t.status === 'failed').length,
      totalSizeBytes: allTasks.reduce((acc, t) => acc + (t.fileSize || 0), 0),
    };

    return Response.json({ tasks, stats });
  } catch (error: any) {
    console.error('Downloads GET error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/downloads — Update download progress/status
export async function PUT(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();

    if (!body.id) {
      return Response.json({ error: 'id is required' }, { status: 400 });
    }

    const update: any = {};
    if (body.status) update.status = body.status;
    if (body.progress !== undefined) update.progress = body.progress;
    if (body.fileSize) update.fileSize = body.fileSize;
    if (body.title) update.title = body.title;
    if (body.status === 'completed') update.downloadedAt = new Date();
    if (body.errorMessage) update.errorMessage = body.errorMessage;

    const task = await DownloadTask.findOneAndUpdate(
      { _id: body.id, userId: auth.userId },
      update,
      { new: true }
    );

    if (!task) {
      return Response.json({ error: 'Download not found' }, { status: 404 });
    }

    return Response.json({ message: 'Download updated', task });
  } catch (error: any) {
    console.error('Downloads PUT error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/downloads — Remove a download entry
export async function DELETE(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return Response.json({ error: 'id is required' }, { status: 400 });
    }

    const result = await DownloadTask.findOneAndDelete({
      _id: id,
      userId: auth.userId,
    });

    if (!result) {
      return Response.json({ error: 'Download not found' }, { status: 404 });
    }

    return Response.json({ message: 'Download removed' });
  } catch (error: any) {
    console.error('Downloads DELETE error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
