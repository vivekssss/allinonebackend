import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Artist } from '@/models';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

// GET /api/music/artists — List followed and featured artists
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();

    // Ensure featured artists exist
    await ensureFeaturedArtists();

    const featured = await Artist.find({ isFeatured: true }).lean();
    const followed = await Artist.find({ followedBy: auth.userId }).lean();

    return Response.json({ featured, followed });
  } catch (error: any) {
    console.error('Artists GET Error:', error);
    return Response.json({ error: 'Failed to fetch artists' }, { status: 500 });
  }
}

// POST /api/music/artists — Follow/Unfollow an artist
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    await connectDB();
    const { name, youtubeId, thumbnail, action } = await req.json();

    if (!name) return Response.json({ error: 'Artist name is required' }, { status: 400 });

    let artist = await Artist.findOne({ name });

    if (!artist) {
      artist = await Artist.create({
        name,
        youtubeId,
        thumbnail,
        followedBy: action === 'follow' ? [auth.userId] : [],
      });
    } else {
      if (action === 'follow') {
        if (!artist.followedBy.includes(auth.userId)) {
          artist.followedBy.push(auth.userId);
        }
      } else {
        artist.followedBy = artist.followedBy.filter((id: any) => id.toString() !== auth.userId);
      }
      await artist.save();
    }

    return Response.json({ message: `Successfully ${action}ed ${name}`, artist });
  } catch (error: any) {
    console.error('Artists POST Error:', error);
    return Response.json({ error: 'Failed to handle artist action' }, { status: 500 });
  }
}

async function ensureFeaturedArtists() {
  const featured = [
    { name: 'Arijit Singh', youtubeId: 'arijit_singh_id', thumbnail: 'https://i.ytimg.com/vi/featured_arijit.jpg', isFeatured: true },
    { name: 'Taylor Swift', youtubeId: 'taylor_swift_id', thumbnail: 'https://i.ytimg.com/vi/featured_taylor.jpg', isFeatured: true },
  ];

  for (const f of featured) {
    const exists = await Artist.findOne({ name: f.name });
    if (!exists) {
      await Artist.create(f);
    }
  }
}
