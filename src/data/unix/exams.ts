// Exams of the UNIX Lab course. To hide a past exam, remove it from this list.
import type { UnixExam } from "../../types/content";
import { mid2026, mid2026b } from "./examsPast";
import { drillExam, final1, final2 } from "./examsPractice";

export const unixExams: UnixExam[] = [final1, final2, drillExam, mid2026, mid2026b];
export const getUnixExam = (id: string) => unixExams.find((e) => e.id === id);
