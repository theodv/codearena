import { z } from "zod";
import { COMPARISONS } from "../game/judge";
import { TEST_CATEGORY_IDS } from "../game/categories";
const jsonValue: z.ZodType<unknown> = z.lazy(() =>
  z.union([
    z.string(),
    z.number().finite(),
    z.boolean(),
    z.null(),
    z.array(jsonValue),
    z.record(z.string(), jsonValue),
  ]),
);
export const puzzleSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  pattern: z.string().min(1),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  description: z.string().min(1),
  example: z.object({
    args: z.array(jsonValue),
    expected: jsonValue,
    explanation: z.string().min(1),
  }),
  comparison: z.enum(COMPARISONS).default("exact"),
  sourceProblem: z
    .object({
      id: z.string().min(1),
      title: z.string().min(1),
      url: z.url(),
      collections: z.array(z.enum(["grind75", "blind75"])).min(1),
    })
    .optional(),
  mode: z.enum(["repair", "break"]),
  buggyCode: z.string().min(1),
  referenceCode: z.string().min(1),
  testSuiteVersion: z.number().int().positive(),
  entrypoint: z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*$/),
  tests: z
    .array(
      z.object({
        args: z.array(jsonValue),
        expected: jsonValue,
        category: z.enum(TEST_CATEGORY_IDS),
      }),
    )
    .min(1)
    .refine(
      (tests) =>
        TEST_CATEGORY_IDS.every((category) =>
          tests.some((test) => test.category === category),
        ),
      "All five test categories must be covered",
    ),
  hint: z.string().min(1),
  hints: z
    .array(
      z.object({
        title: z.string().min(1),
        text: z.string().min(1),
        code: z.string().min(1).optional(),
      }),
    )
    .length(3),
  bugExplanation: z.string().min(1),
});
export const puzzleListSchema = z
  .array(puzzleSchema)
  .min(1)
  .refine(
    (p) => new Set(p.map((x) => x.id)).size === p.length,
    "Puzzle ids must be unique",
  );
export type Puzzle = z.infer<typeof puzzleSchema>;
