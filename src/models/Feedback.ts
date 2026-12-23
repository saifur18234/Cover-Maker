import mongoose, { Schema, Document, Model } from "mongoose";

export interface IFeedback extends Document {
  displayName: string;
  message: string;
  rating?: number;
  /** Set when the submitter was signed in; feedback also works for guests. */
  userId?: mongoose.Types.ObjectId;

  status: "pending" | "approved" | "rejected";

  adminReply?: string;
  repliedBy?: mongoose.Types.ObjectId;
  repliedAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const FeedbackSchema = new Schema<IFeedback>(
  {
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    rating: {
      type: Number,
      min: 1,
      max: 5,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      required: true,
    },

    adminReply: {
      type: String,
      trim: true,
      maxlength: 2000,
    },

    repliedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    repliedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

FeedbackSchema.index({ status: 1, createdAt: -1 });
FeedbackSchema.index({ createdAt: -1 });

const Feedback: Model<IFeedback> =
  mongoose.models.Feedback ||
  mongoose.model<IFeedback>("Feedback", FeedbackSchema);

export default Feedback;
