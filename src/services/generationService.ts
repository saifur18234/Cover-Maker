import Generation from "@/models/Generation";
import Cover from "@/models/Cover";
import connectToDatabase from "@/lib/mongodb";
import { ownerFilter, type Owner } from "@/lib/owner";
import { apiError, type Pagination } from "@/lib/http";
import { getPendingDeletionIds } from "@/services/deleteRequestService";
import type { CreateGenerationInput } from "@/lib/validations/generation";

/**
 * Records a successful PDF generation. Callers must invoke this only
 * after the PDF has actually been generated/downloaded.
 *
 * Re-posting the same idempotencyKey for the same owner returns the
 * existing record instead of creating a duplicate.
 */
export async function createGeneration(
  owner: Owner,
  data: CreateGenerationInput,
) {
  await connectToDatabase();

  if (data.coverId) {
    const cover = await Cover.findOne({
      _id: data.coverId,
      ...ownerFilter(owner),
    })
      .select("_id")
      .lean();
    if (!cover) throw apiError(404, "Cover not found.");
  }

  if (data.idempotencyKey) {
    const existing = await Generation.findOne({
      idempotencyKey: data.idempotencyKey,
      ...ownerFilter(owner),
    }).lean();
    if (existing) return { generation: serialize(existing), deduplicated: true };
  }

  try {
    const generation = await Generation.create({
      ownerType: owner.ownerType,
      userId: owner.ownerType === "user" ? owner.userId : undefined,
      anonymousId: owner.ownerType === "guest" ? owner.anonymousId : undefined,
      coverId: data.coverId ?? undefined,
      idempotencyKey: data.idempotencyKey,
      templateId: data.templateId,
      coverData: data.coverData,
    });
    return { generation: generation.toJSON(), deduplicated: false };
  } catch (error) {
    // Lost a race with the same idempotencyKey — return the winner.
    if (
      data.idempotencyKey &&
      (error as { code?: number } | null)?.code === 11000
    ) {
      const existing = await Generation.findOne({
        idempotencyKey: data.idempotencyKey,
        ...ownerFilter(owner),
      }).lean();
      if (existing) return { generation: serialize(existing), deduplicated: true };
    }
    throw error;
  }
}

function serialize(doc: unknown) {
  return JSON.parse(JSON.stringify(doc)) as Record<string, unknown>;
}

/** Lists the owner's generation history (pending-deletion items hidden). */
export async function listGenerations(
  owner: Owner,
  pagination: Pagination,
  templateId?: string,
) {
  await connectToDatabase();

  const filter: Record<string, unknown> = { ...ownerFilter(owner) };
  if (templateId) filter.templateId = templateId;

  const { generationIds } = await getPendingDeletionIds(owner);
  if (generationIds.length > 0) filter._id = { $nin: generationIds };

  const [items, total] = await Promise.all([
    Generation.find(filter)
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Generation.countDocuments(filter),
  ]);

  return { items, total };
}

/** Finds one of the owner's generations; 404 if missing or not theirs. */
export async function getGeneration(owner: Owner, id: string) {
  await connectToDatabase();

  const generation = await Generation.findOne({
    _id: id,
    ...ownerFilter(owner),
  }).lean();

  if (!generation) throw apiError(404, "Generation not found.");
  return serialize(generation);
}
