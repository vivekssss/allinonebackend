import mongoose, { Schema, Document } from 'mongoose';

export interface IDeviceStat extends Document {
  userId: mongoose.Types.ObjectId;
  cpuUsage: number;
  memoryTotal: number;
  memoryUsed: number;
  memoryFree: number;
  batteryLevel: number;
  batteryCharging: boolean;
  storageTotal: number;
  storageUsed: number;
  storageFree: number;
  deviceModel: string;
  osVersion: string;
  appCount: number;
  performanceScore: number;
  timestamp: Date;
}

const DeviceStatSchema = new Schema<IDeviceStat>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    cpuUsage: { type: Number, default: 0 },
    memoryTotal: { type: Number, default: 0 },
    memoryUsed: { type: Number, default: 0 },
    memoryFree: { type: Number, default: 0 },
    batteryLevel: { type: Number, default: 0 },
    batteryCharging: { type: Boolean, default: false },
    storageTotal: { type: Number, default: 0 },
    storageUsed: { type: Number, default: 0 },
    storageFree: { type: Number, default: 0 },
    deviceModel: { type: String, default: '' },
    osVersion: { type: String, default: '' },
    appCount: { type: Number, default: 0 },
    performanceScore: { type: Number, default: 0, min: 0, max: 100 },
    timestamp: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

// Index for efficient time-range queries
DeviceStatSchema.index({ userId: 1, timestamp: -1 });

export default mongoose.models.DeviceStat || mongoose.model<IDeviceStat>('DeviceStat', DeviceStatSchema);
