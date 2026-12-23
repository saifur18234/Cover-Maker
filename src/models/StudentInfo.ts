import mongoose, { Schema, Document, Model } from "mongoose";

/**
 * A signed-in user's saved academic information, used to pre-fill the
 * Create Cover form. One record per user (unique userId); keyed strictly
 * by the server-verified session user, never by client-supplied IDs.
 */
export interface IStudentInfo extends Document {
  userId: mongoose.Types.ObjectId;

  studentName: string;
  roll: string;
  registration: string;
  session: string;
  institutionName: string;
  department: string;

  createdAt: Date;
  updatedAt: Date;
}

const StudentInfoSchema = new Schema<IStudentInfo>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    studentName: { type: String, trim: true, maxlength: 100, default: "" },
    roll: { type: String, trim: true, maxlength: 50, default: "" },
    registration: { type: String, trim: true, maxlength: 50, default: "" },
    session: { type: String, trim: true, maxlength: 50, default: "" },
    institutionName: { type: String, trim: true, maxlength: 200, default: "" },
    department: { type: String, trim: true, maxlength: 200, default: "" },
  },
  {
    timestamps: true,
  },
);

const StudentInfo: Model<IStudentInfo> =
  mongoose.models.StudentInfo ||
  mongoose.model<IStudentInfo>("StudentInfo", StudentInfoSchema);

export default StudentInfo;
