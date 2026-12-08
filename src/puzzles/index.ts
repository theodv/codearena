import data from "./puzzles.json";
import collections from "./collections.json";
import { puzzleListSchema } from "./schema";
export const arcadePuzzles = puzzleListSchema.parse(data);
export const collectionPuzzles = puzzleListSchema.parse(collections);
export const puzzles = puzzleListSchema.parse([...arcadePuzzles, ...collectionPuzzles]);
