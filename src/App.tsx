/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { UserSession } from "./types";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check local storage for active session on load
    const saved = localStorage.getItem("placement_pilot_user");
    if (saved) {
      try {
        const parsed: UserSession = JSON.parse(saved);
        if (parsed && parsed.isLoggedIn) {
          setSession(parsed);
        }
      } catch (e) {
        // Clear corrupt session safely
        localStorage.removeItem("placement_pilot_user");
      }
    }
    setLoading(false);
  }, []);

  const handleLoginSuccess = (userSession: UserSession) => {
    setSession(userSession);
  };

  const handleUpdateSession = (updatedSession: UserSession) => {
    setSession(updatedSession);
    localStorage.setItem("placement_pilot_user", JSON.stringify(updatedSession));
  };

  const handleLogout = () => {
    setSession(null);
    localStorage.removeItem("placement_pilot_user");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center font-sans text-slate-100" id="app_loader">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm font-mono text-slate-505 tracking-widest">PLACEMENTPILOT INITIALIZATION...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 min-h-screen selection:bg-indigo-500 selection:text-white" id="app_root">
      {session && session.isLoggedIn ? (
        <Dashboard userSession={session} onLogout={handleLogout} onUpdateSession={handleUpdateSession} />
      ) : (
        <Auth onLoginSuccess={handleLoginSuccess} />
      )}
    </div>
  );
}
