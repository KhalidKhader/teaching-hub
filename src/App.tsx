// Hash routing (#/ds/lesson/3) so the static build works on GitHub Pages,
// Netlify, Vercel or a plain folder without server rewrites.
import { lazy, Suspense } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { SettingsProvider } from "./context/SettingsContext";
import { Layout } from "./components/layout/Layout";
import Hub from "./pages/Hub";
import CoursePage from "./pages/CoursePage";
import NotFound from "./pages/NotFound";

const LessonPage = lazy(() => import("./pages/LessonPage"));
const LeetCodePage = lazy(() => import("./pages/LeetCodePage"));
const CheatSheetPage = lazy(() => import("./pages/CheatSheetPage"));
const AsmLessonPage = lazy(() => import("./pages/AsmLessonPage"));
const AsmWorkbenchPage = lazy(() => import("./pages/AsmWorkbenchPage"));
const AsmReferencePage = lazy(() => import("./pages/AsmReferencePage"));
const AsmToolsPage = lazy(() => import("./pages/AsmToolsPage"));
const TwLessonPage = lazy(() => import("./pages/TwLessonPage"));
const TwStudioPage = lazy(() => import("./pages/TwStudioPage"));
const TwReferencePage = lazy(() => import("./pages/TwReferencePage"));
const UnixLessonPage = lazy(() => import("./pages/UnixLessonPage"));
const UnixTerminalPage = lazy(() => import("./pages/UnixTerminalPage"));
const UnixExamsPage = lazy(() => import("./pages/UnixExamsPage"));
const UnixReferencePage = lazy(() => import("./pages/UnixReferencePage"));
const UnixPlanPage = lazy(() => import("./pages/UnixPlanPage"));

function Fallback() {
  return (
    <div className="flex items-center justify-center gap-2 py-24 text-slate-500">
      <Loader2 className="animate-spin" size={20} /> Loading…
    </div>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <HashRouter>
        <Layout>
          <Suspense fallback={<Fallback />}>
            <Routes>
              <Route path="/" element={<Hub />} />
              <Route path="/ds/lesson/:n" element={<LessonPage />} />
              <Route path="/ds/leetcode" element={<LeetCodePage />} />
              <Route path="/ds/cheatsheet" element={<CheatSheetPage />} />
              <Route path="/asm/lesson/:n" element={<AsmLessonPage />} />
              <Route path="/asm/workbench" element={<AsmWorkbenchPage />} />
              <Route path="/asm/reference" element={<AsmReferencePage />} />
              <Route path="/asm/tools" element={<AsmToolsPage />} />
              <Route path="/tw/lesson/:n" element={<TwLessonPage />} />
              <Route path="/tw/studio" element={<TwStudioPage />} />
              <Route path="/tw/reference" element={<TwReferencePage />} />
              <Route path="/unix/lesson/:n" element={<UnixLessonPage />} />
              <Route path="/unix/terminal" element={<UnixTerminalPage />} />
              <Route path="/unix/exams" element={<UnixExamsPage />} />
              <Route path="/unix/exams/:id" element={<UnixExamsPage />} />
              <Route path="/unix/reference" element={<UnixReferencePage />} />
              <Route path="/unix/plan" element={<UnixPlanPage />} />
              <Route path="/:courseId" element={<CoursePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Layout>
      </HashRouter>
    </SettingsProvider>
  );
}
