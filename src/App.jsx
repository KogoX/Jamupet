import React, { useState, useEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { AdminAuthProvider } from "./context/AdminAuthContext";
import ToastProvider from './components/ToastProvider';
import ScrollToTop from "./components/ScrollToTop";
import Preloader from "./components/Preloader";
import Navbar from "./components/Navbar";
import SEO from "./components/SEO";

import Hero from "./components/Hero";
import ServiceSelector from "./components/ServiceSelector";
import AboutTeaser from "./components/AboutTeaser";
import Packages from "./components/Packages";
import Features from "./components/Features";
import MomentsGallery from "./components/MomentsGallery";

import CTA from "./components/CTA";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import BookingForm from "./components/BookingForm";
import AuthPage from './pages/AuthPage';
import Destination from "./pages/Destination";
import AboutPage from "./pages/AboutPage"; 
import TeamPage from "./pages/TeamPage";
import Services from './pages/Services';

import BookingPage from "./pages/BookingPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import ProfileSettingsPage from "./pages/ProfileSettingsPage";
import AccountSettingsPage from "./pages/AccountSettingsPage";
import ResetPassword from "./pages/ResetPassword";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import AdminLogin from "./pages/admin/AdminLogin";
import DriverLogin from "./pages/admin/DriverLogin";
import AdminHome from "./pages/admin/AdminHome";
import BookingsManagement from "./pages/admin/BookingsManagement";
import DriversManagement from "./pages/admin/DriversManagement";
import AgentsManagement from "./pages/admin/AgentsManagement";
import Analytics from "./pages/admin/Analytics";
import AgentHome from "./pages/admin/AgentHome";
import DriverTrips from "./pages/admin/DriverTrips";
import LegalPage from "./pages/LegalPage";
import SupportPage from "./pages/SupportPage";
import { ProtectedAdminRoute } from "./pages/admin/ProtectedAdminRoute";

// Added Accessibility Widget Import
import AccessibilityWidget from './components/AccessibilityWidget';
import GoogleOneTap from './components/GoogleOneTap';
import { useAuthContext } from "./context/AuthContext";

function AppContent({ isLoading }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuthContext();

  // Clean OAuth tokens from the URL using React Router (to prevent React Router from restoring them)
  useEffect(() => {
    // Supabase needs the recovery token/hash to finish its password recovery
    // callback. ResetPassword handles the recovery session before cleaning it.
    if (location.pathname === "/reset-password") return;
    if (location.hash.includes("access_token") || location.search.includes("code=")) {
      // Give Supabase a brief moment to process the tokens before wiping them
      const timer = setTimeout(() => {
        navigate({ pathname: location.pathname, hash: '' }, { replace: true });
        // Double check with native API just in case
        window.history.replaceState(null, '', window.location.pathname);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [location, navigate]);

  const isAdminRoute =
    location.pathname.startsWith('/admin') ||
    location.pathname === '/agent' ||
    location.pathname === '/driver';
  const noindexPrefixes = [
    '/admin',
    '/agent',
    '/driver',
    '/auth',
    '/reset-password',
    '/bookings',
    '/profile',
    '/settings',
  ];
  const isNoindexRoute = noindexPrefixes.some(
    (prefix) => location.pathname === prefix || location.pathname.startsWith(`${prefix}/`)
  );

  return (
    <div className={isLoading ? "h-screen overflow-hidden" : ""}>
      {isNoindexRoute && (
        <SEO
          title="Account access"
          description="Sign in to manage your Jamupet Transit account."
          canonical={`https://www.jamupettransit.com${location.pathname}`}
          noindex
        />
      )}
      
      {/* GLOBAL PUBLIC COMPONENTS
        The Navbar and Accessibility Widget are placed here so they 
        persist across all non-admin pages without re-rendering. 
      */}
      {!isAdminRoute && (
        <>
          <div className="relative z-[1000]">
            <Navbar />
          </div>
          <AccessibilityWidget />
          {!authLoading && !user && location.pathname !== "/auth/callback" && (
            <GoogleOneTap
              promptOnly
              onSuccess={() => {
                const requested = sessionStorage.getItem("auth-return-to")
                  || new URLSearchParams(location.search).get("returnTo")
                  || location.state?.from
                  || (location.pathname === "/auth" ? "/" : location.pathname);
                sessionStorage.removeItem("auth-return-to");
                const destination = requested?.startsWith("/") && !requested.startsWith("//")
                  ? requested
                  : "/";
                navigate(destination, { replace: true });
              }}
            />
          )}
        </>
      )}

      <main className={`relative z-0 ${!isAdminRoute ? 'pt-[68px]' : ''}`}>
        <Routes>
          <Route path="/" element={
            <>
              <SEO 
                title="Top Chauffeur Services in Kenya & Nairobi"
                description="Discover premium chauffeur services in Nairobi and across Kenya. Book a JKIA airport transfer, private driver, executive car hire, hotel pickup, or safari transfer with Jamupet Transit."
                canonical="https://www.jamupettransit.com/"
              />
              <Hero />
              <ServiceSelector onSelectService={(id) => navigate('/booking', { state: { serviceType: id } })} />
              <AboutTeaser />
              <Packages />
              <MomentsGallery />
              <Features /> 
              <FAQ/>
              <CTA />
            </>
          } />

          <Route path="/about" element={<AboutPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/services" element={<Services />} />
          <Route path="/destinations" element={<Destination />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/booking" element={<BookingPage />} />
          <Route path="/bookings" element={<MyBookingsPage />} />
          <Route path="/profile" element={<ProfileSettingsPage />} />
          <Route path="/settings" element={<AccountSettingsPage />} />
          <Route path="/privacy" element={<LegalPage type="privacy" />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />
          <Route path="/support" element={<SupportPage />} />

          {/* ADMIN ROUTES */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/driver/login" element={<DriverLogin />} />
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute allowedRoles={["super_admin"]}>
                <AdminHome />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedAdminRoute allowedRoles={["super_admin", "booking_agent"]}>
                <BookingsManagement />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/drivers"
            element={
              <ProtectedAdminRoute allowedRoles={["super_admin"]}>
                <DriversManagement />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/agents"
            element={
              <ProtectedAdminRoute allowedRoles={["super_admin"]}>
                <AgentsManagement />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <ProtectedAdminRoute allowedRoles={["super_admin"]}>
                <Analytics />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/agent"
            element={
              <ProtectedAdminRoute allowedRoles={["booking_agent"]}>
                <AgentHome />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/driver"
            element={
              <ProtectedAdminRoute allowedRoles={["driver"]} loginPath="/driver/login">
                <DriverTrips />
              </ProtectedAdminRoute>
            }
          />
        </Routes>
      </main>

      {!isAdminRoute && <Footer />}
    </div>
  );
}

function App() {
  const [isLoading, setIsLoading] = useState(() => {
    try {
      return !sessionStorage.getItem("jamupet-initial-load-complete");
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!isLoading) return undefined;
    let active = true;
    const minimumDisplay = new Promise((resolve) => window.setTimeout(resolve, 650));
    const pageReady = new Promise((resolve) => {
      if (document.readyState === "complete") {
        resolve();
      } else {
        window.addEventListener("load", resolve, { once: true });
      }
    });
    const fallback = new Promise((resolve) => window.setTimeout(resolve, 5000));

    Promise.all([minimumDisplay, Promise.race([pageReady, fallback])]).then(() => {
      if (active) {
        try {
          sessionStorage.setItem("jamupet-initial-load-complete", "true");
        } catch {
          // Storage can be disabled; the page should still become usable.
        }
        setIsLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [isLoading]);

  return (
    <HelmetProvider>
      <AuthProvider>
        <AdminAuthProvider>
          <ToastProvider>
            <Router>
              <ScrollToTop />
              <Preloader isLoading={isLoading} />
              <AppContent isLoading={isLoading} />
            </Router>
          </ToastProvider>
        </AdminAuthProvider>
      </AuthProvider>
    </HelmetProvider>
  );
}
export default App;
