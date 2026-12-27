// All Technical Writing modules in order (week 9 is the midterm), with the
// correct options spread over A-D, and every template.
import { balanceAnswers } from "../../lib/balanceAnswers";
import lesson01 from "./lesson01";
import lesson02 from "./lesson02";
import lesson03 from "./lesson03";
import lesson04 from "./lesson04";
import lesson05 from "./lesson05";
import lesson06 from "./lesson06";
import lesson07 from "./lesson07";
import lesson08 from "./lesson08";
import lesson10 from "./lesson10";
import lesson11 from "./lesson11";
import lesson12 from "./lesson12";
import lesson13 from "./lesson13";
import lesson14 from "./lesson14";
import lesson15 from "./lesson15";
import { templatesA } from "./templatesA";
import { templatesB } from "./templatesB";

export const twLessons = balanceAnswers([lesson01, lesson02, lesson03, lesson04, lesson05, lesson06, lesson07, lesson08, lesson10, lesson11, lesson12, lesson13, lesson14, lesson15]);
export const getTwLesson = (n: number) => twLessons.find((l) => l.number === n);
export const twTemplates = [...templatesA, ...templatesB];
