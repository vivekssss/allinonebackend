import mongoose, { Schema, Document } from 'mongoose';

export interface IOptimizationAction extends Document {
  userId: mongoose.Types.ObjectId;
  actionType: 'kill_apps' | 'clear_cache' | 'memory_boost' | 'cpu_boost' | 'battery_optimize' | 'storage_cleanup' | 'full_optimization';
  status: 'pending' | 'running' | 'completed' | 'failed';
  appsKilled: Array<{
    appName: string;
    packageName: string;
    memoryFreed: number;
    cpuFreed: number;
    dangerLevel: string;
  }>;
  beforeStats: {
    cpuUsage: number;
    memoryUsed: number;
    memoryFree: number;
    runningApps: number;
    batteryLevel: number;
    storageUsed: number;
    performanceScore: number;
  };
  afterStats: {
    cpuUsage: number;
    memoryUsed: number;
    memoryFree: number;
    runningApps: number;
    batteryLevel: number;
    storageUsed: number;
    performanceScore: number;
  };
  totalMemoryFreed: number;
  totalCpuFreed: number;
  cacheCleared: number;
  duration: number;
  timestamp: Date;
}

const OptimizationActionSchema = new Schema<IOptimizationAction>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    actionType: {
      type: String,
      enum: ['kill_apps', 'clear_cache', 'memory_boost', 'cpu_boost', 'battery_optimize', 'storage_cleanup', 'full_optimization'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'running', 'completed', 'failed'],
      default: 'completed',
    },
    appsKilled: [{
      appName: String,
      packageName: String,
      memoryFreed: Number,
      cpuFreed: Number,
      dangerLevel: String,
    }],
    beforeStats: {
      cpuUsage: { type: Number, default: 0 },
      memoryUsed: { type: Number, default: 0 },
      memoryFree: { type: Number, default: 0 },
      runningApps: { type: Number, default: 0 },
      batteryLevel: { type: Number, default: 0 },
      storageUsed: { type: Number, default: 0 },
      performanceScore: { type: Number, default: 0 },
    },
    afterStats: {
      cpuUsage: { type: Number, default: 0 },
      memoryUsed: { type: Number, default: 0 },
      memoryFree: { type: Number, default: 0 },
      runningApps: { type: Number, default: 0 },
      batteryLevel: { type: Number, default: 0 },
      storageUsed: { type: Number, default: 0 },
      performanceScore: { type: Number, default: 0 },
    },
    totalMemoryFreed: { type: Number, default: 0 },
    totalCpuFreed: { type: Number, default: 0 },
    cacheCleared: { type: Number, default: 0 },
    duration: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

OptimizationActionSchema.index({ userId: 1, timestamp: -1 });

export default mongoose.models.OptimizationAction || mongoose.model<IOptimizationAction>('OptimizationAction', OptimizationActionSchema);
