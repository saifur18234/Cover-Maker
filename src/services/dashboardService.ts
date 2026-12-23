import Cover from "@/models/Cover";
import Generation from "@/models/Generation";
import DeleteRequest from "@/models/DeleteRequest";
import connectToDatabase from "@/lib/mongodb";
import { ownerFilter, type Owner } from "@/lib/owner";
import { getPendingDeletionIds } from "@/services/deleteRequestService";

/**
 * Real per-owner dashboard statistics from MongoDB — nothing hardcoded.
 * Archived covers are excluded from the active count, and items hidden
 * by a pending deletion request are excluded from lists and counts.
 */
export async function getDashboardStats(owner: Owner) {
  await connectToDatabase();

  const filter = ownerFilter(owner);
  const { coverIds, generationIds } = await getPendingDeletionIds(owner);

  const activeCoverFilter: Record<string, unknown> = {
    ...filter,
    isArchived: false,
  };
  if (coverIds.length > 0) activeCoverFilter._id = { $nin: coverIds };

  const generationFilter: Record<string, unknown> = { ...filter };
  if (generationIds.length > 0) generationFilter._id = { $nin: generationIds };

  const [
    totalActiveCovers,
    totalArchivedCovers,
    totalGenerations,
    recentCovers,
    recentGenerations,
    pendingDeletionRequests,
    totalDeletionRequests,
  ] = await Promise.all([
    Cover.countDocuments(activeCoverFilter),
    Cover.countDocuments({ ...filter, isArchived: true }),
    Generation.countDocuments(generationFilter),
    Cover.find(activeCoverFilter)
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Generation.find(generationFilter)
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    DeleteRequest.countDocuments({ ...filter, status: "pending" }),
    DeleteRequest.countDocuments(filter),
  ]);

  return {
    covers: {
      totalActive: totalActiveCovers,
      totalArchived: totalArchivedCovers,
    },
    generations: {
      total: totalGenerations,
    },
    deletionRequests: {
      pending: pendingDeletionRequests,
      total: totalDeletionRequests,
    },
    recentCovers,
    recentGenerations,
  };
}
