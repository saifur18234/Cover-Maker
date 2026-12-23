import mongoose from "mongoose";
import Cover from "@/models/Cover";
import Generation from "@/models/Generation";
import DeleteRequest from "@/models/DeleteRequest";
import Template from "@/models/Template";
import connectToDatabase from "@/lib/mongodb";
import type { Pagination } from "@/lib/http";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Overall platform statistics (admin only; enforced by the routes). */
export async function getAdminStats() {
  await connectToDatabase();

  const users = mongoose.connection.db?.collection("user");

  const [
    totalUsers,
    totalCovers,
    activeCovers,
    archivedCovers,
    totalGenerations,
    pendingDeletionRequests,
    totalDeletionRequests,
    activeTemplates,
  ] = await Promise.all([
    users ? users.countDocuments({}) : Promise.resolve(0),
    Cover.countDocuments({}),
    Cover.countDocuments({ isArchived: false }),
    Cover.countDocuments({ isArchived: true }),
    Generation.countDocuments({}),
    DeleteRequest.countDocuments({ status: "pending" }),
    DeleteRequest.countDocuments({}),
    Template.countDocuments({ isActive: true }),
  ]);

  return {
    users: { total: totalUsers },
    covers: {
      total: totalCovers,
      active: activeCovers,
      archived: archivedCovers,
    },
    generations: { total: totalGenerations },
    deletionRequests: {
      pending: pendingDeletionRequests,
      total: totalDeletionRequests,
    },
    templates: { active: activeTemplates },
  };
}

/**
 * Lists Better Auth users with only safe account fields — never password
 * hashes (those live in the separate account collection and are not
 * selected here either).
 */
export async function listUsers(pagination: Pagination, search?: string) {
  await connectToDatabase();

  const users = mongoose.connection.db?.collection("user");
  if (!users) return { items: [], total: 0 };

  const filter: Record<string, unknown> = {};
  if (search) {
    const pattern = new RegExp(escapeRegExp(search), "i");
    filter.$or = [{ name: pattern }, { email: pattern }];
  }

  const [docs, total] = await Promise.all([
    users
      .find(filter, {
        projection: {
          _id: 1,
          name: 1,
          email: 1,
          emailVerified: 1,
          image: 1,
          role: 1,
          createdAt: 1,
          updatedAt: 1,
        },
      })
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .toArray(),
    users.countDocuments(filter),
  ]);

  const items = docs.map((user) => ({
    id: String(user._id),
    name: user.name ?? null,
    email: user.email ?? null,
    emailVerified: Boolean(user.emailVerified),
    image: user.image ?? null,
    role: user.role ?? "user",
    createdAt: user.createdAt ?? null,
    updatedAt: user.updatedAt ?? null,
  }));

  return { items, total };
}

export async function listAllCovers(
  pagination: Pagination,
  filters: {
    ownerType?: string;
    isArchived?: string;
    templateId?: string;
    search?: string;
  },
) {
  await connectToDatabase();

  const filter: Record<string, unknown> = {};
  if (filters.ownerType) filter.ownerType = filters.ownerType;
  if (filters.templateId) filter.templateId = filters.templateId;
  if (filters.isArchived === "true") filter.isArchived = true;
  if (filters.isArchived === "false") filter.isArchived = false;
  if (filters.search) {
    const pattern = new RegExp(escapeRegExp(filters.search), "i");
    filter.$or = [
      { studentName: pattern },
      { institutionName: pattern },
      { courseName: pattern },
      { courseCode: pattern },
      { examTitle: pattern },
      { department: pattern },
    ];
  }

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

export async function listAllGenerations(
  pagination: Pagination,
  filters: { ownerType?: string; templateId?: string; search?: string },
) {
  await connectToDatabase();

  const filter: Record<string, unknown> = {};
  if (filters.ownerType) filter.ownerType = filters.ownerType;
  if (filters.templateId) filter.templateId = filters.templateId;
  if (filters.search) {
    const pattern = new RegExp(escapeRegExp(filters.search), "i");
    const orConditions: Record<string, unknown>[] = [
      { "coverData.studentName": pattern },
      { "coverData.institutionName": pattern },
      { "coverData.courseName": pattern },
      { "coverData.courseCode": pattern },
      { "coverData.examTitle": pattern },
    ];
    // Allow matching an exact record/cover/user ObjectId as well.
    if (/^[0-9a-fA-F]{24}$/.test(filters.search)) {
      const oid = new mongoose.Types.ObjectId(filters.search);
      orConditions.push({ _id: oid }, { coverId: oid }, { userId: oid });
    }
    filter.$or = orConditions;
  }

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
