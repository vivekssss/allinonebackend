import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import MediaMetadata from '@/models/MediaMetadata';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// POST /api/media-metadata — Save or update media file metadata
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();

    // Upsert: update if exists, create if not
    const media = await MediaMetadata.findOneAndUpdate(
      { userId: auth.userId, filePath: body.filePath },
      {
        userId: auth.userId,
        filePath: body.filePath,
        fileName: body.fileName || '',
        fileType: body.fileType || 'audio',
        mimeType: body.mimeType || '',
        title: body.title || 'Unknown',
        artist: body.artist || 'Unknown Artist',
        album: body.album || 'Unknown Album',
        duration: body.duration || 0,
        fileSize: body.fileSize || 0,
        isFavorite: body.isFavorite ?? false,
        playCount: body.playCount ?? 0,
        lastPlayed: body.lastPlayed || null,
      },
      { upsert: true, new: true }
    );

    return Response.json(
      { message: 'Media metadata saved', media },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Media metadata POST error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/media-metadata — Get user's media library
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const fileType = searchParams.get('type'); // 'audio' or 'video'
    const favoritesOnly = searchParams.get('favorites') === 'true';

    const filter: any = { userId: auth.userId };
    if (fileType) filter.fileType = fileType;
    if (favoritesOnly) filter.isFavorite = true;

    const media = await MediaMetadata.find(filter)
      .sort({ lastPlayed: -1, title: 1 })
      .lean();

    const counts = {
      totalAudio: await MediaMetadata.countDocuments({ userId: auth.userId, fileType: 'audio' }),
      totalVideo: await MediaMetadata.countDocuments({ userId: auth.userId, fileType: 'video' }),
      totalFavorites: await MediaMetadata.countDocuments({ userId: auth.userId, isFavorite: true }),
    };

    return Response.json({ media, counts });
  } catch (error: any) {
    console.error('Media metadata GET error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/media-metadata — Update media (toggle favorite, update play count)
export async function PUT(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();

    if (!body.mediaId) {
      return Response.json({ error: 'mediaId is required' }, { status: 400 });
    }

    const updateData: any = {};
    if (body.isFavorite !== undefined) updateData.isFavorite = body.isFavorite;
    if (body.playCount !== undefined) updateData.playCount = body.playCount;
    if (body.lastPlayed !== undefined) updateData.lastPlayed = body.lastPlayed;

    const media = await MediaMetadata.findOneAndUpdate(
      { _id: body.mediaId, userId: auth.userId },
      updateData,
      { new: true }
    );

    if (!media) {
      return Response.json({ error: 'Media not found' }, { status: 404 });
    }

    return Response.json({ message: 'Media updated', media });
  } catch (error: any) {
    console.error('Media metadata PUT error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
