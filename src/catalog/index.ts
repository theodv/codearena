import { z } from "zod";
import raw from "./problems.json";
export const collectionSchema = z.enum(["grind75", "blind75"]);
export type Collection = z.infer<typeof collectionSchema>;
const problemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  pattern: z.string().min(1),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  summary: z.string().min(20),
  problemUrl: z
    .string()
    .regex(/^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/),
  walkthroughUrl: z
    .string()
    .regex(/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]+$/)
    .optional(),
  collections: z.array(collectionSchema).min(1),
  grindRank: z.number().int().positive().optional(),
  blindRank: z.number().int().positive().optional(),
});
const catalogSchema = z.object({
  verifiedAt: z.string(),
  sources: z.array(
    z.object({
      id: collectionSchema,
      title: z.string(),
      url: z.string().url(),
      metadataUrl: z.string().url(),
    }),
  ),
  problems: z
    .array(problemSchema)
    .refine(
      (list) => new Set(list.map((p) => p.id)).size === list.length,
      "Duplicate catalog problem",
    ),
});
export const catalog = catalogSchema.parse(raw);
export type StudyProblem = z.infer<typeof problemSchema>;
export const studyPatterns = [
  ...new Set(catalog.problems.map((p) => p.pattern)),
].sort();
export function filterStudyProblems({
  collection = "all",
  query = "",
  pattern = "all",
}: {
  collection?: Collection | "all";
  query?: string;
  pattern?: string;
}): StudyProblem[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return catalog.problems
    .filter(
      (p) =>
        (collection === "all" || p.collections.includes(collection)) &&
        (pattern === "all" || p.pattern === pattern) &&
        words.every((word) =>
          `${p.title} ${p.pattern} ${p.summary}`.toLowerCase().includes(word),
        ),
    )
    .sort((a, b) =>
      collection === "grind75"
        ? (a.grindRank ?? 0) - (b.grindRank ?? 0)
        : collection === "blind75"
          ? (a.blindRank ?? 0) - (b.blindRank ?? 0)
          : a.title.localeCompare(b.title, "en"),
    );
}
