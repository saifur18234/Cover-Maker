
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IGeneration extends Document {
  ownerType: "guest" | "user";
  userId?: mongoose.Types.ObjectId;
  anonymousId?: string;

  coverId?: mongoose.Types.ObjectId;

  /**
   * Optional client-generated key for one PDF generation. A unique sparse
   * index on it prevents duplicate Generation records when the same
   * generation event is posted more than once (e.g. a network retry).
   */
  idempotencyKey?: string;

  templateId: "classic" | "elegant" | "minimal" | "minimalist";

  coverData: {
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
    logoUrl?: string;
  };

  createdAt: Date;
  updatedAt: Date;
}

const GenerationSchema = new Schema<IGeneration>(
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

    idempotencyKey: {
      type: String,
      trim: true,
    },

    templateId: {
      type: String,
      enum: ["classic", "elegant", "minimal", "minimalist"],
      required: true,
    },

    coverData: {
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

      logoUrl: {
        type: String,
        trim: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Useful indexes for history queries
GenerationSchema.index({ userId: 1, createdAt: -1 });
GenerationSchema.index({ anonymousId: 1, createdAt: -1 });
GenerationSchema.index({ createdAt: -1 });
// At most one Generation per idempotency key (records without a key are exempt).
GenerationSchema.index(
  { idempotencyKey: 1 },
  { unique: true, sparse: true },
);

const Generation: Model<IGeneration> =
  mongoose.models.Generation ||
  mongoose.model<IGeneration>("Generation", GenerationSchema);

export default Generation;
