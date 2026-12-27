// Course metadata transcribed from the attached AAUP syllabi (Fall 2026/2027 forms).
// Section times, rooms and the original instructors are intentionally omitted.
import type { CourseMeta } from "../types/content";

export const instructor = {
  name: "Khalid Khader",
  department: "Department of Computer Science",
  faculty: "Faculty of Information Technology",
  university: "Arab American University",
  term: "Spring 2027",
};

export const dsCourse: CourseMeta = {
  id: "ds",
  code: "240112030",
  name: "Data Structures",
  short: "DS",
  faculty: "Faculty of Information Technology",
  department: "Computer Science Department",
  activity: "Lecture",
  creditHours: 3,
  prerequisite: "240112100 Programming Fundamentals II for IT",
  description:
    "Fundamental dynamic data structures including linear lists, queues, trees, and other linked structures; arrays, strings and hash tables. Storage management. Elementary principles of software engineering. Abstract data types.",
  clos: [
    { id: "CSLO1", verb: "Describe", text: "linear and non-linear data structures (stacks, queues, lists, trees, hash tables, etc.)." },
    { id: "CSLO2", verb: "Choose", text: "appropriate data structures for solving problems." },
    { id: "CSLO3", verb: "Implement", text: "data structures." },
    { id: "CSLO4", verb: "Employ", text: "the concepts of the data structures to solve the related problems." },
  ],
  assessments: [
    { tool: "Midterm", weight: 30, clos: "3" },
    { tool: "Final Exam", weight: 50, clos: "4" },
    { tool: "Quiz #2", weight: 10, clos: "2", week: "10" },
    { tool: "Quiz #1", weight: 10, clos: "1" },
  ],
  schedule: [
    { week: "1", topic: "Primitive data types, user type, abstract data type and generalization (templates)", material: "Ch. 2", clos: "1" },
    { week: "2", topic: "Introduction to Stacks", material: "Ch. 2", clos: "1" },
    { week: "3", topic: "Queues", material: "Ch. 3", clos: "1" },
    { week: "4", topic: "Linked Lists", material: "Ch. 4", clos: "1,3" },
    { week: "5", topic: "Linked Lists", material: "Ch. 4", clos: "1,3" },
    { week: "6", topic: "Linked Stacks and Queues · Quiz #1 (Ch. 2, 3, 4)", material: "Ch. 4", clos: "2,3" },
    { week: "7", topic: "Linked Stacks and Queues", material: "Ch. 4", clos: "2,3" },
    { week: "8", topic: "Midterm (Ch. 2, 3, 4) · Lists based on array", material: "Ch. 6", clos: "2,3" },
    { week: "9", topic: "Lists based on linked list", material: "Ch. 6", clos: "2,3" },
    { week: "10", topic: "Doubly linked list, list based on doubly linked list · Recursion · Quiz #2 (Ch. 5, 6)", material: "Ch. 5, 6", clos: "2,3,4" },
    { week: "11", topic: "Searching", material: "Ch. 7", clos: "2,4" },
    { week: "12", topic: "Hashing", material: "Ch. 9", clos: "2,3,4" },
    { week: "13", topic: "Hashing", material: "Ch. 9", clos: "2,3,4" },
    { week: "14", topic: "Binary Trees", material: "Ch. 10", clos: "1,3,4" },
    { week: "15", topic: "Binary Trees", material: "Ch. 10", clos: "1,3,4" },
    { week: "16", topic: "Final Exam", material: "Ch. 4, 5, 6, 7, 9, 10", clos: "4" },
  ],
  textbook: "C++ Plus Data Structures, Nell Dale, Chip Weems, Tim Richards",
  reference: "Data Structures Using C++, D. S. Malik",
  accent: "indigo",
  status: "ready",
};

export const asmCourse: CourseMeta = {
  id: "asm",
  code: "230215130",
  name: "Assembly Programming Lab",
  short: "ASM",
  faculty: "Faculty of Engineering",
  department: "Computer Systems Engineering Department",
  activity: "Lab",
  creditHours: 1,
  prerequisite:
    "230213220 Advanced Digital Systems Design, 230213240 Microprocessor Systems & Applications, 230812210 Computer Architecture and Organization",
  description:
    "Basic processor architecture, registers, and instruction formats. Basic instructions, instruction types, and assembler directives. Using assembly as embedded code. Basic assembly program structure and segments and using assembler and linker, addressing modes, interrupts, and I/O instructions. Using the debug program.",
  clos: [
    { id: "CSLO1", verb: "Understand", text: "the working knowledge of 8086 basic instructions, types, and directives." },
    { id: "CSLO2", verb: "Develop", text: "8086 assembly programs to accomplish a given task via TASM & BIOS functions." },
    { id: "CSLO3", verb: "Recognize", text: "specific data formats and conversions, and demonstrate those appropriate requirements in designing the software code." },
  ],
  assessments: [
    { tool: "Midterm", weight: 35, clos: "1,2", week: "8" },
    { tool: "Final Exam", weight: 50, clos: "1,2,3", week: "16" },
    { tool: "Lab", weight: 15, clos: "1,2,3" },
  ],
  schedule: [
    { week: "1", topic: "Introduction", material: "Lab manual, 8086 instruction sheet, BIOS INT documentation", clos: "1" },
    { week: "2", topic: "TASM tutorial", clos: "1,2" },
    { week: "3", topic: "Build and run simple examples (INT 21h)", clos: "1,2" },
    { week: "4", topic: "Turbo Debugger: tracing", clos: "1" },
    { week: "5", topic: "Develop programs with basic I/O", clos: "1,2,3" },
    { week: "6", topic: "Arithmetic and logic instructions", clos: "1,2,3" },
    { week: "7", topic: "Loops", clos: "1,2,3" },
    { week: "8", topic: "Midterm", clos: "" },
    { week: "9", topic: "ASCII ↔ binary conversion, part 1", clos: "1,2,3" },
    { week: "10", topic: "ASCII ↔ binary conversion, part 2", clos: "1,2,3" },
    { week: "11", topic: "Addressing modes", clos: "1,2,3" },
    { week: "12", topic: "Stacks and subroutines", clos: "1,2,3" },
    { week: "13", topic: "Graphics using INT 10h", clos: "1,2,3" },
    { week: "14", topic: "Graphics applications", clos: "1,2,3" },
    { week: "15", topic: "Software applications", clos: "1,2,3" },
    { week: "16", topic: "Final Exam", clos: "" },
  ],
  textbook: "Lab Manual",
  reference: "8086 Instruction Sheet; BIOS INT documentation",
  accent: "amber",
  status: "ready",
};

export const twCourse: CourseMeta = {
  id: "tw",
  code: "230212300",
  name: "Technical Writing",
  short: "TW",
  faculty: "Faculty of Engineering",
  department: "Computer Systems Engineering Department",
  activity: "Lecture",
  creditHours: 1,
  prerequisite: "None",
  description:
    "Technical Writing aims to develop students' communicative competence in workplace English. The goal is to prepare students to communicate in English with international employers, business partners, and clients. Students learn to communicate effectively and politely in a variety of written professional contexts, including emails, memos, CVs, cover letters, reports, and proposals.",
  clos: [
    { id: "CSLO1", verb: "Produce", text: "clear organized compositions in professional context using emails, memos, CV, and cover letters." },
    { id: "CSLO2", verb: "Produce", text: "concise, complete, and accurate reports and proposals." },
    { id: "CSLO3", verb: "Produce", text: "clear, organized, and persuasive presentations." },
  ],
  assessments: [
    { tool: "Midterm", weight: 30, clos: "1" },
    { tool: "Assignment", weight: 25, clos: "1" },
    { tool: "Final Exam", weight: 45, clos: "1" },
  ],
  schedule: [
    { week: "1", topic: "What is technical writing", material: "Slides 1: What is technical writing", clos: "1" },
    { week: "2", topic: "Elements of technical writing", material: "Slides 1: Elements of technical writing", assignment: "Write an article \"What is technical writing?\"", clos: "1" },
    { week: "3", topic: "Referencing and citation", material: "In-class activity", clos: "1" },
    { week: "4", topic: "Emails and memos", material: "Slides 2: Emails and memos", assignment: "Write an email to the dean", clos: "1" },
    { week: "5", topic: "CV and cover letter", material: "Slides 3", assignment: "Create your first CV", clos: "1" },
    { week: "6", topic: "IT job description", material: "In-class activity", clos: "1" },
    { week: "7", topic: "Description of a product or a service", material: "Slides 4", assignment: "Write about a product", clos: "1" },
    { week: "8", topic: "Description challenge", material: "Slides 5", assignment: "In-class activity", clos: "1" },
    { week: "9", topic: "Midterm exam", material: "Slides 1–5", clos: "1" },
    { week: "10", topic: "Reports: general structure", material: "Slides 7", clos: "2" },
    { week: "11", topic: "Senior project report", material: "Slides 7", clos: "2" },
    { week: "12", topic: "Senior project reports, continued", material: "Slides 7", assignment: "In-class activity", clos: "2" },
    { week: "13", topic: "Senior project report: in-class activity", material: "Slides 7", clos: "2" },
    { week: "14", topic: "Making good presentations", material: "Slides 8", assignment: "Make a good presentation", clos: "3" },
    { week: "15", topic: "Making good presentations", material: "In-class activity", clos: "3" },
    { week: "16", topic: "Final exam", material: "Slides 1–8", clos: "1,2,3" },
  ],
  textbook: "The Elements of Technical Writing, Blake & Bly (Longman)",
  reference: "Course presentation slides topics 1–8; Senior Project I and II report templates",
  accent: "emerald",
  status: "phase3",
};

export const courses: CourseMeta[] = [dsCourse, asmCourse, twCourse];

export function getCourse(id: string): CourseMeta | undefined {
  return courses.find((c) => c.id === id);
}
