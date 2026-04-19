import mongoose, { Schema, Document } from 'mongoose';

export interface IDownloadTask extends Document {
  userId: mongoose.Types.ObjectId;
  url: string;
  title: string;
  filename: string;
  fileType: 'audio' | 'video' | 'other';
  fileSize: number;
  status: 'queued' | 'downloading' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  downloadedAt: Date | null;
  thumbnail: string;
  duration: number;
  errorMessage: string;
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
}

const DownloadTaskSchema = new Schema<IDownloadTask>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    url: { type: String, required: true },
    title: { type: String, default: 'Untitled Download' },
    filename: { type: String, default: '' },
    fileType: {
      type: String,
      enum: ['audio', 'video', 'other'],
      default: 'other',
    },
    fileSize: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['queued', 'downloading', 'completed', 'failed', 'cancelled'],
      default: 'queued',
    },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    downloadedAt: { type: Date, default: null },
    thumbnail: { type: String, default: '' },
    duration: { type: Number, default: 0 },
    errorMessage: { type: String, default: '' },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

DownloadTaskSchema.index({ userId: 1, status: 1 });
DownloadTaskSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.DownloadTask || mongoose.model<IDownloadTask>('DownloadTask', DownloadTaskSchema);
