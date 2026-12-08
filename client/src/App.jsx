import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { AdminAwards } from './pages/AdminAwards';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminNominations } from './pages/AdminNominations';
import { AdminUsers } from './pages/AdminUsers';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { MyNominations } from './pages/MyNominations';
import { Nominate } from './pages/Nominate';
import { Register } from './pages/Register';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/nominate"
              element={
                <ProtectedRoute role="user">
                  <Nominate />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-nominations"
              element={
                <ProtectedRoute role="user">
                  <MyNominations />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/nominations"
              element={
                <ProtectedRoute role="admin">
                  <AdminNominations />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/awards"
              element={
                <ProtectedRoute role="admin">
                  <AdminAwards />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute role="admin">
                  <AdminUsers />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
