import mongoose from "mongoose";
import Cover from "@/models/Cover";
import connectToDatabase from "@/lib/mongodb";
import { ownerFilter, type Owner } from "@/lib/owner";
import { apiError, type Pagination } from "@/lib/http";
import type {
  CreateCoverInput,
  UpdateCoverInput,
} from "@/lib/validations/cover";

export type CoverListStatus = "active" | "archived" | "all";

/** IDs of this owner's covers hidden by a pending deletion request. */
async function pendingCoverIds(
  owner: Owner,
): Promise<mongoose.Types.ObjectId[] | null> {
  const { getPendingDeletionIds } = await import("@/services/deleteRequestService");
  const ids = (await getPendingDeletionIds(owner)).coverIds;
  return ids.length > 0 ? ids : null;
}

export async function createCover(owner: Owner, data: CreateCoverInput) {
  await connectToDatabase();

  const cover = await Cover.create({
    ...data,
    ownerType: owner.ownerType,
    userId: owner.ownerType === "user" ? owner.userId : undefined,
    anonymousId: owner.ownerType === "guest" ? owner.anonymousId : undefined,
    isArchived: false,
  });

  return cover.toJSON();
}

/**
 * Lists the owner's covers. "Active" (the default) excludes archived
 * covers and covers hidden by a pending deletion request.
 */
export async function listCovers(
  owner: Owner,
  status: CoverListStatus,
  pagination: Pagination,
) {
  await connectToDatabase();

  const filter: Record<string, unknown> = { ...ownerFilter(owner) };
  if (status === "active") filter.isArchived = false;
  if (status === "archived") filter.isArchived = true;

  const hiddenIds = await pendingCoverIds(owner);
  if (hiddenIds) filter._id = { $nin: hiddenIds };

  const [items, total] = await Promise.all([
    Cover.find(filter)
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Cover.countDocuments(filter),
  ]);

  return { items, total };
}

/** Finds one of the owner's covers; 404 if it is missing or not theirs. */
export async function getOwnedCover(owner: Owner, id: string) {
  await connectToDatabase();

  const cover = await Cover.findOne({ _id: id, ...ownerFilter(owner) });
  if (!cover) throw apiError(404, "Cover not found.");
  return cover;
}

export async function getCover(owner: Owner, id: string) {
  const cover = await getOwnedCover(owner, id);
  return cover.toJSON();
}

export async function updateCover(
  owner: Owner,
  id: string,
  data: UpdateCoverInput,
) {
  await connectToDatabase();

  // Only validated, whitelisted fields reach the update — ownership,
  // isArchived, and owner identifiers can never be mass-assigned.
  const cover = await Cover.findOneAndUpdate(
    { _id: id, ...ownerFilter(owner) },
    { $set: data },
    { returnDocument: "after", runValidators: true },
  );

  if (!cover) throw apiError(404, "Cover not found.");
  return cover.toJSON();
}

/** Archives a cover (isArchived=true). The record is never deleted here. */
export async function archiveCover(owner: Owner, id: string) {
  await connectToDatabase();

  const cover = await Cover.findOneAndUpdate(
    { _id: id, ...ownerFilter(owner) },
    { $set: { isArchived: true } },
    { returnDocument: "after" },
  );

  if (!cover) throw apiError(404, "Cover not found.");
  return cover.toJSON();
}

/** Restores an archived cover back to the active profile. */
export async function restoreCover(owner: Owner, id: string) {
  await connectToDatabase();

  const cover = await Cover.findOneAndUpdate(
    { _id: id, ...ownerFilter(owner) },
    { $set: { isArchived: false } },
    { returnDocument: "after" },
  );

  if (!cover) throw apiError(404, "Cover not found.");
  return cover.toJSON();
}
