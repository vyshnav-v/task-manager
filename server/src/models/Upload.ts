import mongoose, { Document, Schema } from "mongoose";

export interface IUpload extends Document {
  title: string;
  description?: string;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  path: string;
  user: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const uploadSchema = new Schema<IUpload>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    filename: {
      type: String,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    mimetype: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    path: {
      type: String,
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

uploadSchema.index({ user: 1 });

const Upload = mongoose.model<IUpload>("Upload", uploadSchema);

export default Upload;
