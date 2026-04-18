import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import Photo from '@/models/Photo';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// POST /api/photos — Save photo metadata
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();

    const photo = await Photo.create({
      userId: auth.userId,
      uri: body.uri,
      filename: body.filename || `photo_${Date.now()}.jpg`,
      width: body.width || 0,
      height: body.height || 0,
      fileSize: body.fileSize || 0,
      mimeType: body.mimeType || 'image/jpeg',
      location: body.location || undefined,
      tags: body.tags || [],
      capturedAt: body.capturedAt || new Date(),
    });

    return Response.json({ message: 'Photo saved', photo }, { status: 201 });
  } catch (error: any) {
    console.error('Photos POST error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// GET /api/photos — Get photo gallery
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const favorites = searchParams.get('favorites') === 'true';

    const query: any = { userId: auth.userId };
    if (favorites) query.isFavorite = true;

    const photos = await Photo.find(query)
      .sort({ capturedAt: -1 })
      .limit(limit)
      .lean();

    const totalCount = await Photo.countDocuments({ userId: auth.userId });
    const favCount = await Photo.countDocuments({ userId: auth.userId, isFavorite: true });

    return Response.json({ photos, total: totalCount, favorites: favCount });
  } catch (error: any) {
    console.error('Photos GET error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/photos — Toggle favorite, update tags
export async function PUT(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const body = await req.json();
    if (!body.photoId) {
      return Response.json({ error: 'photoId is required' }, { status: 400 });
    }

    const updateData: any = {};
    if (body.isFavorite !== undefined) updateData.isFavorite = body.isFavorite;
    if (body.tags) updateData.tags = body.tags;

    const photo = await Photo.findOneAndUpdate(
      { _id: body.photoId, userId: auth.userId },
      updateData,
      { new: true }
    );

    if (!photo) return Response.json({ error: 'Photo not found' }, { status: 404 });

    return Response.json({ message: 'Photo updated', photo });
  } catch (error: any) {
    console.error('Photos PUT error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/photos — Delete photo
export async function DELETE(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    const { searchParams } = new URL(req.url);
    const photoId = searchParams.get('id');

    if (!photoId) {
      return Response.json({ error: 'Photo ID is required' }, { status: 400 });
    }

    await Photo.findOneAndDelete({ _id: photoId, userId: auth.userId });

    return Response.json({ message: 'Photo deleted' });
  } catch (error: any) {
    console.error('Photos DELETE error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
