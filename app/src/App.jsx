import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import CreateMission from "./pages/CreateMission";
import MissionDetail from "./pages/MissionDetail";
import AppShellLayout from "./components/layout/AppShellLayout";

export default function App() {
  return (
    <BrowserRouter>
      <AppShellLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/create-mission" element={<CreateMission />} />
          <Route path="/mission/:missionId" element={<MissionDetail />} />
        </Routes>
      </AppShellLayout>
    </BrowserRouter>
  );
}