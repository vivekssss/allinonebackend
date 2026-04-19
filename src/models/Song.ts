import mongoose, { Schema, Document } from 'mongoose';

export interface ISong extends Document {
  title: string;
  artistId: mongoose.Types.ObjectId;
  youtubeId: string;
  thumbnail?: string;
  duration: number; // in seconds
  localPath?: string; // path to stored mp3
  isDownloaded: boolean;
  downloadDate?: Date;
  playCount: number;
  lyrics?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SongSchema: Schema = new Schema({
  title: { type: String, required: true },
  artistId: { type: Schema.Types.ObjectId, ref: 'Artist', required: true },
  youtubeId: { type: String, required: true, unique: true },
  thumbnail: { type: String },
  duration: { type: Number, default: 0 },
  localPath: { type: String },
  isDownloaded: { type: Boolean, default: false },
  downloadDate: { type: Date },
  playCount: { type: Number, default: 0 },
  lyrics: { type: String },
}, {
  timestamps: true,
});

export default mongoose.models.Song || mongoose.model<ISong>('Song', SongSchema);
