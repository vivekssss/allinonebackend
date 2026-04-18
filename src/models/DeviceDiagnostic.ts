import mongoose, { Schema, Document } from 'mongoose';

export interface IDeviceDiagnostic extends Document {
  userId: mongoose.Types.ObjectId;
  componentType: 'cpu' | 'gpu' | 'battery' | 'screen' | 'speaker' | 'microphone' | 'wifi' | 'bluetooth' | 'camera' | 'storage' | 'ram' | 'software' | 'sensors' | 'nfc' | 'gps';
  componentName: string;
  status: 'healthy' | 'warning' | 'critical' | 'failed' | 'unknown';
  healthPercent: number;
  description: string;
  details: {
    model?: string;
    version?: string;
    temperature?: number;
    usage?: number;
    errors?: number;
    lastError?: string;
  };
  recommendations: string[];
  lastChecked: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DeviceDiagnosticSchema = new Schema<IDeviceDiagnostic>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    componentType: {
      type: String,
      enum: ['cpu', 'gpu', 'battery', 'screen', 'speaker', 'microphone', 'wifi', 'bluetooth', 'camera', 'storage', 'ram', 'software', 'sensors', 'nfc', 'gps'],
      required: true,
    },
    componentName: { type: String, required: true },
    status: {
      type: String,
      enum: ['healthy', 'warning', 'critical', 'failed', 'unknown'],
      default: 'unknown',
    },
    healthPercent: { type: Number, default: 100, min: 0, max: 100 },
    description: { type: String, default: '' },
    details: {
      model: { type: String },
      version: { type: String },
      temperature: { type: Number },
      usage: { type: Number },
      errors: { type: Number, default: 0 },
      lastError: { type: String },
    },
    recommendations: [{ type: String }],
    lastChecked: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

DeviceDiagnosticSchema.index({ userId: 1, componentType: 1 });
DeviceDiagnosticSchema.index({ userId: 1, status: 1 });

export default mongoose.models.DeviceDiagnostic || mongoose.model<IDeviceDiagnostic>('DeviceDiagnostic', DeviceDiagnosticSchema);
