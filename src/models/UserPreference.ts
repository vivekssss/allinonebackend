import mongoose, { Schema, Document } from 'mongoose';

export interface IUserPreference extends Document {
  userId: mongoose.Types.ObjectId;
  autoBoostEnabled: boolean;
  autoBoostSchedule: string;
  theme: 'dark' | 'light' | 'auto';
  notificationsEnabled: boolean;
  boostOnLowMemory: boolean;
  lowMemoryThreshold: number;
  cameraQuality: 'low' | 'medium' | 'high';
  videoQuality: 'low' | 'medium' | 'high';
  musicRepeatMode: 'off' | 'one' | 'all';
  musicShuffleEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserPreferenceSchema = new Schema<IUserPreference>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    autoBoostEnabled: { type: Boolean, default: false },
    autoBoostSchedule: { type: String, default: '0 */6 * * *' },
    theme: {
      type: String,
      enum: ['dark', 'light', 'auto'],
      default: 'dark',
    },
    notificationsEnabled: { type: Boolean, default: true },
    boostOnLowMemory: { type: Boolean, default: true },
    lowMemoryThreshold: { type: Number, default: 20 },
    cameraQuality: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'high',
    },
    videoQuality: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'high',
    },
    musicRepeatMode: {
      type: String,
      enum: ['off', 'one', 'all'],
      default: 'off',
    },
    musicShuffleEnabled: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

export default mongoose.models.UserPreference || mongoose.model<IUserPreference>('UserPreference', UserPreferenceSchema);
