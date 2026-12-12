import {
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";

import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import NewTask from "../pages/NewTask";
import EditTask from "../pages/EditTask";
import NotFound from "../pages/NotFound";

import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

import { useAuth } from "../hooks/useAuth";
import { NotificationProvider } from "../context/NotificationContext";

function NotificationLayout() {
  const { user } = useAuth();

  return (
    <NotificationProvider key={user?._id || user?.id}>
      <Outlet />
    </NotificationProvider>
  );
}

export default function AppRoutes() {
  const { loading, sessionError } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Loading Listify...</p>
      </div>
    );
  }

  if (sessionError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p>{sessionError}</p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-blue-600 px-5 py-3 text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/dashboard" replace />}
      />

      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<NotificationLayout />}>
          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/tasks/new"
            element={<NewTask />}
          />

          <Route
            path="/tasks/:id/edit"
            element={<EditTask />}
          />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}