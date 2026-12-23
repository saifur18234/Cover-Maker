import mongoose from "mongoose";
import Cover from "@/models/Cover";
import Generation from "@/models/Generation";
import DeleteRequest from "@/models/DeleteRequest";
import connectToDatabase from "@/lib/mongodb";
import { ownerFilter, toObjectId, type Owner } from "@/lib/owner";
import { apiError, type Pagination } from "@/lib/http";
import type {
  CreateDeleteRequestInput,
  ReviewDeleteRequestInput,
} from "@/lib/validations/delete-request";

/**
 * Target IDs hidden from the owner's lists while a deletion request is
 * pending. The underlying records still exist until an admin approves.
 */
export async function getPendingDeletionIds(owner: Owner) {
  await connectToDatabase();

  const pending = await DeleteRequest.find({
    ...ownerFilter(owner),
    status: "pending",
  })
    .select("coverId generationId")
    .lean();

  return {
    coverIds: pending
      .map((r) => r.coverId)
      .filter((id): id is mongoose.Types.ObjectId => Boolean(id)),
    generationIds: pending
      .map((r) => r.generationId)
      .filter((id): id is mongoose.Types.ObjectId => Boolean(id)),
  };
}

async function assertOwnedTarget(
  owner: Owner,
  targetType: "cover" | "generation",
  targetId: string,
) {
  const Model = (targetType === "cover" ? Cover : Generation) as typeof Cover;
  const target = await Model.findOne({
    _id: targetId,
    ...ownerFilter(owner),
  })
    .select("_id")
    .lean();

  // Same 404 whether the record is missing or belongs to someone else.
  if (!target) throw apiError(404, "Requested item not found.");
}

/**
 * Creates a permanent-deletion request. The item is immediately hidden
 * from the owner's dashboard/history (via getPendingDeletionIds) but the
 * record itself is only removed after admin approval.
 */
export async function createDeleteRequest(
  owner: Owner,
  data: CreateDeleteRequestInput,
) {
  await connectToDatabase();
  await assertOwnedTarget(owner, data.targetType, data.targetId);

  const existing = await DeleteRequest.findOne({
    ...ownerFilter(owner),
    status: "pending",
    ...(data.targetType === "cover"
      ? { coverId: data.targetId }
      : { generationId: data.targetId }),
  }).lean();

  if (existing) {
    throw apiError(409, "A deletion request for this item is already pending.");
  }

  try {
    const request = await DeleteRequest.create({
      ownerType: owner.ownerType,
      userId: owner.ownerType === "user" ? owner.userId : undefined,
      anonymousId: owner.ownerType === "guest" ? owner.anonymousId : undefined,
      coverId: data.targetType === "cover" ? data.targetId : undefined,
      generationId:
        data.targetType === "generation" ? data.targetId : undefined,
      reason: data.reason,
      status: "pending",
    });
    return request.toJSON();
  } catch (error) {
    // Concurrent submission won the partial-unique-index race.
    if ((error as { code?: number } | null)?.code === 11000) {
      throw apiError(409, "A deletion request for this item is already pending.");
    }
    throw error;
  }
}

export async function listOwnDeleteRequests(
  owner: Owner,
  pagination: Pagination,
) {
  await connectToDatabase();

  const filter = { ...ownerFilter(owner) };
  const [items, total] = await Promise.all([
    DeleteRequest.find(filter)
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    DeleteRequest.countDocuments(filter),
  ]);

  return { items, total };
}

/** Cancels the owner's pending request; the item reappears everywhere. */
export async function cancelDeleteRequest(owner: Owner, id: string) {
  await connectToDatabase();

  const updated = await DeleteRequest.findOneAndUpdate(
    { _id: id, ...ownerFilter(owner), status: "pending" },
    { $set: { status: "cancelled" } },
    { returnDocument: "after" },
  );

  if (!updated) {
    const existing = await DeleteRequest.findOne({
      _id: id,
      ...ownerFilter(owner),
    }).lean();
    if (!existing) throw apiError(404, "Deletion request not found.");
    throw apiError(409, "Only a pending deletion request can be cancelled.");
  }

  return updated.toJSON();
}

export async function listDeleteRequestsForAdmin(
  pagination: Pagination,
  status?: string,
) {
  await connectToDatabase();

  const filter: Record<string, unknown> = status ? { status } : {};
  const [items, total] = await Promise.all([
    DeleteRequest.find(filter)
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    DeleteRequest.countDocuments(filter),
  ]);

  return { items, total };
}

async function permanentlyDeleteTarget(request: {
  coverId?: mongoose.Types.ObjectId;
  generationId?: mongoose.Types.ObjectId;
}) {
  if (request.coverId) {
    // Remove the cover's generation history with it so no orphaned
    // Generation records keep pointing at a deleted cover.
    await Generation.deleteMany({ coverId: request.coverId });
    await Cover.deleteOne({ _id: request.coverId });
  }
  if (request.generationId) {
    await Generation.deleteOne({ _id: request.generationId });
  }
}

/**
 * Approves a pending request and permanently deletes the target.
 *
 * The request is claimed atomically (pending -> approved) before any
 * deletion, so concurrent approvals cannot double-delete; repeating the
 * call simply re-runs the (idempotent) deletion. If deletion fails after
 * the claim, a retry of approve completes it.
 */
export async function approveDeleteRequest(
  adminUserId: string,
  id: string,
  data: ReviewDeleteRequestInput,
) {
  await connectToDatabase();

  const claimed = await DeleteRequest.findOneAndUpdate(
    { _id: id, status: "pending" },
    {
      $set: {
        status: "approved",
        reviewedBy: toObjectId(adminUserId) ?? undefined,
        reviewedAt: new Date(),
        adminNote: data.adminNote,
      },
    },
    { returnDocument: "after" },
  );

  if (!claimed) {
    const existing = await DeleteRequest.findById(id).lean();
    if (!existing) throw apiError(404, "Deletion request not found.");
    if (existing.status !== "approved") {
      throw apiError(409, "Only a pending deletion request can be approved.");
    }
    // Already approved: make sure the target is actually gone (idempotent retry).
    await permanentlyDeleteTarget(existing);
    return serialize(existing);
  }

  await permanentlyDeleteTarget(claimed);
  return claimed.toJSON();
}

/**
 * Rejects a pending request. No record was ever deleted, so the item
 * automatically returns to the owner's dashboard/history.
 */
export async function rejectDeleteRequest(
  adminUserId: string,
  id: string,
  data: ReviewDeleteRequestInput,
) {
  await connectToDatabase();

  const updated = await DeleteRequest.findOneAndUpdate(
    { _id: id, status: "pending" },
    {
      $set: {
        status: "rejected",
        reviewedBy: toObjectId(adminUserId) ?? undefined,
        reviewedAt: new Date(),
        adminNote: data.adminNote,
      },
    },
    { returnDocument: "after" },
  );

  if (!updated) {
    const existing = await DeleteRequest.findById(id).lean();
    if (!existing) throw apiError(404, "Deletion request not found.");
    throw apiError(409, "Only a pending deletion request can be rejected.");
  }

  return updated.toJSON();
}

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc)) as Record<string, unknown>;
}
