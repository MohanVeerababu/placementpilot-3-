/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from "react";
import { UserSession, AttendanceRecord } from "../types";
import { 
  User, 
  Mail, 
  Clock, 
  Calendar, 
  Sparkles, 
  Trophy, 
  TrendingUp, 
  CheckCircle, 
  Briefcase, 
  RotateCcw,
  ShieldAlert,
  Flame
} from "lucide-react";
import { ROLE_SKILLS_MAP } from "./Dashboard";

interface ProfileProps {
  userSession: UserSession;
  currentRole: string;
  currentDomain: string;
  readinessScore: number;
  onUpdateSession: (session: UserSession) => void;
  onRoleChange: (newRole: string) => void;
}

export default function Profile({ 
  userSession, 
  currentRole, 
  currentDomain, 
  readinessScore, 
  onUpdateSession,
  onRoleChange 
}: ProfileProps) {
  
  // Deriving values directly from session
  const derivedStudyDays = (() => {
    const dur = userSession.learnDuration || "90 Days";
    const matched = dur.match(/\d+/);
    return matched ? parseInt(matched[0], 10) : 90;
  })();
  const derivedHours = userSession.hoursPerDay || "3-4 Hours/Day";

  // Load attendance history for performance charts
  const [attendance, setAttendance] = useState<AttendanceRecord>({
    presentDays: [],
    streak: 0,
    attendancePercent: 0
  });

  useEffect(() => {
    const saved = localStorage.getItem("placement_pilot_attendance");
    if (saved) {
      try {
        setAttendance(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  // Generate dataset for weekly performance graph (7 days ending today)
  const getWeeklyDataPoints = () => {
    const points = [];
    const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayName = daysOfWeek[d.getDay()];
      const dateStr = d.toISOString().split("T")[0];
      
      const isPresent = attendance.presentDays.includes(dateStr);
      // Construct performance score: standard base, scaled high if present, adds readiness
      let performanceScore = 20; // baseline
      if (isPresent) {
        performanceScore += 40; // attendance bonus
        performanceScore += Math.round(readinessScore * 0.4); // readiness weight
      } else {
        performanceScore += Math.round(readinessScore * 0.15); // scaled standard weight
      }

      points.push({
        dayName,
        dateStr,
        isPresent,
        score: Math.min(100, performanceScore)
      });
    }
    return points;
  };

  const weeklyData = getWeeklyDataPoints();

  // Calculate precise registration properties
  const registrationDateStr = userSession.registrationDate || new Date().toISOString();
  const registrationDateObj = new Date(registrationDateStr);
  const todayObj = new Date();
  
  // Calculate precise difference in calendar days
  const timeDiff = todayObj.getTime() - registrationDateObj.getTime();
  const diffDays = Math.max(1, Math.ceil(timeDiff / (1000 * 60 * 60 * 24)));
  const isNewUser = diffDays < 7;
  
  const hoursMatch = derivedHours.match(/(\d+)-?(\d+)?/);
  const hrsNum = hoursMatch ? parseInt(hoursMatch[1], 10) : 3;
  const numPresentDays = attendance.presentDays.length || 1;
  const totalHoursSpent = numPresentDays * hrsNum;

  return (
    <div className="space-y-8 text-slate-100 font-sans" id="profile_route_view">
      
      {/* View Header */}
      <div className="border-b border-slate-800 pb-4 flex flex-col xl:flex-row justify-between xl:items-center gap-4">
        <div>
          <h3 className="text-xl font-mono font-bold text-white flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-400" />
            Candidate Profile Path
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Analyze your performance curves, active achievements, and personalize your recruitment target settings.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Join Date Simulator Control */}
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-850 px-3 py-1.5 rounded-lg text-slate-300">
            <Calendar className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Simulate Join:</span>
            <input 
              type="date"
              value={registrationDateStr.split("T")[0]}
              onChange={(e) => {
                if (e.target.value) {
                  const d = new Date(e.target.value);
                  onUpdateSession({
                    ...userSession,
                    registrationDate: d.toISOString()
                  });
                }
              }}
              className="bg-transparent border-none text-xs text-indigo-300 outline-none focus:ring-0 p-0 font-mono font-bold cursor-pointer hover:text-indigo-200"
              title="Set simulated join date to toggle between the under 7 days report & over 7 days report"
            />
          </div>
          <span className="px-3 py-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono rounded-lg">
            Readiness Index: {readinessScore}%
          </span>
          <span className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono rounded-lg">
            Active Streak: {attendance.streak} Days
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Column 1: Core User Cards Info */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Avatar Profile card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-4" id="profile_avatar_card">
            <div className="h-20 w-20 bg-gradient-to-tr from-indigo-500 to-emerald-505 rounded-full flex items-center justify-center font-bold text-white uppercase text-2xl border-2 border-slate-800 mx-auto shadow-xl">
              {userSession.username.slice(0, 2)}
            </div>
            
            <div className="space-y-1">
              <h4 className="text-lg font-bold text-white">{userSession.name || userSession.username}</h4>
              <span className="text-xs font-mono text-indigo-400 block font-bold">{currentRole}</span>
              <span className="text-[11px] text-slate-500 block">{userSession.email}</span>
            </div>

            <div className="border-t border-slate-850 pt-4 grid grid-cols-2 gap-2 text-left">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850 text-center">
                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 block">Total Days</span>
                <span className="text-sm font-bold text-white font-mono">{derivedStudyDays} Days</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850 text-center">
                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 block">Daily Study</span>
                <span className="text-sm font-bold text-white truncate block">{derivedHours.split(" ")[0]} Hrs</span>
              </div>
            </div>
          </div>

          {/* Gamified Achievements achievements */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4" id="profile_achievements_panel">
            <h4 className="text-xs font-mono font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-indigo-400" />
              Earned Badges ({[
                attendance.streak >= 3,
                readinessScore >= 70,
                attendance.presentDays.length >= 2,
                derivedStudyDays >= 90
              ].filter(Boolean).length})
            </h4>

            <div className="space-y-3">
              
              <div className={`p-3 rounded-lg border flex gap-3 items-center ${
                attendance.streak >= 3 ? "bg-slate-950/40 border-slate-800 text-slate-200" : "border-slate-850 bg-slate-950/15 opacity-55 text-slate-600"
              }`} id="badge_streak">
                <span className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
                  <Flame className="h-4 w-4" />
                </span>
                <div className="text-xs">
                  <span className="font-bold block text-white">Steady Cadet Badge</span>
                  <span className="text-[10px] text-slate-400">Maintained a 3+ day consecutive active study sequence.</span>
                </div>
              </div>

              <div className={`p-3 rounded-lg border flex gap-3 items-center ${
                readinessScore >= 70 ? "bg-slate-950/40 border-slate-800 text-slate-200" : "border-slate-850 bg-slate-950/15 opacity-55 text-slate-600"
              }`} id="badge_readiness">
                <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
                  <TrendingUp className="h-4 w-4" />
                </span>
                <div className="text-xs">
                  <span className="font-bold block text-white">Algorithm Veteran</span>
                  <span className="text-[10px] text-slate-400">Achieved greater than 70% dynamic readiness index.</span>
                </div>
              </div>

              <div className={`p-3 rounded-lg border flex gap-3 items-center ${
                attendance.presentDays.length >= 2 ? "bg-slate-950/40 border-slate-800 text-slate-200" : "border-slate-850 bg-slate-950/15 opacity-55 text-slate-600"
              }`} id="badge_attendance">
                <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
                  <CheckCircle className="h-4 w-4" />
                </span>
                <div className="text-xs">
                  <span className="font-bold block text-white">Attendance Overachiever</span>
                  <span className="text-[10px] text-slate-400">Regular presence verified at the portal checklist nodes.</span>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Column 2 & 3: Performance curve and edit configurations */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Performance Curves graph */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4" id="profile_performance_graph_container">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-mono font-bold uppercase text-white tracking-wider flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-indigo-400" />
                  Weekly Performance Curve
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Dynamic visual mapping constructed using daily attendance logs and readiness assessment indices.
                </p>
              </div>
              <span className="text-[10px] font-mono text-slate-500">
                LATEST 7 CALENDAR DAYS
              </span>
            </div>

            {/* Custom SVG Bar-Line hybrid chart */}
            <div className="bg-slate-950/65 rounded-xl p-5 border border-slate-850" id="weekly_svg_chart_canvas">
              <div className="relative h-48 w-full flex items-end justify-between px-2 pt-6" id="chart_bars_view">
                
                {/* Horizontal reference lines */}
                <div className="absolute inset-x-0 top-6 border-t border-slate-900 border-dashed flex justify-between text-[8px] font-mono text-slate-700">
                  <span>Target Competence Limit (80)</span>
                </div>
                <div className="absolute inset-x-0 top-24 border-t border-slate-900 border-dashed flex justify-between text-[8px] font-mono text-slate-700">
                  <span>Baseline Target Level (50)</span>
                </div>
                
                {weeklyData.map((pt, idx) => {
                  return (
                    <div key={idx} className="flex flex-col items-center group relative cursor-pointer" style={{ width: "12%" }}>
                      
                      {/* Interactive Hover Tooltip details */}
                      <div className="absolute bottom-full mb-2 bg-slate-900 border border-slate-750 text-white rounded p-2 text-[10px] font-mono shadow-xl hidden group-hover:block z-10 w-24 text-center">
                        <span className="block font-bold">{pt.dayName}</span>
                        <span className="block text-indigo-400">Grade: {pt.score}%</span>
                        <span className="block text-slate-400 font-sans">{pt.isPresent ? "Logged In" : "Offline"}</span>
                      </div>

                      {/* Bar fill with glowing neon gradient inside rounded container */}
                      <div className="w-full bg-slate-900/35 border border-slate-850/60 rounded-t-lg overflow-hidden flex items-end relative" style={{ height: "130px" }}>
                        <div 
                          className={`w-full transition-all duration-700 ${
                            pt.isPresent 
                              ? "bg-gradient-to-t from-indigo-500/80 to-indigo-400" 
                              : "bg-gradient-to-t from-slate-800 to-slate-700"
                          }`}
                          style={{ height: `${pt.score}%` }}
                        ></div>
                        
                        {/* Dot indicator if active */}
                        {pt.isPresent && (
                          <span className="absolute top-1 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                        )}
                      </div>

                      {/* X-Axis labels */}
                      <span className="text-[10px] font-mono text-slate-505 mt-2.5 font-semibold block">{pt.dayName}</span>
                      <span className="text-[8px] font-mono text-slate-600 block mt-0.5">{pt.dateStr.slice(8, 10)} Jun</span>
                    </div>
                  );
                })}
              </div>

              {/* Chart Legend info */}
              <div className="flex gap-4 items-center justify-center border-t border-slate-900 pt-4 mt-2 text-[9px] font-mono text-slate-500">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-indigo-500"></span>
                  Active Study Attendance Block
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-slate-705"></span>
                  Unlogged Day (Standard Baseline)
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                  Live Daily Presence Logged
                </div>
              </div>
            </div>
          </div>

          {/* New block: Engagement Timeline & Progress Report */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6" id="engagement_timeline_container">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800 pb-4">
              <div>
                <h4 className="text-sm font-mono font-bold uppercase text-white tracking-wider flex items-center gap-2">
                  <Sparkles className="h-4.5 w-4.5 text-indigo-400 fill-indigo-400/15" />
                  {isNewUser ? "Progress Since Day 1 Report" : "Standard Weekly Performance Report"}
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Chronological academic timeline mapping student activity checkpoints starting from your registration date.
                </p>
              </div>
              <div className="text-left">
                <span className="text-[10px] font-mono text-slate-505 block uppercase">Registered Since</span>
                <span className="text-xs font-bold font-mono text-indigo-405 block">
                  {registrationDateObj.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}
                </span>
              </div>
            </div>

            {/* Encouraging Quote Alert Banner */}
            <div className="bg-gradient-to-r from-indigo-950/40 to-slate-950/60 border border-indigo-900/30 rounded-xl p-4 flex gap-3 items-center">
              <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg shrink-0">
                <TrendingUp className="h-4 w-4" />
              </span>
              <p className="text-xs text-slate-200 leading-relaxed font-semibold text-left">
                You've been with us for <span className="text-indigo-400 font-bold font-mono text-sm">{diffDays}</span> {diffDays === 1 ? 'day' : 'days'}, and your focus time is consistently improving!
              </p>
            </div>

            {/* Total Hours metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 text-center space-y-1">
                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 block">Registration Date</span>
                <span className="text-sm font-bold text-white font-mono">{registrationDateObj.toLocaleDateString()}</span>
              </div>
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 text-center space-y-1">
                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 block">Active Attendance Logs</span>
                <span className="text-sm font-bold text-emerald-400 font-mono">{numPresentDays} Sessions</span>
              </div>
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 text-center space-y-1 sm:col-span-2 lg:col-span-1">
                <span className="text-[9px] uppercase font-mono tracking-wider text-slate-500 block">Total Hours Spent</span>
                <span className="text-sm font-bold text-indigo-300 font-mono">{totalHoursSpent} Hours Cumulative</span>
              </div>
            </div>

            {/* Engagement Timeline starting from registrationDate */}
            <div className="space-y-4 pt-2">
              <h5 className="text-xs font-mono uppercase text-slate-400 tracking-wider font-bold text-left">Engagement Timeline</h5>
              <div className="relative pl-6 border-l border-slate-800 space-y-5 ml-1">
                
                {/* Always show Day 1: Registration Entry */}
                <div className="relative" id="timeline_day_1">
                  <span className="absolute -left-[31px] top-0.5 h-3.5 w-3.5 rounded-full bg-indigo-500 border border-slate-900 flex items-center justify-center">
                    <span className="h-1.5 w-1.5 bg-white rounded-full"></span>
                  </span>
                  <div className="space-y-0.5 text-left">
                    <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Day 1 — Account Registered</span>
                    <h6 className="text-xs font-bold text-white">College Portfolio Activated</h6>
                    <p className="text-[11px] text-slate-450 font-sans leading-relaxed">
                      Unlocked targeted path for <strong>{currentRole}</strong> configurations. Standard security protocols and OTP authentication passed successfully.
                    </p>
                  </div>
                </div>

                {/* Show conditional Day 2 to Day X depending on diffDays */}
                {diffDays >= 2 && (
                  <div className="relative" id="timeline_day_2">
                    <span className="absolute -left-[31px] top-0.5 h-3.5 w-3.5 rounded-full bg-indigo-500 border border-slate-900 flex items-center justify-center">
                      <span className="h-1.5 w-1.5 bg-white rounded-full"></span>
                    </span>
                    <div className="space-y-0.5 text-left">
                      <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Day 2 — Skill Assessment Generate</span>
                      <h6 className="text-xs font-bold text-white">Diagnostic Blueprint Rendered</h6>
                      <p className="text-[11px] text-slate-450 font-sans leading-relaxed">
                        Evaluated candidate skill levels in {currentDomain}. Generated customized learning roadmap containing adaptive practice targets.
                      </p>
                    </div>
                  </div>
                )}

                {diffDays >= 4 && (
                  <div className="relative" id="timeline_day_4">
                    <span className="absolute -left-[31px] top-0.5 h-3.5 w-3.5 rounded-full bg-indigo-500 border border-slate-900 flex items-center justify-center">
                      <span className="h-1.5 w-1.5 bg-white rounded-full"></span>
                    </span>
                    <div className="space-y-0.5 text-left">
                      <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Day 4 — Profile & Resume Optimization</span>
                      <h6 className="text-xs font-bold text-white">ATS Keyword Integration</h6>
                      <p className="text-[11px] text-slate-450 font-sans leading-relaxed">
                        Imported candidate's resume content into the smart parser to cross-reference targets and identify high-impact rewrite opportunities.
                      </p>
                    </div>
                  </div>
                )}

                {/* If standard weekly report, show the recent achievement milestone */}
                {!isNewUser ? (
                  <div className="relative" id="timeline_weekly_milestone">
                    <span className="absolute -left-[31px] top-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 border border-slate-900 flex items-center justify-center">
                      <span className="h-1.5 w-1.5 bg-white rounded-full"></span>
                    </span>
                    <div className="space-y-0.5 text-left">
                      <span className="text-[9px] font-mono text-emerald-400 uppercase block font-bold">Week 1+ — Veteran Milestone</span>
                      <h6 className="text-xs font-bold text-white">Steady Placements Training Active</h6>
                      <p className="text-[11px] text-slate-450 font-sans leading-relaxed">
                        Completed at least 7 calendar days of rigorous preparation, tracking active streaks, and consulting with the AI academic adviser.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="relative" id="timeline_newuser_prospect">
                    <span className="absolute -left-[31px] top-0.5 h-3.5 w-3.5 rounded-full bg-amber-500 border border-slate-900 flex items-center justify-center">
                      <span className="h-1.5 w-1.5 bg-white rounded-full"></span>
                    </span>
                    <div className="space-y-0.5 text-left">
                      <span className="text-[9px] font-mono text-amber-400 uppercase block font-bold">Prospect Horizon</span>
                      <h6 className="text-xs font-bold text-white">Unlocking Full Syllabus Sequence</h6>
                      <p className="text-[11px] text-slate-450 font-sans leading-relaxed">
                        Complete your Day-by-Day training tasks to unlock standard older-user certifications, company targets, and placement matching.
                      </p>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
