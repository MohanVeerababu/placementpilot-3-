/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { GeneratedRoadmap, TechnicalBackground, Task, RoadmapWeek, UserSession } from "../types";
import {
  Compass,
  Calendar,
  Layers,
  Sparkles,
  BookOpen,
  CheckCircle,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Info
} from "lucide-react";

interface RoadmapProps {
  userSession: UserSession;
  onRoadmapUpdate?: (roadmap: GeneratedRoadmap) => void;
  savedRoadmap?: GeneratedRoadmap;
}

// Helper curriculum data for standard skills
const SKILL_CURRICULUM_TEMPLATES: Record<string, string[]> = {
  DSA: ["Arrays & Strings", "Linked Lists & Stacks", "Queues & HashMaps", "Trees & Recursion", "Graphs", "Dynamic Programming", "Mock Interviews"],
  Python: ["Syntax, Loops & Conditions", "Data Structures & Functions", "OOP Principles & File I/O", "REST APIs & Databases", "Data Processing Libraries", "Core Projects"],
  C: ["Syntax, I/O & Operators", "Control Statements & Functions", "Arrays & String Handling", "Pointers & Memory Allocation", "Structures & Unions", "File Operations"],
  CP: ["Complex OOP & Class Interfaces", "STL Container Library & Algorithms", "DSA & Tree Traversal", "Competitive Programming Algorithms", "Platform System Design Problems"],
  Java: ["Core Java & Variables", "OOP Principles", "Java Collections Framework", "JDBC & Database Integration", "Spring Boot Basics", "API Deployments"],
  TypeScript: ["Types, Unions & Interfaces", "Advanced Generics & Utility Types", "React with TypeScript Structure", "Strict Mode API proxy systems", "TypeScript Test Suites"],
  SQL: ["Select Queries & Grouping", "Joins, Unions & Nested Queries", "Subqueries & Window Functions", "Query Optimization & Index Rules", "Transactions & Schemas"],
  "Full Stack": ["HTML & CSS Layouts", "Vanilla Javascript ES6+", "React Components & Hooks", "NodeJS & Express Framework", "MongoDB Integration", "Authentication Gateway", "PlacementPilot Project Delivery"],
};

// Roles core tech tracking
const ROLE_TECH_MAP: Record<string, string[]> = {
  "Data Analyst": ["SQL", "Python", "Power BI", "Tableau"],
  "Full Stack": ["HTML", "CSS", "JavaScript", "React", "Node.js", "Express", "MongoDB"],
  "Software Engineer": ["DSA", "OOP", "DBMS", "System Design", "Projects"],
  "Machine Learning": ["Python", "Statistics", "Pandas", "NumPy", "Scikit Learn", "PyTorch"],
  DevOps: ["Linux", "Git", "Docker", "AWS", "CI/CD", "Kubernetes"],
  Backend: ["Java", "Spring Boot", "SQL", "APIs"],
  Frontend: ["HTML", "CSS", "JavaScript", "React", "TypeScript"],
};

export const generateRoadmap = (
  skill: string,
  timelineDays: number,
  dailyHours: number,
  currentLevel: TechnicalBackground
): GeneratedRoadmap => {
  const isRole = ROLE_TECH_MAP[skill] !== undefined;
  const topics = isRole ? ROLE_TECH_MAP[skill] : (SKILL_CURRICULUM_TEMPLATES[skill] || ["Fundamentals", "Intermediate Focus", "Deployment Practice"]);

  // Calculate timeline plan label
  let timelineLabel: "Crash Plan" | "Balanced Plan" | "Detailed Plan" = "Balanced Plan";
  if (timelineDays <= 30) timelineLabel = "Crash Plan";
  else if (timelineDays > 60) timelineLabel = "Detailed Plan";

  // Multiplier for duration/hours
  const hoursMultiplier = currentLevel === "Advanced" ? 0.8 : (currentLevel === "Intermediate" ? 1.0 : 1.3);

  const totalWeeks = Math.max(2, Math.ceil(timelineDays / 7));

  const roadmapWeeks: RoadmapWeek[] = [];

  for (let w = 1; w <= totalWeeks; w++) {
    const topicIdx = (w - 1) % topics.length;
    const currentTopicName = topics[topicIdx];

    const weeklyEstimated = Math.round(dailyHours * 7 * hoursMultiplier);

    const tasks: Task[] = [
      {
        id: `${skill}_w${w}_t1`,
        title: `Comprehensive study on ${currentTopicName}`,
        whatToStudy: `Deep dive theoretical paradigms of ${currentTopicName} tailored for ${currentLevel} learners.`,
        practiceTarget: `Implement 3 baseline structures using standard compilers.`,
        resource: `https://www.youtube.com/results?search_query=learn+${encodeURIComponent(currentTopicName)}`,
        successCriteria: "Run test scenarios locally with clean output compilation.",
        completed: false,
      },
      {
        id: `${skill}_w${w}_t2`,
        title: `Mock problem-solving in ${currentTopicName}`,
        whatToStudy: `Algorithmic optimization patterns.`,
        practiceTarget: `Solve at least 5 intermediate practice targets tracking runtime parameters.`,
        resource: "https://leetcode.com",
        successCriteria: "All assertions evaluate successfully.",
        completed: false,
      }
    ];

    roadmapWeeks.push({
      week: w,
      goal: `Stabilize competence in ${currentTopicName}`,
      estimatedHours: weeklyEstimated,
      tasks,
      milestone: `Milestone certification standard on ${currentTopicName} completed.`,
      progress: 0,
    });
  }

  return {
    skill,
    timeline: timelineLabel,
    readinessScore: currentLevel === "Advanced" ? 85 : (currentLevel === "Intermediate" ? 65 : 40),
    progress: 0,
    roadmap: roadmapWeeks,
  };
};

export default function Roadmap({ userSession, onRoadmapUpdate, savedRoadmap }: RoadmapProps) {
  // Option state managers
  const [selectedType, setSelectedType] = useState<"universal" | "roleBased">("universal");
  const [selectedSkill, setSelectedSkill] = useState<string>("DSA");
  const [selectedRole, setSelectedRole] = useState<string>("Software Engineer");
  const [timelineDays, setTimelineDays] = useState<number>(45);
  const [dailyHours, setDailyHours] = useState<number>(4);
  const [techLevel, setTechLevel] = useState<TechnicalBackground>("Beginner");

  const [activeRoadmap, setActiveRoadmap] = useState<GeneratedRoadmap | null>(savedRoadmap || null);
  const [showUpdatedAlert, setShowUpdatedAlert] = useState<boolean>(false);

  // Load saved state if any
  useEffect(() => {
    if (savedRoadmap) {
      setActiveRoadmap(savedRoadmap);
    }
  }, [savedRoadmap]);

  const handleGenerate = () => {
    const activeTarget = selectedType === "universal" ? selectedSkill : selectedRole;
    const computed = generateRoadmap(activeTarget, timelineDays, dailyHours, techLevel);

    setActiveRoadmap(computed);
    setShowUpdatedAlert(true);
    if (onRoadmapUpdate) {
      onRoadmapUpdate(computed);
    }

    // Hide notification alert after delay
    setTimeout(() => {
      setShowUpdatedAlert(false);
    }, 4000);
  };

  const handleToggleTask = (weekIndex: number, taskId: string) => {
    if (!activeRoadmap) return;

    const updatedRoadmapObj = { ...activeRoadmap };
    const currentWeekItem = updatedRoadmapObj.roadmap[weekIndex];
    
    // Toggle check
    currentWeekItem.tasks = currentWeekItem.tasks.map(t => {
      if (t.id === taskId) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });

    // Recompute week progress
    const completedTasksCount = currentWeekItem.tasks.filter(t => t.completed).length;
    currentWeekItem.progress = Math.round((completedTasksCount / currentWeekItem.tasks.length) * 100);

    // Recompute total roadmap progress
    let totalTasksCount = 0;
    let totalCompletedTasksCount = 0;
    updatedRoadmapObj.roadmap.forEach(w => {
      totalTasksCount += w.tasks.length;
      totalCompletedTasksCount += w.tasks.filter(t => t.completed).length;
    });

    updatedRoadmapObj.progress = Math.round((totalCompletedTasksCount / totalTasksCount) * 100);

    // Update readiness score incrementally based on task completions
    const baseReadiness = techLevel === "Advanced" ? 85 : (techLevel === "Intermediate" ? 65 : 40);
    updatedRoadmapObj.readinessScore = Math.min(100, Math.round(baseReadiness + (updatedRoadmapObj.progress * 0.15)));

    setActiveRoadmap(updatedRoadmapObj);
    if (onRoadmapUpdate) {
      onRoadmapUpdate(updatedRoadmapObj);
    }
  };

  return (
    <div className="space-y-8 text-slate-100 font-sans" id="roadmap_tab_view">
      {/* Parameter Selection panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl relative overflow-hidden" id="roadmap_configurator">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <Layers className="h-24 w-24 text-indigo-400" />
        </div>

        <div className="border-b border-slate-800 pb-4 mb-6">
          <h3 className="text-xl font-mono font-bold text-white flex items-center gap-2">
            <Compass className="h-5 w-5 text-indigo-400" />
            Recalibrate Candidate Roadmap
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Specify recruitment constraints to automatically synthesize detailed timelines and academic targets.
          </p>
        </div>

        {showUpdatedAlert && (
          <div className="mb-4 bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 p-3 rounded-lg text-sm flex items-center gap-2" id="updated_alert">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>Roadmap Updated successfully for {selectedType === "universal" ? selectedSkill : selectedRole}!</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Engine Selector */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Roadmap Target Category</label>
            <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-850">
              <button
                type="button"
                onClick={() => setSelectedType("universal")}
                className={`w-full py-1.5 text-xs font-semibold rounded-md transition-all ${
                  selectedType === "universal" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
                }`}
                id="engine_universal_btn"
              >
                Universal Skill
              </button>
              <button
                type="button"
                onClick={() => setSelectedType("roleBased")}
                className={`w-full py-1.5 text-xs font-semibold rounded-md transition-all ${
                  selectedType === "roleBased" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
                }`}
                id="engine_role_btn"
              >
                Role Specific
              </button>
            </div>
          </div>

          {/* Skill / Role selection Dropdown */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Target Selection</label>
            {selectedType === "universal" ? (
              <select
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg text-slate-200 py-1.5 px-3 text-sm focus:border-indigo-500 outline-none focus:ring-1 focus:ring-indigo-500"
                id="skill_selector_dropdown"
              >
                <option value="DSA">DSA (Data Structures & Algorithms)</option>
                <option value="Python">Python Core & Library Design</option>
                <option value="C">C Procedural Syntax</option>
                <option value="CP">C++ & Competitive STL</option>
                <option value="Java">Java Core & Spring Databases</option>
                <option value="TypeScript">TypeScript Static Declarations</option>
                <option value="SQL">SQL Aggregates & Triggers</option>
                <option value="Full Stack">Full Stack Delivery</option>
              </select>
            ) : (
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg text-slate-200 py-1.5 px-3 text-sm focus:border-indigo-500 outline-none focus:ring-1 focus:ring-indigo-500"
                id="role_selector_dropdown"
              >
                <option value="Data Analyst">Data Analyst Track</option>
                <option value="Full Stack">Full Stack Engineer</option>
                <option value="Software Engineer">Core Software Engineer</option>
                <option value="Machine Learning">Machine Learning Engineer</option>
                <option value="DevOps">DevOps & CI/CD Systems</option>
                <option value="Backend">Backend Engineer</option>
                <option value="Frontend">Frontend Specialist</option>
              </select>
            )}
          </div>

          {/* Technical Background Replace */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Technical Background</label>
            <select
              value={techLevel}
              onChange={(e) => setTechLevel(e.target.value as TechnicalBackground)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg text-slate-200 py-1.5 px-3 text-sm focus:border-indigo-500 outline-none focus:ring-1 focus:ring-indigo-500"
              id="bg_level_selector"
            >
              <option value="No Experience">No Experience (Curriculum Fundamentals)</option>
              <option value="Beginner">Beginner (Introductory Targets)</option>
              <option value="Intermediate">Intermediate (Balanced Placement Prep)</option>
              <option value="Advanced">Advanced (Sprint Mode Elite Practice)</option>
            </select>
          </div>

          {/* Timeline Select */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Prep Timeline (Days)</label>
            <div className="flex gap-4 items-center">
              <input
                type="range"
                min="15"
                max="120"
                value={timelineDays}
                onChange={(e) => setTimelineDays(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                id="timeline_days_slider"
              />
              <span className="text-sm font-semibold text-white shrink-0 w-12 text-right">{timelineDays} Days</span>
            </div>
          </div>

          {/* Daily hours Select */}
          <div className="space-y-2">
            <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Daily Study Intensity</label>
            <div className="flex gap-4 items-center">
              <input
                type="range"
                min="1"
                max="12"
                value={dailyHours}
                onChange={(e) => setDailyHours(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                id="daily_hours_slider"
              />
              <span className="text-sm font-semibold text-white shrink-0 w-12 text-right">{dailyHours} Hrs</span>
            </div>
          </div>

          {/* Generate Button */}
          <div className="flex items-end">
            <button
              onClick={handleGenerate}
              className="w-full py-2 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 text-white font-bold rounded-lg text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/20"
              id="generate_roadmap_btn"
            >
              <Sparkles className="h-4 w-4 fill-white" />
              Generate Roadmap Solution
            </button>
          </div>

        </div>
      </div>

      {/* Active Roadmap View */}
      {activeRoadmap ? (
        <div className="space-y-6" id="roadmap_display_panel">
          
          {/* High level stats metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4" id="roadmap_summary_metrics">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="block text-xs font-mono text-slate-500 uppercase">Focus Concept</span>
              <span className="text-lg font-bold text-white block mt-1">{activeRoadmap.skill}</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="block text-xs font-mono text-slate-500 uppercase">Timeline Intensity</span>
              <span className="text-lg font-bold text-white block mt-1">{activeRoadmap.timeline}</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="block text-xs font-mono text-slate-500 uppercase">Recruitment Readiness</span>
              <span className="text-lg font-bold text-indigo-400 block mt-1">{activeRoadmap.readinessScore}%</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl">
              <span className="block text-xs font-mono text-slate-500 uppercase">Preparation Finished</span>
              <span className="text-lg font-bold text-emerald-400 block mt-1">{activeRoadmap.progress}%</span>
            </div>
          </div>

          {/* Visual Progress percentage slider */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between gap-6" id="progress_overview_bar">
            <span className="text-xs font-mono text-slate-400">Preparation Progress</span>
            <div className="grow bg-slate-950 h-2 rounded-full overflow-hidden relative">
              <div className="bg-emerald-500 h-2 transition-all duration-300" style={{ width: `${activeRoadmap.progress}%` }}></div>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-400">{activeRoadmap.progress}%</span>
          </div>

          {/* Detailed Weeks Sequence */}
          <div className="space-y-4" id="weeks_list">
            {activeRoadmap.roadmap.map((weekItem, wIdx) => (
              <div key={weekItem.week} className="bg-slate-900 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-all" id={`week_card_${wIdx}`}>
                
                {/* Week Header */}
                <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 mb-4 gap-3">
                  <div className="flex items-center gap-3">
                    <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg text-sm font-bold font-mono">
                      Week {weekItem.week}
                    </span>
                    <div>
                      <h4 className="text-base font-bold text-white uppercase tracking-tight">{weekItem.goal}</h4>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Estimate: {weekItem.estimatedHours} study hours</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500 font-mono">Completed: {weekItem.progress}%</span>
                    <div className="w-20 bg-slate-950 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-1.5" style={{ width: `${weekItem.progress}%` }}></div>
                    </div>
                  </div>
                </div>

                {/* Week Tasks checklist */}
                <div className="space-y-4">
                  {weekItem.tasks.map((task, tIdx) => (
                    <div
                      key={task.id}
                      className={`p-4 rounded-lg flex gap-4 transition-all ${
                        task.completed ? "bg-slate-950/20 opacity-70" : "bg-slate-950/50"
                      }`}
                      id={`task_row_${wIdx}_${tIdx}`}
                    >
                      {/* Checkbox item */}
                      <button
                        onClick={() => handleToggleTask(wIdx, task.id)}
                        className={`h-5 w-5 rounded border mt-0.5 flex items-center justify-center shrink-0 transition-all ${
                          task.completed
                            ? "bg-emerald-500 border-emerald-400 text-slate-900"
                            : "border-slate-700 hover:border-slate-500 bg-slate-900"
                        }`}
                        id={`task_checkbox_${wIdx}_${tIdx}`}
                      >
                        {task.completed && <CheckCircle className="h-3.5 w-3.5 fill-slate-900" />}
                      </button>

                      {/* Content block */}
                      <div className="grow space-y-2">
                        <div className="flex justify-between items-start gap-4">
                          <h5 className={`text-sm font-semibold ${task.completed ? "line-through text-slate-500" : "text-white"}`}>
                            {task.title}
                          </h5>
                          {task.resource && (
                            <a
                              href={task.resource}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-all shrink-0"
                            >
                              Open resource
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>

                        {/* Custom tags as required */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          <div className="bg-slate-900/40 p-2.5 rounded border border-slate-800/60">
                            <span className="block font-mono text-[10px] text-slate-500 uppercase tracking-widest mb-0.5">Today's Preparation Tasks</span>
                            <span className="text-slate-300">{task.whatToStudy}</span>
                          </div>
                          <div className="bg-slate-900/40 p-2.5 rounded border border-slate-800/60">
                            <span className="block font-mono text-[10px] text-slate-500 uppercase tracking-widest mb-0.5">Evaluation Metric</span>
                            <span className="text-slate-300">{task.successCriteria}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Current Weekly Goal (renamed from Milestone Target) */}
                <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400 gap-4 bg-slate-950/20 px-3 py-2 rounded" id="milestone_goal_footer">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-3.5 w-3.5 text-indigo-400" />
                    <strong>Current Weekly Goal:</strong>
                    <span>{weekItem.milestone}</span>
                  </div>
                  <ChevronRight className="h-4 w-4 text-slate-600" />
                </div>

              </div>
            ))}
          </div>

        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400" id="empty_roadmap_display">
          <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-3" />
          <h4 className="text-white font-bold text-base mb-1">No Roadmap Synthesized</h4>
          <p className="text-sm max-w-sm mx-auto">
            Choose a target skill or role above, adjust your days, and press dynamic synthetic compiler.
          </p>
        </div>
      )}
    </div>
  );
}
