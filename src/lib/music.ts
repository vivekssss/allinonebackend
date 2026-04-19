import { Artist, Song, DownloadTask } from '@/models';
import connectDB from './mongodb';

export async function runAutoDownloadCycle() {
  await connectDB();
  
  // 1. Find all artists that need daily downloads
  // (Featured artists + artists followed by at least one user)
  const artists = await Artist.find({
    $or: [{ isFeatured: true }, { 'followedBy.0': { $exists: true } }]
  });

  const { YTSearcher } = require('ytdlp-nodejs');
  const searcher = new YTSearcher();
  
  let totalQueued = 0;

  for (const artist of artists) {
    // 2. Check how many songs we downloaded for this artist today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const existingTodayCount = await Song.countDocuments({
      artistId: artist._id,
      createdAt: { $gte: startOfToday }
    });

    if (existingTodayCount >= 10) continue; // Already met quota

    const quotaRemaining = 10 - existingTodayCount;

    // 3. Search for songs
    try {
      const results = await searcher.search(`${artist.name} songs`, { limit: 15 });
      
      let queuedForArtist = 0;
      for (const res of results) {
        if (queuedForArtist >= quotaRemaining) break;

        // Check if song already exists
        let song = await Song.findOne({ youtubeId: res.id });
        if (song) continue;

        // 4. Create Song record and Download Task
        song = await Song.create({
          title: res.title,
          artistId: artist._id,
          youtubeId: res.id,
          thumbnail: res.thumbnail,
          duration: res.duration,
          isDownloaded: false,
        });

        // Trigger the existing download infrastructure
        await DownloadTask.create({
          userId: artist.followedBy[0] || null, // Default to first follower or system
          url: `https://www.youtube.com/watch?v=${res.id}`,
          title: res.title,
          filename: `${res.title.replace(/[^a-z0-9]/gi, '_')}.mp3`,
          fileType: 'audio',
          status: 'queued',
          thumbnail: res.thumbnail,
          duration: res.duration,
          metadata: { songId: song._id } // Link it back
        });

        queuedForArtist++;
        totalQueued++;
      }
    } catch (err) {
      console.error(`Auto-download failed for artist ${artist.name}:`, err);
    }
  }

  return totalQueued;
}

export async function cleanupOldMusic() {
  await connectDB();
  // Purge logic: Keep only last 3 days for auto-downloaded songs
  const threeDaysAgo = new Date();
  threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

  try {
    const expiredSongs = await Song.find({
      createdAt: { $lt: threeDaysAgo },
      isDownloaded: true
    });

    for (const song of expiredSongs) {
      // Unlink locally, delete model, mark download as cancelled
      await Song.deleteOne({ _id: song._id });
      console.log(`Auto-purged expired track: ${song.title}`);
    }

    // Attempt to purge failed tasks to keep DB clean
    await DownloadTask.deleteMany({
      status: 'failed',
      createdAt: { $lt: threeDaysAgo }
    });
  } catch (error) {
    console.error('Cleanup task failed:', error);
  }
}
