import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppShellLayout from './layouts/AppShellLayout';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import CreateMission from './pages/CreateMission';
import MissionDetail from './pages/MissionDetail';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShellLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/missions/new" element={<CreateMission />} />
          <Route path="/missions/:missionId" element={<MissionDetail />} />

          {/* Backward-compatible route for older MVP links */}
          <Route path="/mission" element={<MissionDetail />} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}