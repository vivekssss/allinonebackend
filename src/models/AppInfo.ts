import mongoose, { Schema, Document } from 'mongoose';

export interface IAppInfo extends Document {
  userId: mongoose.Types.ObjectId;
  packageName: string;
  appName: string;
  category: 'system' | 'user' | 'background' | 'service' | 'bloatware';
  cpuUsage: number;
  memoryUsage: number;
  storageUsage: number;
  batteryDrain: number;
  isRunning: boolean;
  lastActive: Date;
  timesKilled: number;
  dangerLevel: 'safe' | 'moderate' | 'dangerous';
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const AppInfoSchema = new Schema<IAppInfo>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    packageName: { type: String, required: true },
    appName: { type: String, required: true },
    category: {
      type: String,
      enum: ['system', 'user', 'background', 'service', 'bloatware'],
      default: 'user',
    },
    cpuUsage: { type: Number, default: 0 },
    memoryUsage: { type: Number, default: 0 },
    storageUsage: { type: Number, default: 0 },
    batteryDrain: { type: Number, default: 0 },
    isRunning: { type: Boolean, default: true },
    lastActive: { type: Date, default: Date.now },
    timesKilled: { type: Number, default: 0 },
    dangerLevel: {
      type: String,
      enum: ['safe', 'moderate', 'dangerous'],
      default: 'safe',
    },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

AppInfoSchema.index({ userId: 1, isRunning: 1 });
AppInfoSchema.index({ userId: 1, cpuUsage: -1 });

export default mongoose.models.AppInfo || mongoose.model<IAppInfo>('AppInfo', AppInfoSchema);
