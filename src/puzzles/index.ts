import data from "./puzzles.json";
import { puzzleListSchema } from "./schema";
export const puzzles = puzzleListSchema.parse(data);
