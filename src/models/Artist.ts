import mongoose, { Schema, Document } from 'mongoose';

export interface IArtist extends Document {
  name: string;
  youtubeId?: string; // Channel ID or handle
  thumbnail?: string;
  isFeatured: boolean;
  followedBy: mongoose.Types.ObjectId[];
  genre?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ArtistSchema: Schema = new Schema({
  name: { type: String, required: true, unique: true },
  youtubeId: { type: String },
  thumbnail: { type: String },
  isFeatured: { type: Boolean, default: false },
  followedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  genre: { type: String },
  bio: { type: String },
}, {
  timestamps: true,
});

export default mongoose.models.Artist || mongoose.model<IArtist>('Artist', ArtistSchema);
