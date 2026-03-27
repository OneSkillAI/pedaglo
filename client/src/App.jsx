import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ToastProvider } from '@/components/ui/toast'
import AppLayout from '@/components/layout/AppLayout'
import Dashboard from '@/pages/Dashboard'
import StudentList from '@/pages/StudentList'
import StudentProfile from '@/pages/StudentProfile'
import TranscriptProcess from '@/pages/TranscriptProcess'
import LessonDetail from '@/pages/LessonDetail'
import ReportsList from '@/pages/ReportsList'
import ReportEditor from '@/pages/ReportEditor'
import CurriculumCoverage from '@/pages/CurriculumCoverage'
import AutoResearch from '@/pages/AutoResearch'
import Strategies from '@/pages/Strategies'
import ClassInsights from '@/pages/ClassInsights'
import Admin from '@/pages/Admin'
import NotFound from '@/pages/NotFound'

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/students" element={<StudentList />} />
            <Route path="/students/:id" element={<StudentProfile />} />
            <Route path="/classes" element={<ClassInsights />} />
            <Route path="/process" element={<TranscriptProcess />} />
            <Route path="/lessons/:id" element={<LessonDetail />} />
            <Route path="/reports" element={<ReportsList />} />
            <Route path="/reports/:id" element={<ReportEditor />} />
            <Route path="/curriculum" element={<CurriculumCoverage />} />
            <Route path="/strategies" element={<Strategies />} />
            <Route path="/auto-research" element={<AutoResearch />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  )
}

export default App
