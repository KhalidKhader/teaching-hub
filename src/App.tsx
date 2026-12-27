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
              <Route path="/:courseId" element={<CoursePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Layout>
      </HashRouter>
    </SettingsProvider>
  );
}
