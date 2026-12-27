// Spreads the correct option evenly over A-D across a whole course, so students
// can't score by guessing one letter. The result is deterministic: everyone sees
// the same order, and saved attempts stay valid.
//
// Questions whose options or explanation mention a letter ("(A)", "option C")
// keep the order written in the data file.
import type { Lesson } from "../types/content";

interface Choice {
  options: string[];
  answer: number;
  explanation: string;
}

const mentionsLetter = (c: Choice) => /\([A-D]\)|\boption [A-D]\b/i.test([c.explanation, ...c.options].join(" "));

function moveAnswer<T extends Choice>(c: T, to: number): T {
  const options = [...c.options];
  [options[c.answer], options[to]] = [options[to], options[c.answer]];
  return { ...c, options, answer: to };
}

export function balanceAnswers<L extends Pick<Lesson, "check" | "quiz">>(lessons: L[]): L[] {
  const used = [0, 0, 0, 0];
  const all: Choice[] = lessons.flatMap((l) => [l.check, ...l.quiz.filter((q) => q.kind === "mcq" || q.kind === "bugfix")]);
  all.filter(mentionsLetter).forEach((c) => used[c.answer]++);

  let seed = 2027;
  const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;

  const place = <T extends Choice>(c: T): T => {
    if (mentionsLetter(c)) return c;
    const slots = c.options.map((_, i) => i);
    const least = Math.min(...slots.map((i) => used[i]));
    // Any letter within 2 of the least used one, so the order isn't predictable.
    const pool = slots.filter((i) => used[i] <= least + 2);
    const to = pool[Math.floor(random() * pool.length)];
    used[to]++;
    return moveAnswer(c, to);
  };

  return lessons.map((l) => ({
    ...l,
    check: place(l.check),
    quiz: l.quiz.map((q) => (q.kind === "mcq" || q.kind === "bugfix" ? place(q) : q)),
  }));
}
