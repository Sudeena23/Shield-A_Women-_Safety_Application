import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminLogin } from './pages/AdminLogin';
import { authService } from './services/authService';
import { userService } from './services/userService';

function AdminApp() {
  const [currentUser, setCurrentUser] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAdmin = async () => {
      try {
        const user = await authService.getCurrentUser();
        setCurrentUser(user);
        if (user) {
          const users = await userService.getUsers();
          setUsersList(users || []);
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadAdmin();
  }, []);

  const handleLoginSuccess = async (user) => {
    setCurrentUser(user);
    try {
      const users = await userService.getUsers();
      setUsersList(users || []);
    } catch {
      setUsersList([]);
    }
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setUsersList([]);
  };

  const handleDeleteUser = async (userId) => {
    await userService.deleteUser(userId);
    setUsersList((prev) => prev.filter((u) => (u._id || u.id) !== userId));
  };

  const handleEditUser = async (userId, updatedFields) => {
    const updated = await userService.updateUser(userId, updatedFields);
    setUsersList((prev) =>
      prev.map((u) => ((u._id || u.id) === userId ? updated : u))
    );
  };

  const handleToggleUserStatus = async (userId) => {
    const updated = await userService.toggleUserStatus(userId);
    setUsersList((prev) =>
      prev.map((u) => ((u._id || u.id) === userId ? updated : u))
    );
  };

  const handleAddUser = async (newUser) => {
    const created = await userService.addUser(newUser);
    setUsersList((prev) => [created, ...prev]);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#fbf7f2] flex items-center justify-center text-xs font-bold text-[#814a27]">
        Loading Shield Admin...
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          currentUser ? (
            <Navigate to="/" replace />
          ) : (
            <AdminLogin onLoginSuccess={handleLoginSuccess} />
          )
        }
      />
      <Route
        path="/*"
        element={
          currentUser ? (
            <AdminDashboard
              currentUser={currentUser}
              usersList={usersList}
              onDeleteUser={handleDeleteUser}
              onToggleUserStatus={handleToggleUserStatus}
              onAddUser={handleAddUser}
              onEditUser={handleEditUser}
              onLogout={handleLogout}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AdminApp />
    </BrowserRouter>
  );
}
