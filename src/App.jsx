import React, { useState, useEffect } from 'react';
import Lenis from 'lenis';
import { PortalProvider, usePortal } from './context/PortalContext';
import Header from './components/Header';
import DirectorDashboard from './pages/DirectorDashboard';
import HodDashboard from './pages/HodDashboard';
import CoordinatorDashboard from './pages/CoordinatorDashboard';
import StudentPortal from './pages/StudentPortal';
import EventDetailModal from './components/EventDetailModal';
import RoleSelector from './components/RoleSelector';
import CampusThreeCanvas from './components/ui/CampusThreeCanvas';
import RiveCampusBadge from './components/ui/RiveCampusBadge';
import { BorderBeam, ShimmerButton, BlurText, Magnet, motion, AnimatePresence } from './components/ui/MotionKit';
import { Building2, Shield, Lock, KeyRound } from 'lucide-react';

function MainApp() {
  const { currentRole, isAuthenticated, studentProfile, logout, collegeInfo } = usePortal();
  const [activeTab, setActiveTab] = useState('explore');
  const [inspectedEvent, setInspectedEvent] = useState(null);
  const [showAuthGate, setShowAuthGate] = useState(false);

  // Initialize Lenis smooth scrolling across the portal
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // If a student session exists from the old system (no studentProfile), clear it
  useEffect(() => {
    if (isAuthenticated && currentRole === 'student' && !studentProfile) {
      logout();
      setShowAuthGate(true);
    }
  }, [isAuthenticated, currentRole, studentProfile, logout]);

  const renderRolePortal = () => {
    switch (currentRole) {
      case 'director':
        return <DirectorDashboard />;
      case 'hod':
        return <HodDashboard />;
      case 'coordinator':
        return <CoordinatorDashboard />;
      case 'student':
      default:
        return (
          <StudentPortal
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onSelectEvent={setInspectedEvent}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between relative bg-campus-grid">
      {/* Three.js Ambient 3D WebGL Background */}
      <CampusThreeCanvas variant="ambient" className="fixed inset-0 z-0 opacity-70" />

      <div className="relative z-10 flex flex-col min-h-screen justify-between">
        {/* Header Bar */}
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* If not authenticated, show Portal Login Guard Gate */}
        {!isAuthenticated ? (
          <div className="max-w-4xl mx-auto px-4 py-16 text-center my-auto w-full">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 280, damping: 26 }}
              className="glass-panel p-8 sm:p-12 border-cyan-500/40 relative overflow-hidden shadow-2xl"
            >
              <BorderBeam duration={10} />
              <CampusThreeCanvas variant="hero" className="absolute inset-0 opacity-60" />

              <div className="relative z-10">
                <div className="flex justify-center mb-4">
                  <RiveCampusBadge label="NMIET Campus Portal • 8 Departments" />
                </div>

                <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto mb-5 border border-cyan-500/30 shadow-lg shadow-cyan-500/15">
                  <Lock className="w-8 h-8" />
                </div>

                <span className="text-xs text-cyan-400 font-bold uppercase tracking-wider block mb-2">
                  Protected NMIET Event Platform
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading leading-tight">
                  <BlurText text={collegeInfo.fullName} className="justify-center" />
                </h1>
                <p className="text-xs sm:text-sm text-gray-300 mt-3 max-w-xl mx-auto leading-relaxed">
                  Please sign in with your portal credentials (Director, HOD, Coordinator, or Student) to unlock the application.
                </p>

                <div className="mt-7 flex justify-center">
                  <Magnet>
                    <ShimmerButton
                      onClick={() => setShowAuthGate(true)}
                      className="py-3 px-8 text-xs font-bold"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>Enter Portal Passcode</span>
                    </ShimmerButton>
                  </Magnet>
                </div>
              </div>
            </motion.div>

            <AnimatePresence>
              {showAuthGate && <RoleSelector onClose={() => setShowAuthGate(false)} />}
            </AnimatePresence>
          </div>
        ) : (
          /* Main Portal Body with Framer Motion transition */
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentRole}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                {renderRolePortal()}
              </motion.div>
            </AnimatePresence>
          </main>
        )}

        {/* Footer */}
        <footer className="border-t border-white/10 bg-[#060911]/90 backdrop-blur-md py-8 mt-12 text-xs text-gray-400">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-cyan-400" />
              <span className="font-bold text-white font-heading">{collegeInfo.shortName} ON CAMPUS</span>
              <span className="text-gray-500">• {collegeInfo.fullName}</span>
            </div>

            <div className="flex items-center gap-6">
              <span className="text-gray-400">8 Department Portals</span>
              <span className="text-gray-400">4 Access Levels</span>
              <span className="text-cyan-400 font-medium flex items-center gap-1">
                <Shield className="w-3.5 h-3.5" /> Password Secured
              </span>
            </div>
          </div>
        </footer>
      </div>

      {/* Event Detail Modal */}
      <AnimatePresence>
        {inspectedEvent && (
          <EventDetailModal
            event={inspectedEvent}
            onClose={() => setInspectedEvent(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <PortalProvider>
      <MainApp />
    </PortalProvider>
  );
}
