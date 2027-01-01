import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { SOSAlertModal } from "./components/SOSAlertModal";
import { FakeCallModal } from "./components/FakeCallModal";
import { AuthModal } from "./components/AuthModal";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Home } from "./pages/Home";
import { Dashboard } from "./pages/Dashboard";
import { Guardians } from "./pages/Guardians";
import { EmergencyNumbers } from "./pages/EmergencyNumbers";
import { LiveLocation } from "./pages/LiveLocation";
import { Auth } from "./pages/Auth";
import { UserProfile } from "./pages/UserProfile";
import { UserSettings } from "./pages/UserSettings";
import { NotFound } from "./pages/NotFound";
import { AlertTriangle, X } from "lucide-react";
import { authService } from "./services/authService";
import { guardianService } from "./services/guardianService";
import { alertService } from "./services/alertService";
import { locationService } from "./services/locationService";

function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [guardians, setGuardians] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState("login");
  const [isSOSOpen, setIsSOSOpen] = useState(false);
  const [cooldownError, setCooldownError] = useState(null);
  const [isFakeCallOpen, setIsFakeCallOpen] = useState(false);

  const handleOpenAuthModal = (tab = "login") => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  useEffect(() => {
    const loadAppData = async () => {
      try {
        const user = await authService.getCurrentUser();
        setCurrentUser(user);

        if (user) {
          try {
            const loadedGuardians = await guardianService.getGuardians();
            setGuardians(loadedGuardians || []);
          } catch (e) {
            setGuardians([]);
          }

          try {
            const loadedAlerts = await alertService.getAlerts();
            setAlerts(loadedAlerts || []);
          } catch (e) {
            setAlerts([]);
          }
        } else {
          setGuardians([]);
          setAlerts([]);
        }
      } catch (error) {
        console.warn("Application initialized in guest mode:", error.message);
      } finally {
        setIsAuthLoading(false);
      }
    };

    loadAppData();
  }, []);

  const handleLoginSuccess = async (user) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);

    try {
      const results = await Promise.all([
        guardianService.getGuardians(),
        alertService.getAlerts(),
      ]);
      setGuardians(results[0] || []);
      setAlerts(results[1] || []);
    } catch (error) {
      console.warn("Notice loading user data post-login:", error.message);
    }

    navigate("/dashboard");
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
    setCurrentUser(null);
    navigate("/");
  };

  const handleUpdateProfile = async (updatedUser) => {
    try {
      const saved = await authService.updateProfile(updatedUser);
      setCurrentUser(saved);
      return saved;
    } catch (error) {
      console.error("Failed to update profile:", error);
      throw error;
    }
  };

  const handleAddGuardian = async (newGuardian) => {
    try {
      const created = await guardianService.addGuardian(newGuardian);
      setGuardians((prev) => [created, ...prev]);
      return created;
    } catch (error) {
      console.error("Failed to add guardian:", error);
      throw error;
    }
  };

  const handleUpdateGuardian = async (updatedGuardian) => {
    try {
      const updated = await guardianService.updateGuardian(
        updatedGuardian.id,
        updatedGuardian
      );
      setGuardians((prev) =>
        prev.map((guardian) => (guardian.id === updated.id ? updated : guardian))
      );
      return updated;
    } catch (error) {
      console.error("Failed to update guardian:", error);
      throw error;
    }
  };

  const handleDeleteGuardian = async (id) => {
    try {
      await guardianService.deleteGuardian(id);
      setGuardians((prev) => prev.filter((guardian) => guardian.id !== id));
    } catch (error) {
      console.error("Failed to delete guardian:", error);
      throw error;
    }
  };

  const handleSetPrimaryGuardian = async (id) => {
    try {
      const updatedList = await guardianService.setPrimaryGuardian(id);
      setGuardians(updatedList);
      return updatedList;
    } catch (error) {
      console.error("Failed to set primary guardian:", error);
      throw error;
    }
  };

  const handleTriggerSOS = () => {
    if (!currentUser) {
      handleOpenAuthModal("login");
      return;
    }
    handleConfirmSOSDispatch();
  };

  const handleConfirmSOSDispatch = async () => {
    setCooldownError(null);

    try {
      const liveLoc = await locationService.getCurrentLocation();

      const newAlert = await alertService.createAlert({
        location: liveLoc.address || `${liveLoc.lat}, ${liveLoc.lng}`,
        address: liveLoc.address || `${liveLoc.lat}, ${liveLoc.lng}`,
        lat: liveLoc.lat,
        lng: liveLoc.lng,
        status: "Active",
        type: "SOS Alert",
        recipientsCount: guardians.length,
      });

      setAlerts((prev) => [newAlert, ...prev]);
      setIsSOSOpen(true);
    } catch (error) {
      console.warn("Alert creation failed:", error.message);
      setCooldownError(
        error.message || "Unable to dispatch SOS alert. Please enable GPS and check server connection."
      );
    }
  };

  const validPaths = [
    "/",
    "/emergency-numbers",
    "/auth",
    "/dashboard",
    "/guardians",
    "/live-location",
    "/profile",
    "/settings",
  ];

  const isKnownPath = validPaths.includes(location.pathname);
  const isLandingPage = location.pathname === "/";

  return (
    <div className="min-h-screen bg-[#fbf7f2] text-[#2d180c] font-sans flex flex-col">
      {!isLandingPage && (
        <Navbar
          onTriggerSOS={handleTriggerSOS}
          currentUser={currentUser}
          onOpenAuthModal={handleOpenAuthModal}
          onLogout={handleLogout}
          onOpenFakeCall={() => setIsFakeCallOpen(true)}
        />
      )}

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <Home
                onTriggerSOS={handleTriggerSOS}
                guardians={guardians}
                alerts={alerts}
                currentUser={currentUser}
                onOpenFakeCall={() => setIsFakeCallOpen(true)}
              />
            }
          />

          <Route
            path="/emergency-numbers"
            element={<EmergencyNumbers currentUser={currentUser} />}
          />

          <Route
            path="/auth"
            element={
              <Auth
                onLoginSuccess={handleLoginSuccess}
                currentUser={currentUser}
                onLogout={handleLogout}
              />
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute
                currentUser={currentUser}
                authLoading={isAuthLoading}
                onOpenAuthModal={() => handleOpenAuthModal("login")}
                onLoginSuccess={handleLoginSuccess}
                onLogout={handleLogout}
                allowedRole="user"
                featureName="Safety Command Dashboard"
              >
                <Dashboard
                  onTriggerSOS={handleTriggerSOS}
                  guardians={guardians}
                  alerts={alerts}
                  currentUser={currentUser}
                  onOpenFakeCall={() => setIsFakeCallOpen(true)}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/guardians"
            element={
              <ProtectedRoute
                currentUser={currentUser}
                authLoading={isAuthLoading}
                onOpenAuthModal={() => handleOpenAuthModal("login")}
                onLoginSuccess={handleLoginSuccess}
                onLogout={handleLogout}
                allowedRole="user"
                featureName="Guardian Contact Management"
              >
                <Guardians
                  guardians={guardians}
                  onAddGuardian={handleAddGuardian}
                  onUpdateGuardian={handleUpdateGuardian}
                  onDeleteGuardian={handleDeleteGuardian}
                  onSetPrimaryGuardian={handleSetPrimaryGuardian}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/live-location"
            element={
              <ProtectedRoute
                currentUser={currentUser}
                authLoading={isAuthLoading}
                onOpenAuthModal={() => handleOpenAuthModal("login")}
                onLoginSuccess={handleLoginSuccess}
                onLogout={handleLogout}
                allowedRole="user"
                featureName="Live Location Broadcast"
              >
                <LiveLocation guardians={guardians} currentUser={currentUser} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute
                currentUser={currentUser}
                authLoading={isAuthLoading}
                onOpenAuthModal={() => handleOpenAuthModal("login")}
                onLoginSuccess={handleLoginSuccess}
                onLogout={handleLogout}
                allowedRole="user"
                featureName="Personal Safety Profile"
              >
                <UserProfile
                  currentUser={currentUser}
                  onUpdateProfile={handleUpdateProfile}
                  alerts={alerts}
                />
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <ProtectedRoute
                currentUser={currentUser}
                authLoading={isAuthLoading}
                onOpenAuthModal={() => handleOpenAuthModal("login")}
                onLoginSuccess={handleLoginSuccess}
                onLogout={handleLogout}
                allowedRole="user"
                featureName="Account Safety Settings"
              >
                <UserSettings
                  currentUser={currentUser}
                  onUpdateProfile={handleUpdateProfile}
                  onOpenFakeCall={() => setIsFakeCallOpen(true)}
                />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {isKnownPath && <Footer currentUser={currentUser} />}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        initialTab={authModalTab}
      />

      <SOSAlertModal
        isOpen={isSOSOpen}
        onClose={() => setIsSOSOpen(false)}
        guardians={guardians}
      />

      {cooldownError && (
        <div className="fixed top-20 right-4 z-50 max-w-md bg-amber-900/90 text-amber-100 border border-amber-600 p-4 rounded-2xl shadow-2xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="text-xs">
            <div className="font-extrabold uppercase">SOS Cooldown Active</div>
            <p>{cooldownError}</p>
          </div>
          <button onClick={() => setCooldownError(null)} className="p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <FakeCallModal
        isOpen={isFakeCallOpen}
        onClose={() => setIsFakeCallOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MainLayout />
    </BrowserRouter>
  );
}