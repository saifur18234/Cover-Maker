
import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITemplate extends Document {
  name: string;
  slug: "classic" | "elegant" | "minimal" | "minimalist";
  description: string;
  previewImage?: string;
  isActive: boolean;
  institutionTypes: ("college" | "university")[];
  createdAt: Date;
  updatedAt: Date;
}

const TemplateSchema = new Schema<ITemplate>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      enum: ["classic", "elegant", "minimal", "minimalist"],
      required: true,
      unique: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    previewImage: {
      type: String,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    institutionTypes: {
      type: [String],
      enum: ["college", "university"],
      default: ["college", "university"],
    },
  },
  {
    timestamps: true,
  }
);

const Template: Model<ITemplate> =
  mongoose.models.Template ||
  mongoose.model<ITemplate>("Template", TemplateSchema);

export default Template;
