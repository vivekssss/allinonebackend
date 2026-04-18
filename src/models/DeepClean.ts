import mongoose, { Schema, Document } from 'mongoose';

export interface IDeepClean extends Document {
  userId: mongoose.Types.ObjectId;
  status: 'scanning' | 'completed' | 'failed';
  totalScannedFiles: number;
  duplicateFilesCount: number;
  duplicateFilesSizeMB: number;
  cacheJunkSizeMB: number;
  largeFilesCount: number;
  largeFilesSizeMB: number;
  obsoleteApkSizeMB: number;
  totalSpaceFreedMB: number;
  timestamp: Date;
}

const DeepCleanSchema = new Schema<IDeepClean>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    status: { type: String, enum: ['scanning', 'completed', 'failed'], default: 'completed' },
    totalScannedFiles: { type: Number, default: 0 },
    duplicateFilesCount: { type: Number, default: 0 },
    duplicateFilesSizeMB: { type: Number, default: 0 },
    cacheJunkSizeMB: { type: Number, default: 0 },
    largeFilesCount: { type: Number, default: 0 },
    largeFilesSizeMB: { type: Number, default: 0 },
    obsoleteApkSizeMB: { type: Number, default: 0 },
    totalSpaceFreedMB: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

DeepCleanSchema.index({ userId: 1, timestamp: -1 });

export default mongoose.models.DeepClean || mongoose.model<IDeepClean>('DeepClean', DeepCleanSchema);
