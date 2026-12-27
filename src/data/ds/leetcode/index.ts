// All 38 mapped LeetCode problems (Lessons 2–12).
import type { LeetCodeProblem } from "../../../types/content";
import linear from "./linear";
import searchHashTrees from "./searchHashTrees";

export const leetcodeProblems: LeetCodeProblem[] = [...linear, ...searchHashTrees];

export function getProblem(id: number): LeetCodeProblem | undefined {
  return leetcodeProblems.find((p) => p.id === id);
}

export function problemsForLesson(lesson: number): LeetCodeProblem[] {
  return leetcodeProblems.filter((p) => p.lessons.includes(lesson));
}
