import mongoose, { Document, Schema } from "mongoose";

export interface IShortUrl extends Document {
  originalUrl: string;
  shortCode: string;
  clicks: number;
  user?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const shortUrlSchema = new Schema<IShortUrl>(
  {
    originalUrl: {
      type: String,
      required: [true, "Original URL is required"],
      trim: true,
    },
    shortCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    clicks: {
      type: Number,
      default: 0,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

const ShortUrl = mongoose.model<IShortUrl>("ShortUrl", shortUrlSchema);

export default ShortUrl;
