// Student progress model (localStorage). A lesson's progress counts:
// "reviewed" checkbox + quiz submitted + each lab passed.
import { useStored, readStore } from "./storage";

/** What progress needs to know about a lesson of any course. */
interface Tracked {
  id: string;
  labs: { id: string }[];
}

export interface QuizAttempt {
  answers: Record<number, string>; // question index -> answer text / option index
  selfScores: Record<number, number>; // short-answer self-assessment (0..max)
  submitted: boolean;
  score: number;
  max: number;
  at: number;
}

export interface ProgressState {
  reviewed: Record<string, boolean>; // lessonId -> reviewed
  labsPassed: Record<string, boolean>; // labId -> passed all tests
  quizBest: Record<string, number>; // lessonId -> best score
  leetcodeSolved: Record<string, boolean>; // problem id -> solved
  lastVisited: Record<string, string>; // courseId -> route path
}

const EMPTY: ProgressState = { reviewed: {}, labsPassed: {}, quizBest: {}, leetcodeSolved: {}, lastVisited: {} };

export function useProgress() {
  const [state, setState] = useStored<ProgressState>("progress", EMPTY);
  const s = { ...EMPTY, ...state };
  const patch = <K extends keyof ProgressState>(k: K, id: string, v: ProgressState[K][string]) =>
    setState((prev) => {
      const p = { ...EMPTY, ...prev };
      return { ...p, [k]: { ...p[k], [id]: v } };
    });
  return {
    state: s,
    setReviewed: (lessonId: string, v: boolean) => patch("reviewed", lessonId, v),
    setLabPassed: (labId: string) => patch("labsPassed", labId, true),
    setQuizBest: (lessonId: string, score: number) => {
      const prev = s.quizBest[lessonId] ?? -1;
      if (score > prev) patch("quizBest", lessonId, score);
    },
    setSolved: (id: number, v: boolean) => patch("leetcodeSolved", String(id), v),
    setLastVisited: (courseId: string, path: string) => {
      if (readStore<ProgressState>("progress", EMPTY).lastVisited?.[courseId] !== path) patch("lastVisited", courseId, path);
    },
  };
}

export function lessonProgress(lesson: Tracked, s: ProgressState): { done: number; total: number } {
  const total = 2 + lesson.labs.length;
  let done = 0;
  if (s.reviewed[lesson.id]) done++;
  if (s.quizBest[lesson.id] !== undefined) done++;
  for (const lab of lesson.labs) if (s.labsPassed[lab.id]) done++;
  return { done, total };
}

export function courseProgress(lessons: Tracked[], s: ProgressState): number {
  let done = 0;
  let total = 0;
  for (const l of lessons) {
    const p = lessonProgress(l, s);
    done += p.done;
    total += p.total;
  }
  return total ? done / total : 0;
}
