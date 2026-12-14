import { lazy, Suspense } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/features/auth/LoginPage';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';

const TodayPage = lazy(() =>
  import('@/features/today/TodayPage').then((module) => ({ default: module.TodayPage })),
);
const DashboardPage = lazy(() =>
  import('@/features/dashboard/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
);
const CalendarPage = lazy(() =>
  import('@/features/calendar/CalendarPage').then((module) => ({
    default: module.CalendarPage,
  })),
);
const EvaluationsPage = lazy(() =>
  import('@/features/evaluations/EvaluationsPage').then((module) => ({
    default: module.EvaluationsPage,
  })),
);
const ProfilePage = lazy(() =>
  import('@/features/student-profile/ProfilePage').then((module) => ({
    default: module.ProfilePage,
  })),
);
const SubjectsPage = lazy(() =>
  import('@/features/subjects/SubjectsPage').then((module) => ({
    default: module.SubjectsPage,
  })),
);
const TasksPage = lazy(() =>
  import('@/features/tasks/TasksPage').then((module) => ({ default: module.TasksPage })),
);

function RouteFallback() {
  return (
    <Box
      sx={{
        minHeight: '50vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
      }}
      role="status"
      aria-live="polite"
    >
      <CircularProgress size={30} />
      <Typography variant="body2" color="text.secondary">
        Cargando sección…
      </Typography>
    </Box>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route index element={<Navigate to="/hoy" replace />} />
            <Route path="hoy" element={<TodayPage />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="perfil" element={<ProfilePage />} />
            <Route path="asignaturas" element={<SubjectsPage />} />
            <Route path="tareas" element={<TasksPage />} />
            <Route path="evaluaciones" element={<EvaluationsPage />} />
            <Route path="calendario" element={<CalendarPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
