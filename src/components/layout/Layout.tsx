import { lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  BookMarked,
  BookOpen,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  Cpu,
  Eye,
  EyeOff,
  GraduationCap,
  LayoutGrid,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  Presentation,
  Quote,
  SquareTerminal,
  Sun,
  Trophy,
  Type,
} from "lucide-react";
import { useSettings } from "../../context/SettingsContext";
import { ErrorBoundary } from "../common/ErrorBoundary";
import { GlobalSearch } from "../common/GlobalSearch";
import { courses, getCourse, instructor } from "../../data/courses";
import { asmLessons } from "../../data/asm";
import { dsLessons } from "../../data/ds";
import { twLessons } from "../../data/tw";
import { unixLessons } from "../../data/unix";
import { useNarrow } from "../../hooks/useNarrow";
import { lessonProgress, useProgress } from "../../lib/progress";

const InstructionDrawer = lazy(() => import("../asm/InstructionDrawer"));
const CommandDrawer = lazy(() => import("../unix/CommandDrawer"));

function IconButton(props: { onClick: () => void; title: string; active?: boolean; disabled?: boolean; children: ReactNode; label?: string }) {
  return (
    <button
      type="button"
      title={props.title}
      onClick={props.onClick}
      disabled={props.disabled}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
        props.active
          ? "bg-indigo-600 text-white hover:bg-indigo-500"
          : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
    >
      {props.children}
      {props.label && <span className="hidden lg:inline">{props.label}</span>}
    </button>
  );
}

function TopBar({ courseId, sidebarOpen, onToggleSidebar, onSheet }: { courseId?: string; sidebarOpen: boolean; onToggleSidebar: () => void; onSheet?: () => void }) {
  const s = useSettings();
  const course = courseId ? getCourse(courseId) : undefined;
  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="flex h-14 items-center gap-1 px-2 sm:gap-3 sm:px-4">
        {course && (
          <button
            type="button"
            title={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
            aria-expanded={sidebarOpen}
            onClick={onToggleSidebar}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
          </button>
        )}
        <Link to="/" className="flex shrink-0 items-center gap-2 font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <GraduationCap size={18} />
          </span>
          <span className="hidden sm:inline">Teaching Hub</span>
        </Link>
        {course && (
          <Link to={`/${course.id}`} className="hidden truncate text-sm text-slate-500 hover:text-slate-800 md:inline dark:hover:text-slate-200">
            / {course.name} <span className="font-mono text-xs">({course.code})</span>
          </Link>
        )}
        <div className="mx-auto flex min-w-0 flex-1 justify-center px-1 sm:px-2">
          <GlobalSearch />
        </div>
        <div className="flex shrink-0 items-center sm:gap-1">
          {onSheet && (
            <IconButton onClick={onSheet} title={courseId === "asm" ? "8086 instruction sheet" : "Command reference"} label={courseId === "asm" ? "Instructions" : "Commands"}>
              <BookMarked size={18} />
            </IconButton>
          )}
          <IconButton onClick={s.toggleLecture} title="Lecture / Presentation Mode (bigger text, step with ← →)" active={s.lectureMode} label="Lecture">
            <Presentation size={18} />
          </IconButton>
          {s.lectureMode && (
            <IconButton onClick={() => s.set({ lectureXL: !s.lectureXL })} title="Extra-large projector text" active={s.lectureXL}>
              <Type size={18} />
            </IconButton>
          )}
          <IconButton
            onClick={() => s.set({ revealAll: !s.revealAll })}
            title={s.lectureMode ? "Answers stay hidden in Lecture Mode (reveal one at a time)" : s.revealAll ? "Hide all answer keys" : "Show all answer keys (self-study)"}
            active={s.answersOpen}
            disabled={s.lectureMode}
            label={s.answersOpen ? "Answers shown" : "Answers hidden"}
          >
            {s.answersOpen ? <Eye size={18} /> : <EyeOff size={18} />}
          </IconButton>
          <IconButton onClick={s.toggleTheme} title={s.theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
            {s.theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </IconButton>
        </div>
      </div>
    </header>
  );
}

function SideLink({ to, children, end }: { to: string; children: ReactNode; end?: boolean }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition ${
          isActive
            ? "bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
            : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        }`
      }
    >
      {children}
    </NavLink>
  );
}

function SideHead({ children }: { children: ReactNode }) {
  return <div className="px-3 pt-4 pb-1 text-xs font-semibold tracking-wide text-slate-400 uppercase">{children}</div>;
}

function LessonLinks({ base, lessons, mark = "" }: { base: string; mark?: string; lessons: { id: string; number: number; title: string; labs: { id: string }[] }[] }) {
  const { state } = useProgress();
  return lessons.map((l) => {
    const p = lessonProgress(l, state);
    return (
      <SideLink key={l.id} to={`${base}/lesson/${l.number}`}>
        <span className="w-5 shrink-0 text-right font-mono text-xs text-slate-400">
          {mark}
          {l.number}
        </span>
        <span className="min-w-0 flex-1 truncate">{l.title}</span>
        {p.done === p.total ? (
          <CheckCircle2 size={15} className="shrink-0 text-emerald-500" />
        ) : p.done > 0 ? (
          <span className="shrink-0 font-mono text-[0.65rem] text-slate-400">
            {p.done}/{p.total}
          </span>
        ) : null}
      </SideLink>
    );
  });
}

function Sidebar({ courseId, drawer }: { courseId: string; drawer: boolean }) {
  const course = getCourse(courseId)!;
  return (
    <aside
      className={`no-print top-14 h-[calc(100vh-3.5rem)] w-72 shrink-0 ${drawer ? "fixed left-0 z-30 shadow-xl" : "sticky"} overflow-y-auto border-r border-slate-200 bg-white px-3 py-4 dark:border-slate-800 dark:bg-slate-950`}
    >
      <div className="mb-3 px-3">
        <div className="text-xs font-semibold tracking-wide text-slate-400 uppercase">{course.code}</div>
        <div className="font-semibold">{course.name}</div>
      </div>
      <nav className="space-y-0.5">
        <SideLink to={`/${courseId}`} end>
          <LayoutGrid size={16} /> Course overview
        </SideLink>
        {courseId === "ds" && (
          <>
            <SideLink to="/ds/cheatsheet">
              <BookOpen size={16} /> Python Bridge cheat sheet
            </SideLink>
            <SideLink to="/ds/leetcode">
              <Trophy size={16} /> LeetCode Practice
            </SideLink>
            <SideHead>Lessons</SideHead>
            <LessonLinks base="/ds" lessons={dsLessons} />
          </>
        )}
        {courseId === "asm" && (
          <>
            <SideLink to="/asm/workbench">
              <Cpu size={16} /> 8086 Workbench
            </SideLink>
            <SideLink to="/asm/reference">
              <BookMarked size={16} /> 8086 Reference
            </SideLink>
            <SideLink to="/asm/tools">
              <Calculator size={16} /> Converters & tools
            </SideLink>
            <SideHead>Modules</SideHead>
            <LessonLinks base="/asm" lessons={asmLessons} />
          </>
        )}
        {courseId === "tw" && (
          <>
            <SideLink to="/tw/studio">
              <PenLine size={16} /> Writing studio
            </SideLink>
            <SideLink to="/tw/reference">
              <Quote size={16} /> Phrases, IEEE & templates
            </SideLink>
            <SideHead>Modules by week</SideHead>
            <LessonLinks base="/tw" lessons={twLessons} />
          </>
        )}
        {courseId === "unix" && (
          <>
            <SideLink to="/unix/plan">
              <CalendarCheck size={16} /> Plan for the final
            </SideLink>
            <SideLink to="/unix/terminal">
              <SquareTerminal size={16} /> Practice terminal
            </SideLink>
            <SideLink to="/unix/exams">
              <ClipboardCheck size={16} /> Exam practice
            </SideLink>
            <SideLink to="/unix/reference">
              <BookMarked size={16} /> Command reference
            </SideLink>
            <SideHead>Labs · 75% of the final</SideHead>
            <LessonLinks base="/unix" lessons={unixLessons.filter((l) => l.part === "final")} />
            <SideHead>Midterm review · 25%</SideHead>
            <LessonLinks base="/unix" lessons={unixLessons.filter((l) => l.part === "midterm")} mark="R" />
          </>
        )}
      </nav>
      <div className="mt-6 border-t border-slate-200 px-3 pt-4 text-xs text-slate-400 dark:border-slate-800">
        <div className="mb-1 font-semibold text-slate-500">Other courses</div>
        {courses
          .filter((c) => c.id !== courseId)
          .map((c) => (
            <Link key={c.id} to={`/${c.id}`} className="block py-0.5 hover:text-indigo-600">
              <Code2 size={12} className="mr-1 inline" />
              {c.name}
            </Link>
          ))}
      </div>
    </aside>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const loc = useLocation();
  const s = useSettings();
  const { setLastVisited } = useProgress();
  // On phones the sidebar is a slide-over drawer that starts closed and closes
  // after navigation; it never changes the saved desktop preference.
  const narrow = useNarrow();
  const [drawerOpen, setDrawerOpen] = useState(false);
  useEffect(() => setDrawerOpen(false), [loc.pathname, loc.search, narrow]);
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);
  const courseId = loc.pathname.split("/")[1] || undefined;
  const inCourse = !!(courseId && getCourse(courseId));

  useEffect(() => {
    if (inCourse && courseId) setLastVisited(courseId, loc.pathname + loc.search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.pathname, loc.search]);

  // Braces matter: newer browsers return a Promise from scrollTo, and an effect
  // may only return a cleanup function.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [loc.pathname]);

  // The workbench's own button (used in full screen) opens the sheet too.
  const [sheet, setSheet] = useState(false);
  const closeSheet = useCallback(() => setSheet(false), []);
  useEffect(() => {
    const open = () => setSheet(true);
    window.addEventListener("asm-sheet", open);
    return () => window.removeEventListener("asm-sheet", open);
  }, []);
  useEffect(() => {
    setSheet(false);
  }, [courseId]);

  const sidebarOpen = narrow ? drawerOpen : s.sidebarOpen;
  const showSidebar = inCourse && sidebarOpen;
  return (
    <div className="min-h-screen">
      <TopBar
        courseId={inCourse ? courseId : undefined}
        sidebarOpen={sidebarOpen}
        onSheet={courseId === "asm" || courseId === "unix" ? () => setSheet(!sheet) : undefined}
        onToggleSidebar={() => (narrow ? setDrawerOpen(!drawerOpen) : s.set({ sidebarOpen: !s.sidebarOpen }))}
      />
      <div className="flex">
        {showSidebar && narrow && <div className="fixed inset-0 top-14 z-20 bg-slate-950/40" onClick={() => setDrawerOpen(false)} />}
        {showSidebar && <Sidebar courseId={courseId!} drawer={narrow} />}
        <main className={`min-w-0 flex-1 px-4 py-6 sm:px-8 ${s.lectureMode ? "" : "lg:px-10"}`}>
          <div className={`mx-auto ${s.lectureMode ? "max-w-[96rem]" : "max-w-6xl"}`}>
            <ErrorBoundary resetKey={loc.pathname + loc.search}>{children}</ErrorBoundary>
          </div>
        </main>
      </div>
      {sheet && (
        <Suspense fallback={null}>
          {courseId === "unix" ? <CommandDrawer onClose={closeSheet} /> : <InstructionDrawer onClose={closeSheet} />}
        </Suspense>
      )}
      <footer className="no-print border-t border-slate-200 px-6 py-4 text-center text-xs text-slate-400 dark:border-slate-800">
        {instructor.name} · {instructor.department} · {instructor.faculty} · {instructor.university} · {(courseId && getCourse(courseId)?.term) || instructor.term}
      </footer>
    </div>
  );
}
