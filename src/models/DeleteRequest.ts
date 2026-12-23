
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDeleteRequest extends Document {
  ownerType: "guest" | "user";

  userId?: mongoose.Types.ObjectId;
  anonymousId?: string;

  coverId?: mongoose.Types.ObjectId;
  generationId?: mongoose.Types.ObjectId;

  reason?: string;

  status: "pending" | "approved" | "rejected" | "cancelled";

  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  adminNote?: string;

  createdAt: Date;
  updatedAt: Date;
}

const DeleteRequestSchema = new Schema<IDeleteRequest>(
  {
    ownerType: {
      type: String,
      enum: ["guest", "user"],
      required: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    anonymousId: {
      type: String,
    },

    coverId: {
      type: Schema.Types.ObjectId,
      ref: "Cover",
    },

    generationId: {
      type: Schema.Types.ObjectId,
      ref: "Generation",
    },

    reason: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
      required: true,
    },

    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    reviewedAt: {
      type: Date,
    },

    adminNote: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
  }
);

DeleteRequestSchema.index({ status: 1, createdAt: -1 });
DeleteRequestSchema.index({ userId: 1, createdAt: -1 });
DeleteRequestSchema.index({ anonymousId: 1, createdAt: -1 });

// At most one *pending* request per owner + target. Partial unique indexes
// make this hold even under concurrent submissions (the service also
// checks first and turns the race into a 409).
const pendingCoverForUser = {
  partialFilterExpression: { status: "pending", coverId: { $exists: true } },
};
const pendingGenerationForUser = {
  partialFilterExpression: {
    status: "pending",
    generationId: { $exists: true },
  },
};
DeleteRequestSchema.index(
  { userId: 1, coverId: 1 },
  { unique: true, ...pendingCoverForUser },
);
DeleteRequestSchema.index(
  { userId: 1, generationId: 1 },
  { unique: true, ...pendingGenerationForUser },
);
DeleteRequestSchema.index(
  { anonymousId: 1, coverId: 1 },
  { unique: true, ...pendingCoverForUser },
);
DeleteRequestSchema.index(
  { anonymousId: 1, generationId: 1 },
  { unique: true, ...pendingGenerationForUser },
);

const DeleteRequest: Model<IDeleteRequest> =
  mongoose.models.DeleteRequest ||
  mongoose.model<IDeleteRequest>(
    "DeleteRequest",
    DeleteRequestSchema
  );

export default DeleteRequest;
