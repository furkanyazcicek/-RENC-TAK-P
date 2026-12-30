import { Navigate, Route, Routes } from 'react-router-dom'
import ExperienceAnalytics from './ExperienceAnalytics'
import ExperienceDashboard from './ExperienceDashboard'
import ExperienceShell from './ExperienceShell'
import './experience.css'


export default function ExperienceRoutes() {
  return (
    <Routes>
      <Route element={<ExperienceShell />}>
        <Route index element={<ExperienceDashboard />} />
        <Route path="analiz" element={<ExperienceAnalytics />} />
      </Route>
      <Route path="*" element={<Navigate to="/deneyim" replace />} />
    </Routes>
  )
}
