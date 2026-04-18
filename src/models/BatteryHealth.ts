import mongoose, { Schema, Document } from 'mongoose';

export interface IBatteryHealth extends Document {
  userId: mongoose.Types.ObjectId;
  batteryLevel: number;
  batteryHealth: 'good' | 'fair' | 'poor';
  cycleCount: number;
  cyclesRemaining: number;
  temperature: number;
  voltage: number;
  estimatedLifespanMonths: number;
  chargingSpeed: 'slow' | 'normal' | 'fast' | 'rapid';
  lastFullCharge: Date;
  degradationPercent: number;
  capacityMah: number;
  designCapacityMah: number;
  chargingWatts: number;
  isCharging: boolean;
  powerSource: 'battery' | 'usb' | 'ac' | 'wireless';
  screenOnTime: number; // minutes since last charge
  estimatedTimeRemaining: number; // minutes
  timestamp: Date;
}

const BatteryHealthSchema = new Schema<IBatteryHealth>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    batteryLevel: { type: Number, default: 0, min: 0, max: 100 },
    batteryHealth: {
      type: String,
      enum: ['good', 'fair', 'poor'],
      default: 'good',
    },
    cycleCount: { type: Number, default: 0 },
    cyclesRemaining: { type: Number, default: 600 },
    temperature: { type: Number, default: 25 }, // Celsius
    voltage: { type: Number, default: 3.8 }, // Volts
    estimatedLifespanMonths: { type: Number, default: 24 },
    chargingSpeed: {
      type: String,
      enum: ['slow', 'normal', 'fast', 'rapid'],
      default: 'normal',
    },
    lastFullCharge: { type: Date, default: Date.now },
    degradationPercent: { type: Number, default: 0, min: 0, max: 100 },
    capacityMah: { type: Number, default: 4000 },
    designCapacityMah: { type: Number, default: 5000 },
    chargingWatts: { type: Number, default: 0 },
    isCharging: { type: Boolean, default: false },
    powerSource: {
      type: String,
      enum: ['battery', 'usb', 'ac', 'wireless'],
      default: 'battery',
    },
    screenOnTime: { type: Number, default: 0 },
    estimatedTimeRemaining: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

BatteryHealthSchema.index({ userId: 1, timestamp: -1 });

export default mongoose.models.BatteryHealth || mongoose.model<IBatteryHealth>('BatteryHealth', BatteryHealthSchema);
