// All modules of the UNIX Lab: Labs 8-14 (75% of the final), then the reviews
// of the midterm material (25%). Correct options are spread over A-D.
import { balanceAnswers } from "../../lib/balanceAnswers";
import lab8 from "./lab8";
import lab9 from "./lab9";
import lab10 from "./lab10";
import lab11 from "./lab11";
import lab12 from "./lab12";
import lab13 from "./lab13";
import lab14 from "./lab14";
import review1 from "./review1";
import review2 from "./review2";
import review3 from "./review3";
import review4 from "./review4";

export const unixLessons = balanceAnswers([lab8, lab9, lab10, lab11, lab12, lab13, lab14, review1, review2, review3, review4]);
export const getUnixLesson = (n: number) => unixLessons.find((l) => l.number === n);
/** "Lab 8" or "Review 2". */
export const unixTag = (n: number) => getUnixLesson(n)?.tag ?? "";
