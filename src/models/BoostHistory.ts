import mongoose, { Schema, Document } from 'mongoose';

export interface IBoostHistory extends Document {
  userId: mongoose.Types.ObjectId;
  beforeStats: {
    memoryUsed: number;
    cpuUsage: number;
    performanceScore: number;
    runningApps: number;
  };
  afterStats: {
    memoryUsed: number;
    cpuUsage: number;
    performanceScore: number;
    runningApps: number;
  };
  appsKilled: string[];
  memoryFreed: number;
  boostType: 'manual' | 'auto' | 'scheduled';
  timestamp: Date;
}

const BoostHistorySchema = new Schema<IBoostHistory>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    beforeStats: {
      memoryUsed: { type: Number, default: 0 },
      cpuUsage: { type: Number, default: 0 },
      performanceScore: { type: Number, default: 0 },
      runningApps: { type: Number, default: 0 },
    },
    afterStats: {
      memoryUsed: { type: Number, default: 0 },
      cpuUsage: { type: Number, default: 0 },
      performanceScore: { type: Number, default: 0 },
      runningApps: { type: Number, default: 0 },
    },
    appsKilled: [{ type: String }],
    memoryFreed: { type: Number, default: 0 },
    boostType: {
      type: String,
      enum: ['manual', 'auto', 'scheduled'],
      default: 'manual',
    },
    timestamp: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
  }
);

BoostHistorySchema.index({ userId: 1, timestamp: -1 });

export default mongoose.models.BoostHistory || mongoose.model<IBoostHistory>('BoostHistory', BoostHistorySchema);
