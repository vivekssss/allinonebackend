import mongoose, { Schema, Document } from 'mongoose';

export interface IMediaMetadata extends Document {
  userId: mongoose.Types.ObjectId;
  filePath: string;
  fileName: string;
  fileType: 'audio' | 'video';
  mimeType: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  fileSize: number;
  isFavorite: boolean;
  playCount: number;
  lastPlayed: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const MediaMetadataSchema = new Schema<IMediaMetadata>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    filePath: { type: String, required: true },
    fileName: { type: String, required: true },
    fileType: {
      type: String,
      enum: ['audio', 'video'],
      required: true,
    },
    mimeType: { type: String, default: '' },
    title: { type: String, default: 'Unknown' },
    artist: { type: String, default: 'Unknown Artist' },
    album: { type: String, default: 'Unknown Album' },
    duration: { type: Number, default: 0 },
    fileSize: { type: Number, default: 0 },
    isFavorite: { type: Boolean, default: false },
    playCount: { type: Number, default: 0 },
    lastPlayed: { type: Date, default: null },
  },
  {
    timestamps: true,
  }
);

MediaMetadataSchema.index({ userId: 1, fileType: 1 });
MediaMetadataSchema.index({ userId: 1, isFavorite: 1 });

export default mongoose.models.MediaMetadata || mongoose.model<IMediaMetadata>('MediaMetadata', MediaMetadataSchema);
