/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from "react";
import { UserSession, GeneratedRoadmap, AttendanceRecord } from "../types";
import {
  Sparkles,
  Calendar as CalendarIcon,
  Flame,
  Award,
  BookOpen,
  Compass,
  Briefcase,
  FileText,
  Video,
  CheckCircle,
  HelpCircle,
  Users,
  LogOut,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  User
} from "lucide-react";

import Assessment from "./Assessment";
import Roadmap from "./Roadmap";
import SkillTracker from "./SkillTracker";
import KnowledgeBase from "./KnowledgeBase";
import CompanyTargets from "./CompanyTargets";
import MockInterview from "./MockInterview";
import ResumeAnalyzer from "./ResumeAnalyzer";
import MentorChat from "./MentorChat";
import Profile from "./Profile";

interface DashboardProps {
  userSession: UserSession;
  onLogout: () => void;
  onUpdateSession: (session: UserSession) => void;
}

export const ROLE_SKILLS_MAP: Record<string, string[]> = {
  "Software Engineer": ["DSA", "C++", "Java", "C", "System Design", "Web Architecture", "Database Internals"],
  "Data Analyst": ["SQL", "Python", "Power BI", "Statistics", "Big Data", "Cloud Basics", "Excel & VBA"],
  "Full Stack Specialist": ["Full Stack", "TypeScript", "SQL", "React & Redux", "Node.js & Express", "Docker & Kubernetes", "API Design"],
  "ML Architect": ["Python", "DSA", "SQL", "Deep Learning", "NLP & LLMs", "TensorFlow & PyTorch", "Feature Engineering"],
  "SRE DevOps": ["Python", "C", "SQL", "Terraform & IaC", "CI/CD & GitOps", "AWS/GCP Cloud", "Linux Internals"],
  "Cybersecurity Specialist": ["Network Security", "Penetration Testing", "Cryptography", "Linux Internals", "SQL", "Incident Response", "Identity Access"],
  "Cloud Engineer": ["AWS/GCP Cloud", "Terraform & IaC", "CI/CD & GitOps", "Docker & Kubernetes", "Web Architecture", "Linux Internals", "Python"],
  "Product Manager": ["System Design", "API Design", "Agile & Scrum", "Data Analytics", "SQL", "Market Research", "UI/UX Basics"],
  "Database Administrator": ["Database Internals", "SQL", "Backup & Recovery", "Performance Tuning", "Database Auditing", "Shell Scripting", "Cloud Basics"]
};

export const ROLE_RESOURCES_MAP: Record<string, { name: string; url: string; category: string }[]> = {
  "Software Engineer": [
    { name: "LeetCode Dynamic Programming Mastery", url: "https://leetcode.com", category: "Coding Challenges" },
    { name: "System Design Primer Guide", url: "https://github.com/donnemartin/system-design-primer", category: "Architecture" },
    { name: "Google Tech Dev Guide", url: "https://careers.google.com", category: "Preparation Guide" }
  ],
  "Data Analyst": [
    { name: "Kaggle Advanced Data Analytics", url: "https://www.kaggle.com", category: "Case Studies" },
    { name: "SQLZoo Window Functions Practice", url: "https://sqlzoo.net", category: "SQL Exercises" },
    { name: "Microsoft Power BI Mastery Curriculum", url: "https://learn.microsoft.com", category: "Tools Training" }
  ],
  "Full Stack Specialist": [
    { name: "MDN Web Docs: Building Web APIs", url: "https://developer.mozilla.org", category: "Reference Guide" },
    { name: "Frontend Mentor: Realistic Challenges", url: "https://www.frontendmentor.io", category: "Practical UI" },
    { name: "Docker and Kubernetes Cheat Sheet", url: "https://kubernetes.io", category: "DevOps Basics" }
  ],
  "ML Architect": [
    { name: "Coursera Deep Learning Specialization", url: "https://www.coursera.org", category: "Theory & Models" },
    { name: "Hugging Face NLP & Transformers Course", url: "https://huggingface.co/learn", category: "Practical NLP" },
    { name: "TensorFlow & PyTorch Benchmarks", url: "https://pytorch.org", category: "Implementation" }
  ],
  "SRE DevOps": [
    { name: "Linux Systems Administration Handbook", url: "https://linux.org", category: "Operating Systems" },
    { name: "Terraform Providers and Registry Reference", url: "https://registry.terraform.io", category: "Infrastructure" },
    { name: "Cloud Native Computing Foundation Sandbox", url: "https://cncf.io", category: "Cloud Standards" }
  ],
  "Cybersecurity Specialist": [
    { name: "OWASP Top Ten Security Vulnerabilities", url: "https://owasp.org", category: "Security Standards" },
    { name: "PortSwigger Web Security Academy", url: "https://portswigger.net", category: "Interactive Labs" },
    { name: "TryHackMe Defense & Pentest Rooms", url: "https://tryhackme.com", category: "Vulnerability Practice" }
  ],
  "Cloud Engineer": [
    { name: "AWS Cloud Practitioner Training Path", url: "https://aws.amazon.com/training", category: "Cert Prep" },
    { name: "Google Cloud Skill Boost Quests", url: "https://www.cloudskillsboost.google", category: "Lab Environments" },
    { name: "HashiCorp Certified Terraform Associate Prep", url: "https://hashicorp.com", category: "Tool Training" }
  ],
  "Product Manager": [
    { name: "Product School Free Curated Resources", url: "https://productschool.com", category: "PM Essentials" },
    { name: "Mind the Product Case Study Libraries", url: "https://www.mindtheproduct.com", category: "Product Strategy" },
    { name: "Aha! Product Manager Interactive Sandbox", url: "https://www.aha.io", category: "Prototyping Tools" }
  ],
  "Database Administrator": [
    { name: "PostgreSQL Verification and Internals Deep Dive", url: "https://www.postgresql.org", category: "DB Engines" },
    { name: "Oracle University SQL Tuning Advisor", url: "https://education.oracle.com", category: "Performance" },
    { name: "MongoDB Academy: NoSQL & Aggregation", url: "https://university.mongodb.com", category: "NoSQL DB" }
  ]
};

export default function Dashboard({ userSession, onLogout, onUpdateSession }: DashboardProps) {
  // Navigation active tab State manager (defaut to chatbot interface as center piece)
  const [activeTab, setActiveTab] = useState<string>("chat");

  // Dynamic state configurations determined by candidate (Globally tracked with localStorage)
  const [currentRole, setCurrentRole] = useState<string>(() => {
    return localStorage.getItem("placement_current_role") || userSession.targetRole || "Software Engineer";
  });
  const [currentDomain, setCurrentDomain] = useState<string>(() => {
    return localStorage.getItem("placement_current_domain") || "DSA";
  });
  const [currentWeek, setCurrentWeek] = useState<number>(1);
  const [readinessScore, setReadinessScore] = useState<number>(65);

  // Roadmap sync
  const [activeRoadmap, setActiveRoadmap] = useState<GeneratedRoadmap | null>(null);

  // Daily Tasks state manager
  interface DailyTask {
    id: string;
    title: string;
    description: string;
    completed: boolean;
  }

  const DYNAMIC_TASK_DESCRIPTIONS: Record<string, string[]> = {
    "DSA": [
      "Verify contiguous memory array traversal and Big-O efficiency metrics.",
      "Solve 3 common sliding window queries with extreme performance complexity assertions.",
      "Implement cyclic detection inside customized pointer structures.",
      "Compile binary index tree structures and dynamic recursive arrays.",
      "Run BFS search routes on arbitrary graph representations.",
      "Optimize dynamic programming grid boundaries."
    ],
    "C++": [
      "Manage dynamic pointer memory allocations and clean standard stack layouts.",
      "Construct custom templated class structures with header bindings.",
      "Inspect pointer size boundaries and thread-safe mutex locks.",
      "Write custom memory allocators to prevent severe fragmentation."
    ],
    "Java": [
      "Benchmark Heap memory versus thread registers speeds.",
      "Formulate concurrency synchronized wrappers inside high-frequency collections.",
      "Monitor active collection GC limits using visual profilers.",
      "Trace Class Loading hierarchies and JVM bytecode outputs."
    ],
    "C": [
      "Resolve memory string overflow vulnerabilities using manual offset checking.",
      "Compile compiler flags and dynamic frame pointer buffers.",
      "Implement structure alignment adjustments (padding overrides).",
      "Analyze assembly language instruction sets for system calls."
    ],
    "SQL": [
      "Formulate complex CTEs and test window partition RANK aggregates.",
      "Check query analyzer indexing options on highly nested JOIN arrays.",
      "Design 3NF relational schemas with strict audit field constraints.",
      "Optimize indexes using B-Trees and execution path profiling queries."
    ],
    "Python": [
      "Inspect generator yield execution cycles to minimize RAM pressures.",
      "Build pandas vector data filtration pipelines.",
      "Debug dictionary key collision overrides and memory models.",
      "Verify OOP multiple inheritance Method Resolution Order (MRO)."
    ],
    "Full Stack": [
      "Compile security token configurations inside secure cookies handlers.",
      "Manage react rendering optimization limits under strict layout hooks.",
      "Build custom async network wrappers with automated retry logic.",
      "Integrate database double-write safety checks and rollback hooks."
    ],
    "TypeScript": [
      "Configure rigid TS compilation borders and custom generic decorators.",
      "Design union schemas that enforce strong boundaries on API nodes.",
      "Assert full null safety guards on multi-tenant query models.",
      "Create recursive utility types for custom configurations."
    ]
  };

  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>([]);

  useEffect(() => {
    const storageKey = `placement_daily_tasks_${currentRole}_${currentDomain}`.replace(/\s+/g, "_");
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setDailyTasks(JSON.parse(saved));
        return;
      } catch (e) {}
    }

    // Determine task density from study hours constraint
    let count = 2;
    if (userSession.hoursPerDay) {
      if (userSession.hoursPerDay.includes("1-2")) count = 2;
      else if (userSession.hoursPerDay.includes("3-4")) count = 3;
      else if (userSession.hoursPerDay.includes("5+")) count = 4;
    }

    // Determine prefixes / context from learn duration
    let prefix = "🎯 Balanced Plan: ";
    if (userSession.learnDuration) {
      if (userSession.learnDuration.includes("30 Days")) prefix = "🔥 Crash Track: ";
      else if (userSession.learnDuration.includes("180 Days") || userSession.learnDuration.includes("365")) prefix = "⭐ Deep Foundation: ";
    }

    // Load pool and slice
    const pool = DYNAMIC_TASK_DESCRIPTIONS[currentDomain] || [
      "Analyze standard structures and compilation limits for your target skill.",
      "Review custom practice code configurations inside interactive panels.",
      "Trace manual debugger logs checking variables parameters.",
      "Consult library resources matching core domain screening gates.",
      "Draft clean system mock models representing core targets."
    ];

    const generated: DailyTask[] = pool.slice(0, count).map((taskText, idx) => ({
      id: `daily_${currentRole}_${currentDomain}_${idx}`.replace(/\s+/g, "_"),
      title: `${prefix}${taskText}`,
      description: `Targeting your path as a ${currentRole} with ${currentDomain} specializations.`,
      completed: false
    }));

    setDailyTasks(generated);
    localStorage.setItem(storageKey, JSON.stringify(generated));
  }, [currentRole, currentDomain, userSession.learnDuration, userSession.hoursPerDay]);

  const handleToggleDailyTask = (id: string) => {
    const updated = dailyTasks.map(t => {
      if (t.id === id) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });
    setDailyTasks(updated);
    const storageKey = `placement_daily_tasks_${currentRole}_${currentDomain}`.replace(/\s+/g, "_");
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  // Attendance metrics
  const [attendance, setAttendance] = useState<AttendanceRecord>({
    presentDays: [],
    streak: 0,
    attendancePercent: 0
  });

  // Role -> domain synchronization
  useEffect(() => {
    let defaultDomain = "DSA";
    if (currentRole === "Software Engineer") {
      defaultDomain = "DSA";
    } else if (currentRole === "Data Analyst") {
      defaultDomain = "SQL";
    } else if (currentRole === "Full Stack Specialist") {
      defaultDomain = "Full Stack";
    } else if (currentRole === "ML Architect") {
      defaultDomain = "Python";
    } else if (currentRole === "SRE DevOps") {
      defaultDomain = "Python";
    }

    // Only update and store defaultDomain if switching role or if stored domain is invalid under new role
    const allowed = ROLE_SKILLS_MAP[currentRole] || ["DSA"];
    const savedDomain = localStorage.getItem("placement_current_domain");
    
    if (savedDomain && allowed.includes(savedDomain)) {
      setCurrentDomain(savedDomain);
    } else {
      setCurrentDomain(defaultDomain);
      localStorage.setItem("placement_current_domain", defaultDomain);
    }
    
    localStorage.setItem("placement_current_role", currentRole);
  }, [currentRole]);

  // Onboarding states for first-time session setup
  const [onboardName, setOnboardName] = useState(userSession.name || "");
  const [onboardRole, setOnboardRole] = useState(userSession.targetRole || "Software Engineer");
  const [onboardLearnDuration, setOnboardLearnDuration] = useState("90 Days (Recommended)");
  const [onboardHours, setOnboardHours] = useState("3-4 Hours/Day");

  const handleOnboardSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!onboardName.trim()) return;

    onUpdateSession({
      ...userSession,
      name: onboardName.trim(),
      targetRole: onboardRole,
      learnDuration: onboardLearnDuration,
      hoursPerDay: onboardHours,
      onboarded: true
    });
    setCurrentRole(onboardRole);
    setActiveTab("chat");
  };

  const [notification, setNotification] = useState<string>("");

  // Hydrate states on mounting
  useEffect(() => {
    if (userSession && !userSession.registrationDate) {
      onUpdateSession({
        ...userSession,
        registrationDate: new Date().toISOString()
      });
    }

    // 1. Mark presence today
    const todayStr = new Date().toISOString().split("T")[0];
    const savedAtt = localStorage.getItem("placement_pilot_attendance");
    let currentAtt: AttendanceRecord = { presentDays: [], streak: 0, attendancePercent: 0 };

    if (savedAtt) {
      try {
        currentAtt = JSON.parse(savedAtt);
      } catch (e) {}
    }

    // Check if loaded today already
    if (!currentAtt.presentDays.includes(todayStr)) {
      currentAtt.presentDays.push(todayStr);
      
      // Calculate streak sequence
      let streakVal = currentAtt.streak || 0;
      const yesterdayStr = new Date(Date.now() - 86450000).toISOString().split("T")[0];
      if (currentAtt.presentDays.includes(yesterdayStr) || currentAtt.presentDays.length === 1) {
        streakVal += 1;
      } else {
        streakVal = 1;
      }
      currentAtt.streak = streakVal;
      setNotification("Presence logged today! Daily study parameters activated.");
    } else {
      // Keep existing streak
      if (!currentAtt.streak) currentAtt.streak = 1;
    }

    // Attendance percentage (out of some default base e.g. 15 calendar days)
    const totalBenchmarkDays = 15;
    currentAtt.attendancePercent = Math.min(100, Math.round((currentAtt.presentDays.length / totalBenchmarkDays) * 100));

    setAttendance(currentAtt);
    localStorage.setItem("placement_pilot_attendance", JSON.stringify(currentAtt));

    // 2. Hydrate active roadmap
    const savedRm = localStorage.getItem("placement_pilot_roadmap");
    if (savedRm) {
      try {
        const parsedRm = JSON.parse(savedRm);
        setActiveRoadmap(parsedRm);
        setReadinessScore(parsedRm.readinessScore || 65);
      } catch (e) {}
    }

    // Clear alert after some delay
    if (notification) {
      setTimeout(() => {
        setNotification("");
      }, 5000);
    }
  }, []);

  const handleUpdateRoadmap = (updated: GeneratedRoadmap) => {
    setActiveRoadmap(updated);
    setReadinessScore(updated.readinessScore);
    localStorage.setItem("placement_pilot_roadmap", JSON.stringify(updated));
  };

  const menuItems = [
    { id: "overview", label: "Overview Portal", icon: HelpCircle },
    { id: "profile", label: "Candidate Profile", icon: User },
    { id: "assessment", label: "Assessment", icon: Award },
    { id: "roadmap", label: "Dynamic Roadmap", icon: Compass },
    { id: "tracker", label: "Skill Checkpoints", icon: BookOpen },
    { id: "knowledge", label: "Syllabus Library", icon: BookOpen },
    { id: "targets", label: "Company Portal", icon: Briefcase },
    { id: "interview", label: "Mock Terminal", icon: Video },
    { id: "analyzer", label: "ATS Resume Scan", icon: FileText },
    { id: "chat", label: "AI Recruiter Mentor", icon: Users },
  ];

  // Synchronize hash with active tab for route-like support
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === "#/profile" || hash === "#profile") {
        setActiveTab("profile");
      } else {
        const foundItem = menuItems.find(item => hash === `#/${item.id}` || hash === `#${item.id}`);
        if (foundItem) {
          setActiveTab(foundItem.id);
        }
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    // Initial check
    handleHashChange();

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    // Update hashed URL on tab change to provide authentic routing
    window.location.hash = `#/${activeTab}`;
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-radial from-slate-900 via-slate-950 to-black font-sans text-slate-100 flex flex-col lg:flex-row relative" id="dashboard_layout">
      
      {/* Background radial accent */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Left Sidebar navigation controls */}
      <aside className="w-full lg:w-72 bg-slate-950/85 border-b lg:border-b-0 lg:border-r border-slate-850 p-6 flex flex-col justify-between shrink-0" id="aside_sidebar">
        <div className="space-y-6">
          
          {/* Brand header */}
          <div className="flex items-center gap-3 border-b border-slate-850 pb-5" id="sidebar_brand">
            <span className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-white tracking-tight font-mono">PlacementPilot</h2>
              <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold block mt-0.5">Recuitment Gate AI</span>
            </div>
          </div>

          {/* Student Profile summaries */}
          <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-850 space-y-3" id="student_badge">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-gradient-to-tr from-indigo-500 to-emerald-500 rounded-full flex items-center justify-center font-bold text-white uppercase text-sm border border-slate-800">
                {userSession.username.slice(0, 2)}
              </div>
              <div className="overflow-hidden">
                <span className="block text-xs text-slate-500 font-mono tracking-wider">Candidate Portal</span>
                <span className="block text-sm font-bold text-white truncate">{userSession.username}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px] font-mono border-t border-slate-850 pt-3">
              <div>
                <span className="text-slate-500">STREAK</span>
                <span className="text-white block font-bold text-sm flex items-center gap-0.5">
                  <Flame className="h-3.5 w-3.5 text-amber-500 fill-amber-500 shrink-0" />
                  {attendance.streak} Days
                </span>
              </div>
              <div>
                <span className="text-slate-500">ATTENDANCE</span>
                <span className="text-white block font-bold text-sm">{attendance.attendancePercent}%</span>
              </div>
            </div>
          </div>

          {/* List navigation link nodes */}
          <nav className="space-y-1.5" id="nav_links_index">
            <span className="text-[10px] text-slate-600 block px-3 uppercase tracking-widest font-mono font-bold mb-2">Systems Index</span>
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2 rounded-lg text-sm transition-all text-left ${
                    activeTab === item.id
                      ? "bg-slate-900 border border-slate-800 text-white font-semibold"
                      : "text-slate-400 hover:text-white"
                  }`}
                  id={`side_nav_${item.id}`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`h-4.5 w-4.5 ${activeTab === item.id ? "text-indigo-400" : "text-slate-500"}`} />
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight className={`h-3 w-3 ${activeTab === item.id ? "text-slate-400" : "text-slate-700"}`} />
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom sign-out button */}
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 mt-6 py-2 border border-slate-850 hover:border-red-500/30 text-slate-500 hover:text-red-400 rounded-lg text-xs font-semibold font-mono transition-all bg-slate-950/40"
          id="logout_btn"
        >
          <LogOut className="h-4 w-4" />
          Terminate Session
        </button>
      </aside>

      {/* Main content body panels container */}
      <main className="grow p-6 lg:p-8 space-y-6 overflow-x-hidden" id="main_dashboard_body">
        
        {/* Dynamic presence alerts notifier */}
        {notification && (
          <div className="bg-indigo-950/45 border border-indigo-500/30 text-indigo-300 p-3.5 rounded-lg text-xs leading-normal flex items-center gap-2.5 shadow-md animate-fade-in" id="presence_alert">
            <AlertCircle className="h-5 w-5 text-indigo-400 shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Global configurations sub-header metrics */}
        <header className="flex flex-col md:flex-row md:items-center justify-between bg-slate-950 p-5 rounded-xl border border-slate-850 gap-4" id="main_header_metrics">
          <div className="space-y-1">
            <h2 className="text-xl font-mono font-bold text-white tracking-widest flex items-center gap-2">
              Welcome, {userSession.username}
            </h2>
            <p className="text-xs text-slate-400 font-sans">
              Review customized roadmap benchmarks, track subtasks, and schedule AI mock evaluations.
            </p>
          </div>

          {/* Editable target parameters */}
          <div className="flex flex-wrap gap-4 items-center" id="session_filters_bar">
            
            <div className="space-y-1">
              <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Selected Role</span>
              <select
                value={currentRole}
                onChange={(e) => {
                  const roleVal = e.target.value;
                  setCurrentRole(roleVal);
                  localStorage.setItem("placement_current_role", roleVal);
                  onUpdateSession({
                    ...userSession,
                    targetRole: roleVal
                  });
                }}
                className="bg-slate-900 border border-slate-800 text-xs rounded py-1 px-2.5 text-slate-200 outline-none focus:border-indigo-505"
                id="header_role_select"
              >
                {Object.keys(ROLE_SKILLS_MAP).map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] font-mono text-slate-500 uppercase block font-bold">Current Domain / Skill</span>
              <select
                value={currentDomain}
                onChange={(e) => {
                  const d = e.target.value;
                  setCurrentDomain(d);
                  localStorage.setItem("placement_current_domain", d);
                }}
                className="bg-slate-900 border border-slate-800 text-xs rounded py-1 px-2.5 text-slate-200 outline-none focus:border-indigo-505 font-mono"
                id="header_skill_select"
              >
                {(() => {
                  const base = ROLE_SKILLS_MAP[currentRole] || [];
                  const custom = (() => {
                    const saved = localStorage.getItem("placement_custom_skills");
                    if (saved) {
                      try {
                        const parsed = JSON.parse(saved);
                        return parsed[currentRole] || [];
                      } catch (e) {}
                    }
                    return [];
                  })();
                  const combined = Array.from(new Set([...base, ...custom]));
                  return combined.map((sk) => (
                    <option key={sk} value={sk}>{sk}</option>
                  ));
                })()}
              </select>
            </div>

          </div>
        </header>

        {/* Switch content segments based on navigation selector */}
        <section className="animate-fade-in" id="content_canvas">
          
          {activeTab === "overview" && (
            <div className="space-y-6" id="dashboard_portal_overview">
              
              {/* High level status metrics list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="stats_cards">
                
                <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-xl space-y-2">
                  <span className="text-xs font-mono text-slate-500 uppercase block">Target Pathway</span>
                  <span className="text-base font-bold text-white block truncate">{currentRole}</span>
                  <span className="text-[10px] text-indigo-400 font-mono block">Weekly Goal Core: Week {currentWeek}</span>
                </div>

                <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-xl space-y-2">
                  <span className="text-xs font-mono text-slate-500 uppercase block">Preferred Skill Track</span>
                  <span className="text-base font-bold text-white block">{currentDomain}</span>
                  <span className="text-[10px] text-indigo-400 font-mono block">Separate trackers active</span>
                </div>

                <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-xl space-y-2">
                  <span className="text-xs font-mono text-slate-500 uppercase block">Pathway Completion</span>
                  <span className="text-2xl font-extrabold text-white tracking-tight">{activeRoadmap ? activeRoadmap.progress : 0}%</span>
                  <span className="text-[10px] text-emerald-400 font-mono block">Updated dynamic criteria</span>
                </div>

                <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-xl space-y-2">
                  <span className="text-xs font-mono text-slate-500 uppercase block">Readiness Index</span>
                  <span className="text-2xl font-extrabold text-indigo-400 tracking-tight">{readinessScore}%</span>
                  <span className="text-[10px] text-indigo-300 font-mono block">Calculated capabilities</span>
                </div>

              </div>

              {/* Attendance calendar and checklists bento grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="bento_overview_panels">
                
                {/* Visual Attendance Calendar card */}
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4" id="calendar_bento_item">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                    <h3 className="text-xs font-mono font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                      <CalendarIcon className="h-4 w-4 text-slate-500" />
                      Attendance Calendar
                    </h3>
                    <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.2 rounded font-mono font-semibold">
                      Present Today
                    </span>
                  </div>

                  {/* Month Grid display */}
                  <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-mono" id="attendance_month_grid">
                    {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => (
                       <span key={d} className="text-slate-600 font-bold py-1 text-[10px]">{d}</span>
                    ))}
                    
                    {/* Simulated Month Days (first few empty shifts, then days blocks) */}
                    {Array.from({ length: 3 }).map((_, idx) => (
                      <span key={`empty_${idx}`} className="p-1"></span>
                    ))}
                    
                    {Array.from({ length: 28 }).map((_, idx) => {
                      const dayInt = idx + 1;
                      const dayStr = `2026-06-${dayInt.toString().padStart(2, "0")}`;
                      const isPresent = attendance.presentDays.includes(dayStr);
                      return (
                        <span
                          key={idx}
                          className={`p-1.5 rounded-md text-[11px] font-bold ${
                            isPresent
                              ? "bg-emerald-550/20 text-emerald-400 border border-emerald-500/30"
                              : "bg-slate-950/20 text-slate-550 border border-slate-950"
                          }`}
                          id={`calendar_day_${dayInt}`}
                        >
                          {dayInt}
                        </span>
                      );
                    })}
                  </div>

                  <div className="text-xs font-sans text-slate-400 leading-normal border-t border-slate-850 pt-3 mt-1 text-center" id="attendance_evaluation_bar">
                    Open placement pilot daily to mark presence, maintain streak ratios, and earn achievements.
                  </div>
                </div>

                {/* Today's preparation tasks targets (renamed fields requested) */}
                <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4" id="checklist_bento_item">
                  
                  <div className="flex justify-between items-center border-b border-slate-850 pb-2">
                    <h3 className="text-xs font-mono font-bold uppercase text-slate-505 tracking-wider flex items-center gap-1.5">
                      <TrendingUp className="h-4 w-4 text-indigo-400" />
                      Today's Preparation Tasks
                    </h3>
                    <span className="text-[10px] text-slate-500 uppercase font-mono">Current week goal</span>
                  </div>

                  <div className="space-y-2.5" id="upcoming_tasks_overview">
                    {dailyTasks.length > 0 ? (
                      dailyTasks.map((task) => (
                        <div
                          key={task.id}
                          className={`p-3 rounded-lg border flex justify-between items-center gap-4 text-xs font-sans transition-all ${
                            task.completed
                              ? "bg-slate-950/20 border-slate-850 opacity-60 text-slate-500"
                              : "bg-slate-950/60 border-slate-850/80 text-white"
                          }`}
                          id={`daily_task_row_${task.id}`}
                        >
                          <div className="space-y-1">
                            <span className={`font-bold block ${task.completed ? "line-through text-slate-500" : "text-white"}`}>
                              {task.title}
                            </span>
                            <p className="text-[11px] text-slate-400">{task.description}</p>
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => handleToggleDailyTask(task.id)}
                            className={`h-6 w-6 rounded-lg border flex items-center justify-center transition-all shrink-0 ${
                              task.completed
                                ? "bg-emerald-500 border-emerald-400 text-slate-950"
                                : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-650"
                            }`}
                            id={`daily_task_cb_${task.id}`}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-6 text-xs text-slate-500">
                        No active preparation tasks. Switch roles or domains to configure checklist benchmarks.
                      </div>
                    )}
                  </div>

                </div>

              </div>

               {/* Course resources section */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl space-y-4" id="general_resources_segment">
                <h4 className="text-xs font-mono font-bold uppercase text-slate-500 tracking-wider">Placement Preparation Resources ({currentRole})</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="generic_resources_links">
                  
                  {(ROLE_RESOURCES_MAP[currentRole] || [
                    { name: "Google Careers Portal", url: "https://careers.google.com", category: "Direct portal access" },
                    { name: "LeetCode DSA Challenges", url: "https://leetcode.com", category: "Interactive compilation" },
                    { name: "Amazon Job Index", url: "https://amazon.jobs", category: "Active portal access" }
                  ]).map((res, idx) => (
                    <a 
                      key={idx}
                      href={res.url} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="p-4 bg-slate-950/60 border border-slate-850 hover:border-slate-755 rounded-lg flex flex-col justify-between transition-all group"
                    >
                      <span className="text-sm font-bold text-white group-hover:text-indigo-400 transition-all">{res.name}</span>
                      <span className="text-[10px] text-slate-500 font-mono mt-2 block uppercase">{res.category || "Reference Portal"}</span>
                    </a>
                  ))}

                </div>
              </div>

            </div>
          )}

          {activeTab === "assessment" && (
            <Assessment
              currentRole={currentRole}
              savedScore={readinessScore}
              onComplete={(score) => {
                setReadinessScore(score);
                if (activeRoadmap) {
                  const updated = { ...activeRoadmap, readinessScore: score };
                  setActiveRoadmap(updated);
                  localStorage.setItem("placement_pilot_roadmap", JSON.stringify(updated));
                }
              }}
            />
          )}

          {activeTab === "roadmap" && (
            <Roadmap
              userSession={userSession}
              savedRoadmap={activeRoadmap || undefined}
              onRoadmapUpdate={handleUpdateRoadmap}
            />
          )}

          {activeTab === "tracker" && (
            <SkillTracker
              currentSkill={currentDomain}
              currentRole={currentRole}
            />
          )}

          {activeTab === "knowledge" && (
            <KnowledgeBase
              currentRole={currentRole}
              currentDomain={currentDomain}
            />
          )}

          {activeTab === "targets" && (
            <CompanyTargets
              userSession={userSession}
              currentSkill={currentDomain}
              currentRole={currentRole}
            />
          )}

          {activeTab === "interview" && (
            <MockInterview
              currentRole={currentRole}
            />
          )}

          {activeTab === "analyzer" && (
            <ResumeAnalyzer
              currentRole={currentRole}
              currentSkill={currentDomain}
            />
          )}

          {activeTab === "chat" && (
            <MentorChat
              userSession={userSession}
              currentRole={currentRole}
              currentDomain={currentDomain}
            />
          )}

          {activeTab === "profile" && (
            <Profile
              userSession={userSession}
              currentRole={currentRole}
              currentDomain={currentDomain}
              readinessScore={readinessScore}
              onUpdateSession={onUpdateSession}
              onRoleChange={(newRole) => {
                setCurrentRole(newRole);
                localStorage.setItem("placement_current_role", newRole);
              }}
            />
          )}

        </section>

      </main>

    </div>
  );
}
