import { NextRequest } from 'next/server';
import connectDB from '@/lib/mongodb';
import { Artist, Song } from '@/models';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const auth = getAuthFromRequest(req);
    if (!auth) return unauthorizedResponse();

    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q');
    const type = searchParams.get('type') || 'song'; // 'song' or 'artist'

    if (!query) {
      return Response.json({ error: 'Query is required' }, { status: 400 });
    }

    await connectDB();

    const { YTSearcher } = require('ytdlp-nodejs');
    const searcher = new YTSearcher();

    // If searching for artist specifically, we focus on the name
    const searchQuery = type === 'artist' ? `${query} official` : query;
    const results = await searcher.search(searchQuery, { limit: 15 });

    const formattedResults = results.map((res: any) => ({
      youtubeId: res.id,
      title: res.title,
      thumbnail: res.thumbnail,
      duration: res.duration,
      artist: res.uploader || query, // fallback to query if uploader not found
    }));

    return Response.json({ results: formattedResults });
  } catch (error: any) {
    console.error('Music Search Error:', error);
    return Response.json({ error: 'Failed to search music' }, { status: 500 });
  }
}
