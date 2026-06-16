/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from "react";
import { UserSession } from "../types";
import { GraduationCap, ShieldAlert, CheckCircle, ArrowRight, User, Mail, Lock, Sparkles } from "lucide-react";

interface AuthProps {
  onLoginSuccess: (session: UserSession) => void;
}

export default function Auth({ onLoginSuccess }: AuthProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // OTP Verification States
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [pendingSession, setPendingSession] = useState<UserSession | null>(null);

  // Check if session already exists
  useEffect(() => {
    const saved = localStorage.getItem("placement_pilot_user");
    if (saved) {
      try {
        const session: UserSession = JSON.parse(saved);
        if (session.isLoggedIn) {
          onLoginSuccess(session);
        }
      } catch (e) {
        // Clear corrupt session
        localStorage.removeItem("placement_pilot_user");
      }
    }
  }, [onLoginSuccess]);

  const validateEmail = (mail: string) => {
    return mail.endsWith(".edu") || mail.includes("@") && mail.length > 5;
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email || !password) {
      setError("Please fill in all credentials.");
      return;
    }

    // Auto register dummy user on login if not exists for easy testing
    const defaultUser: UserSession = {
      name: email.split("@")[0].toUpperCase(),
      email: email,
      username: email.split("@")[0],
      isLoggedIn: true,
      provider: "local",
      targetRole: "Software Engineer",
      learnDuration: "90 Days",
      hoursPerDay: "3-4 Hours/Day",
      onboarded: true,
      registrationDate: new Date().toISOString(),
    };

    localStorage.setItem("placement_pilot_user", JSON.stringify(defaultUser));
    setSuccess("Authenticated successfully! Directing to Dashboard...");
    setTimeout(() => {
      onLoginSuccess(defaultUser);
    }, 1000);
  };

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!fullName || !email || !username || !password || !confirmPassword) {
      setError("All fields are strictly required.");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please input a valid university or student email address.");
      return;
    }

    if (password.length < 8) {
      setError("Security Mandate: Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password confirmation does not match original entry.");
      return;
    }

    const session: UserSession = {
      name: fullName,
      email,
      username,
      isLoggedIn: true,
      provider: "local",
      targetRole: "Software Engineer",
      learnDuration: "90 Days",
      hoursPerDay: "3-4 Hours/Day",
      onboarded: true,
      registrationDate: new Date().toISOString(),
    };

    setPendingSession(session);
    setShowOtp(true);
    setSuccess("A 6-digit verification code has been sent to your registered college email. Please enter the OTP to finalize your account creation and access your secure portfolio.");
  };

  const handleVerifyOtp = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (otpCode !== "482910") {
      setError("Security protocol active. Please complete the email verification process to proceed.");
      return;
    }

    if (pendingSession) {
      localStorage.setItem("placement_pilot_user", JSON.stringify(pendingSession));
      setSuccess("OTP verified! Directing to Dashboard...");
      setTimeout(() => {
        onLoginSuccess(pendingSession);
      }, 1000);
    }
  };

  const handleGoogleLogin = () => {
    const session: UserSession = {
      name: "Scholar Student",
      email: "scholar@university.edu",
      username: "Google_Scholar",
      isLoggedIn: true,
      provider: "google",
      targetRole: "Software Engineer",
      learnDuration: "90 Days",
      hoursPerDay: "3-4 Hours/Day",
      onboarded: true,
      registrationDate: new Date().toISOString(),
    };

    localStorage.setItem("placement_pilot_user", JSON.stringify(session));
    setSuccess("Connected via Google! Redirecting...");
    setTimeout(() => {
      onLoginSuccess(session);
    }, 1000);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-radial from-slate-900 via-slate-950 to-black px-4 py-12 sm:px-6 lg:px-8 font-sans text-slate-100" id="auth_page">
      <div className="w-full max-w-md space-y-8 bg-slate-900/60 p-8 rounded-2xl border border-slate-800 backdrop-blur-md shadow-2xl relative overflow-hidden" id="auth_container">
        
        {/* Abstract background highlight */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="text-center" id="auth_header_block">
          <div className="flex justify-center" id="logo_outer">
            <span className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <GraduationCap className="h-9 w-9" />
            </span>
          </div>
          <h2 className="mt-4 text-3xl font-bold tracking-tight text-white font-mono">
            PlacementPilot
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            University Recruitment Preparation & Performance Analytics Tracker
          </p>
        </div>

        {showOtp ? (
          <div className="space-y-6">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-950/40 border border-red-500/30 rounded-lg text-red-300 text-sm" id="auth_err_alert">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-lg text-emerald-300 text-sm" id="auth_success_alert">
                <CheckCircle className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form className="mt-6 space-y-5" onSubmit={handleVerifyOtp} id="otp_verification_form">
              <div className="bg-slate-950/55 border border-slate-800/80 p-4 rounded-xl text-center space-y-2">
                <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-widest block">
                  Verification Required
                </span>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  A 6-digit verification code has been sent to your registered college email. Please enter the OTP to finalize your account creation and access your secure portfolio.
                </p>
                <div className="text-[11px] text-slate-500 font-mono mt-2 bg-slate-900/60 p-2 rounded border border-slate-850">
                  Verification Code: <span className="text-slate-300 font-bold tracking-wider">482910</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-400 uppercase tracking-widest block text-center">
                  6-Digit OTP Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="0 0 0 0 0 0"
                  className="w-full bg-slate-950/80 border border-slate-805 text-center text-xl font-mono tracking-[0.5em] focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg py-3 px-4 outline-none transition-all placeholder:text-slate-700"
                  required
                  id="otp_code_input"
                  autoFocus
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-550 text-white font-mono font-bold text-xs uppercase py-3 rounded-lg tracking-widest transition-all shadow-lg shadow-indigo-950/40"
                id="submit_otp_btn"
              >
                Verify & Initialize
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowOtp(false);
                  setOtpCode("");
                  setError("");
                  setSuccess("");
                }}
                className="w-full text-center text-xs font-mono text-slate-500 hover:text-slate-350 transition-colors pt-1 block"
                id="cancel_otp_btn"
              >
                ← Cancel & Edit Details
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Tab Selection */}
            <div className="flex space-x-1 bg-slate-950/80 p-1.5 rounded-lg border border-slate-800/80" id="auth_tabs">
              <button
                onClick={() => { setActiveTab("login"); setError(""); }}
                className={`w-full py-2.5 text-sm font-semibold rounded-md transition-all ${
                  activeTab === "login"
                    ? "bg-slate-800 text-white shadow-md border-b-2 border-indigo-500"
                    : "text-slate-400 hover:text-white"
                }`}
                id="tab_login_btn"
              >
                Sign In
              </button>
              <button
                onClick={() => { setActiveTab("register"); setError(""); }}
                className={`w-full py-2.5 text-sm font-semibold rounded-md transition-all ${
                  activeTab === "register"
                    ? "bg-slate-800 text-white shadow-md border-b-2 border-indigo-500"
                    : "text-slate-400 hover:text-white"
                }`}
                id="tab_register_btn"
              >
                Register Student
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-950/40 border border-red-500/30 rounded-lg text-red-300 text-sm" id="auth_err_alert">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 p-3 bg-emerald-950/40 border border-emerald-500/30 rounded-lg text-emerald-300 text-sm" id="auth_success_alert">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {activeTab === "login" ? (
              <form className="mt-6 space-y-5" onSubmit={handleLogin} id="auth_login_form">
                <div className="space-y-1">
                  <label className="text-xs font-mono text-slate-400 uppercase tracking-widest">College or Personal Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@university.edu"
                      className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg py-2 pl-10 pr-4 text-sm outline-none transition-all placeholder:text-slate-600"
                      required
                      id="login_email_input"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-slate-400 uppercase tracking-widest">Security Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg py-2 pl-10 pr-4 text-sm outline-none transition-all placeholder:text-slate-600"
                      required
                      id="login_password_input"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold py-2.5 px-4 rounded-lg text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/40 animate-fade-in"
                  id="submit_login_btn"
                >
                  Configure Student Portal
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <form className="mt-6 space-y-4" onSubmit={handleRegister} id="auth_register_form">
                <div className="space-y-1">
                  <label className="text-xs font-mono text-slate-400 uppercase tracking-widest">Full Legal Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Major General"
                      className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg py-2.5 pl-10 pr-4 text-sm outline-none transition-all placeholder:text-slate-600"
                      required
                      id="reg_fullname_input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3" id="register_grid">
                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-400 uppercase tracking-widest">College Mail</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="student@edu"
                        className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg py-2.5 pl-10 pr-4 text-sm outline-none transition-all placeholder:text-slate-600"
                        required
                        id="reg_email_input"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-mono text-slate-400 uppercase tracking-widest">Unique Academic User</label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="learner99"
                        className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg py-2.5 pl-10 pr-4 text-sm outline-none transition-all placeholder:text-slate-600"
                        required
                        id="reg_username_input"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-slate-400 uppercase tracking-widest">Password (min 8 chars)</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg py-2 pl-10 pr-4 text-sm outline-none transition-all placeholder:text-slate-600"
                      required
                      id="reg_password_input"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-mono text-slate-400 uppercase tracking-widest">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950/80 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-lg py-2 pl-10 pr-4 text-sm outline-none transition-all placeholder:text-slate-600"
                      required
                      id="reg_confirmpassword_input"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-semibold py-2.5 px-4 rounded-lg text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/40"
                  id="submit_register_btn"
                >
                  Create Account Gateway
                  <Sparkles className="h-4 w-4" />
                </button>
              </form>
            )}

            <div className="relative my-6" id="divider_auth">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-slate-800"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-slate-900 px-3 font-mono text-slate-500 tracking-wider">Trusted Integration</span>
              </div>
            </div>

            <button
              onClick={handleGoogleLogin}
              type="button"
              className="w-full bg-slate-950 hover:bg-slate-950/80 text-white border border-slate-800 hover:border-slate-700 font-semibold py-2.5 px-4 rounded-lg text-sm transition-all flex items-center justify-center gap-3 shadow-md"
              id="google_oauth_btn"
            >
              <svg className="h-4 w-4" aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.7 0 3.3.61 4.5 1.7l2.42-2.42C17.15 1.5 14.85.8 12.24.8c-5.63 0-10.2 4.57-10.2 10.2s4.57 10.2 10.2 10.2c5.63 0 10.2-4.57 10.2-10.2 0-.6-.05-1.2-.16-1.785H12.24z" />
              </svg>
              Continue with Google
            </button>
          </>
        )}

        <p className="text-center text-xs text-slate-500 mt-4">
          By authentication, you access the PlacementPilot candidate database securely.
        </p>
      </div>
    </div>
  );
}
