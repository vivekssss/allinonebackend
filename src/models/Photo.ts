import mongoose, { Schema, Document } from 'mongoose';

export interface IPhoto extends Document {
  userId: mongoose.Types.ObjectId;
  uri: string;
  filename: string;
  width: number;
  height: number;
  fileSize: number;
  mimeType: string;
  location?: { latitude: number; longitude: number };
  tags: string[];
  isFavorite: boolean;
  capturedAt: Date;
  createdAt: Date;
}

const PhotoSchema = new Schema<IPhoto>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    uri: { type: String, required: true },
    filename: { type: String, required: true },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    fileSize: { type: Number, default: 0 },
    mimeType: { type: String, default: 'image/jpeg' },
    location: {
      latitude: { type: Number },
      longitude: { type: Number },
    },
    tags: [{ type: String }],
    isFavorite: { type: Boolean, default: false },
    capturedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

PhotoSchema.index({ userId: 1, capturedAt: -1 });

export default mongoose.models.Photo || mongoose.model<IPhoto>('Photo', PhotoSchema);
