import Template from "@/models/Template";
import connectToDatabase from "@/lib/mongodb";
import { apiError, type Pagination } from "@/lib/http";
import type {
  CreateTemplateInput,
  UpdateTemplateInput,
} from "@/lib/validations/template";

/**
 * Templates are primarily static (classic / elegant / minimal, as used by
 * the Create Cover page). The Template collection only overrides them
 * once an admin creates active records there; until then the static
 * defaults below are served.
 */
export const DEFAULT_TEMPLATES = [
  {
    slug: "classic",
    name: "Classic Academic",
    description: "Traditional academic cover with a double border.",
    institutionTypes: ["college", "university"],
    isActive: true,
  },
  {
    slug: "elegant",
    name: "Elegant Blue",
    description: "Blue-accented elegant cover design.",
    institutionTypes: ["college", "university"],
    isActive: true,
  },
  {
    slug: "minimal",
    name: "Minimal Clean",
    description: "Clean minimal cover design.",
    institutionTypes: ["college", "university"],
    isActive: true,
  },
  {
    slug: "minimalist",
    name: "Minimalist",
    description: "Text-only minimalist cover design without a logo.",
    institutionTypes: ["college", "university"],
    isActive: true,
  },
] as const;

/**
 * Slugs that must exist as database records. (The "minimalist" design is
 * served from the static defaults only and intentionally not seeded.)
 */
const SEEDED_SLUGS = ["classic", "elegant", "minimal"] as const;

/**
 * Idempotently ensures database records exist for the classic, elegant,
 * and minimal templates, using the existing schema and default metadata.
 *
 * Safety properties:
 * - Only slugs with no existing record are inserted ($setOnInsert), so
 *   repeated runs never create duplicates (slug also has a unique index)
 *   and never overwrite admin edits or activation state.
 * - New records are created inactive (isActive=false, overriding the
 *   schema default): initialization never activates a template on its
 *   own. Activation stays an explicit admin action. While no record is
 *   active the public API keeps serving the static defaults below.
 */
export async function ensureDefaultTemplates(): Promise<void> {
  await connectToDatabase();

  for (const slug of SEEDED_SLUGS) {
    const defaults = DEFAULT_TEMPLATES.find((t) => t.slug === slug);
    if (!defaults) continue;

    try {
      await Template.updateOne(
        { slug },
        {
          $setOnInsert: {
            name: defaults.name,
            slug: defaults.slug,
            description: defaults.description,
            institutionTypes: [...defaults.institutionTypes],
            isActive: false,
          },
        },
        { upsert: true },
      );
    } catch (error) {
      // Lost a concurrent-insert race against the unique slug index:
      // the record now exists, which is exactly the desired end state.
      if ((error as { code?: number } | null)?.code !== 11000) throw error;
    }
  }
}

export async function listActiveTemplates() {
  await ensureDefaultTemplates();

  const templates = await Template.find({ isActive: true })
    .sort({ createdAt: 1 })
    .lean();

  if (templates.length === 0) return DEFAULT_TEMPLATES;
  return templates;
}

export async function listAllTemplates(pagination: Pagination) {
  await ensureDefaultTemplates();

  const [items, total] = await Promise.all([
    Template.find({})
      .sort({ createdAt: 1 })
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean(),
    Template.countDocuments({}),
  ]);

  return { items, total };
}

export async function createTemplate(data: CreateTemplateInput) {
  await connectToDatabase();

  const template = await Template.create({
    ...data,
    isActive: data.isActive ?? true,
    institutionTypes: data.institutionTypes ?? ["college", "university"],
  });

  return template.toJSON();
}

export async function updateTemplate(id: string, data: UpdateTemplateInput) {
  await connectToDatabase();

  const template = await Template.findByIdAndUpdate(
    id,
    { $set: data },
    { returnDocument: "after", runValidators: true },
  );

  if (!template) throw apiError(404, "Template not found.");
  return template.toJSON();
}

/** Deactivates a template (soft delete; the record is retained). */
export async function deactivateTemplate(id: string) {
  await connectToDatabase();

  const template = await Template.findByIdAndUpdate(
    id,
    { $set: { isActive: false } },
    { returnDocument: "after" },
  );

  if (!template) throw apiError(404, "Template not found.");
  return template.toJSON();
}
