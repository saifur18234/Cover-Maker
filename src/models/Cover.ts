
import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICover extends Document {
  ownerType: "guest" | "user";
  userId?: mongoose.Types.ObjectId;
  anonymousId?: string;

  institutionType: "college" | "university";
  institutionName: string;
  department: string;

  examTitle: string;
  courseName: string;
  courseCode: string;

  submittedTo: string;
  teacherDesignation?: string;

  studentName: string;
  roll: string;
  registration: string;
  session: string;
  mobile?: string;

  templateId: "classic" | "elegant" | "minimal" | "minimalist";
  logoUrl?: string;

  isArchived: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const CoverSchema = new Schema<ICover>(
  {
    ownerType: {
      type: String,
      enum: ["guest", "user"],
      required: true,
    },

    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },

    anonymousId: {
      type: String,
      required: false,
    },

    institutionType: {
      type: String,
      enum: ["college", "university"],
      required: true,
    },

    institutionName: {
      type: String,
      required: true,
      trim: true,
    },

    department: {
      type: String,
      required: true,
      trim: true,
    },

    examTitle: {
      type: String,
      required: true,
      trim: true,
    },

    courseName: {
      type: String,
      required: true,
      trim: true,
    },

    courseCode: {
      type: String,
      required: true,
      trim: true,
    },

    submittedTo: {
      type: String,
      required: true,
      trim: true,
    },

    teacherDesignation: {
      type: String,
      trim: true,
    },

    studentName: {
      type: String,
      required: true,
      trim: true,
    },

    roll: {
      type: String,
      required: true,
      trim: true,
    },

    registration: {
      type: String,
      required: true,
      trim: true,
    },

    session: {
      type: String,
      required: true,
      trim: true,
    },

    mobile: {
      type: String,
      trim: true,
    },

    templateId: {
      type: String,
      enum: ["classic", "elegant", "minimal", "minimalist"],
      required: true,
    },

    logoUrl: {
      type: String,
      trim: true,
    },

    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Useful indexes for dashboard / ownership queries
CoverSchema.index({ userId: 1, createdAt: -1 });
CoverSchema.index({ anonymousId: 1, createdAt: -1 });
CoverSchema.index({ userId: 1, isArchived: 1, createdAt: -1 });
CoverSchema.index({ anonymousId: 1, isArchived: 1, createdAt: -1 });

const Cover: Model<ICover> =
  mongoose.models.Cover ||
  mongoose.model<ICover>("Cover", CoverSchema);

export default Cover;
