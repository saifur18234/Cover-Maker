import mongoose from "mongoose";
import Feedback, { type IFeedback } from "@/models/Feedback";
import connectToDatabase from "@/lib/mongodb";
import { apiError, type Pagination } from "@/lib/http";
import type {
  CreateFeedbackInput,
  UpdateFeedbackInput,
} from "@/lib/validations/feedback";

/**
 * Creates a feedback entry (public submission endpoint). New submissions
 * are approved immediately and appear on the public feedback page;
 * moderation remains available afterwards via the admin APIs.
 */
export async function createFeedback(
  data: CreateFeedbackInput,
  userId: mongoose.Types.ObjectId | null,
) {
  await connectToDatabase();

  const feedback = await Feedback.create({
    displayName: data.displayName,
    message: data.message,
    rating: data.rating,
    userId: userId ?? undefined,
    status: "approved",
  });

  return feedback.toJSON();
}

/** Public listing: approved feedback only — pending/rejected never leak. */
export async function listApprovedFeedback(pagination: Pagination) {
  await connectToDatabase();

  const filter: { status: IFeedback["status"] } = { status: "approved" };
  const [items, total] = await Promise.all([
    Feedback.find(filter)
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Feedback.countDocuments(filter),
  ]);

  return { items, total };
}

/** Admin listing with optional status filter. */
export async function listAdminFeedback(
  pagination: Pagination,
  status?: IFeedback["status"],
) {
  await connectToDatabase();

  const filter = status ? { status } : {};
  const [items, total] = await Promise.all([
    Feedback.find(filter)
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Feedback.countDocuments(filter),
  ]);

  return { items, total };
}

/**
 * Applies an admin status change and/or admin reply. Setting a reply
 * records the reviewer and timestamp; replies can be edited repeatedly.
 */
export async function updateFeedback(
  id: string,
  data: UpdateFeedbackInput,
  adminUserId: string,
) {
  await connectToDatabase();

  const update: Record<string, unknown> = {};
  if (data.status !== undefined) update.status = data.status;
  if (data.adminReply !== undefined) {
    update.adminReply = data.adminReply;
    update.repliedBy = new mongoose.Types.ObjectId(adminUserId);
    update.repliedAt = new Date();
  }

  const feedback = await Feedback.findByIdAndUpdate(
    id,
    { $set: update },
    { returnDocument: "after", runValidators: true },
  );

  if (!feedback) throw apiError(404, "Feedback not found.");
  return feedback.toJSON();
}

/** Permanently deletes a feedback record (admin only; enforced by route). */
export async function deleteFeedback(id: string) {
  await connectToDatabase();

  const result = await Feedback.deleteOne({ _id: id });
  if (result.deletedCount === 0) {
    throw apiError(404, "Feedback not found.");
  }
}
