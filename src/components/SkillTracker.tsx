/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from "react";
import { Check, Plus, Trash2, Award, Zap, BookOpen } from "lucide-react";

interface SkillTrackerProps {
  currentSkill: string;
  currentRole?: string;
}

interface CustomSubtask {
  id: string;
  title: string;
  completed: boolean;
}

const ROLE_SKILLS_MAP: Record<string, string[]> = {
  "Software Engineer": ["DSA", "C++", "Java", "C", "System Design", "Web Architecture", "Database Internals"],
  "Data Analyst": ["SQL", "Python", "Power BI", "Statistics", "Big Data", "Cloud Basics", "Excel & VBA"],
  "Full Stack Specialist": ["Full Stack", "TypeScript", "SQL", "React & Redux", "Node.js & Express", "Docker & Kubernetes", "API Design"],
  "ML Architect": ["Python", "DSA", "SQL", "Deep Learning", "NLP & LLMs", "TensorFlow & PyTorch", "Feature Engineering"],
  "SRE DevOps": ["Python", "C", "SQL", "Terraform & IaC", "CI/CD & GitOps", "AWS/GCP Cloud", "Linux Internals"]
};

const DEFAULT_SUBTASKS_BY_SKILL: Record<string, string[]> = {
  DSA: ["Arrays Reverse & Rotation", "Linked List Cycle Detection", "Two pointers array structures", "HashMap frequency search", "Recursive depth counting", "Dynamic program grid patterns", "Tree paths serialization", "Graph breadth path finder"],
  Python: ["List/Dict comprehensions", "Generator yield optimizations", "OOP multi-inheritance structures", "Exception Handling suites", "API endpoints JSON retrieval", "File logging write pipelines"],
  C: ["Pointer memory parsing", "Structure size padding calculations", "String manipulation functions", "Recursion stack limit tests", "Header compilation setups"],
  "C++": ["STL sorting/filtering routines", "Polymorphism class overrides", "Smart pointer references", "Template class definitions", "Thread execution joins"],
  Java: ["Stream functional filters", "Garbage collection parameters", "Spring controller mappings", "JDBC transactional commit queries", "Inheritance architecture models"],
  TypeScript: ["Strict null/undefined checkers", "Generics type configurations", "React state props assertions", "API response interfaces mapping", "Namespace setup structures"],
  SQL: ["Inner/Outer/Full outer joins", "Window rank partition clauses", "Subquery exist evaluations", "Index optimization layouts", "Safe database migrations"],
  "Full Stack": ["Semantic HTML elements", "Async fetch network calls", "React hook state updates", "Express route handlers design", "MongoDB index optimizations", "Security cookie verifications"],
};

export default function SkillTracker({ currentSkill, currentRole }: SkillTrackerProps) {
  const [activeSkillKey, setActiveSkillKey] = useState<string>("DSA");
  const [subtasks, setSubtasks] = useState<CustomSubtask[]>([]);
  const [inputValue, setInputValue] = useState("");

  // Custom skills state manager
  const [customSkills, setCustomSkills] = useState<Record<string, string[]>>(() => {
    const saved = localStorage.getItem("placement_custom_skills");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {};
  });

  const [isAddingCustomSkill, setIsAddingCustomSkill] = useState(false);
  const [newSkillInputValue, setNewSkillInputValue] = useState("");

  const handleConfirmAddCustomSkill = () => {
    const term = newSkillInputValue.trim();
    if (!term) return;
    
    // Append to role
    const r = currentRole || "Software Engineer";
    const currentRoleCustom = customSkills[r] || [];
    const baseList = ROLE_SKILLS_MAP[r] || [];
    
    if (baseList.map(s => s.toLowerCase()).includes(term.toLowerCase()) || currentRoleCustom.map(s => s.toLowerCase()).includes(term.toLowerCase())) {
      setIsAddingCustomSkill(false);
      setNewSkillInputValue("");
      return;
    }

    const updatedCustom = {
      ...customSkills,
      [r]: [...currentRoleCustom, term]
    };
    setCustomSkills(updatedCustom);
    localStorage.setItem("placement_custom_skills", JSON.stringify(updatedCustom));
    setActiveSkillKey(term);
    setIsAddingCustomSkill(false);
    setNewSkillInputValue("");
  };

  // Get filtered skills based on role (combining static and custom skills)
  const baseSkills = ROLE_SKILLS_MAP[currentRole || "Software Engineer"] || ["DSA", "Python", "C", "C++", "Java", "TypeScript", "SQL", "Full Stack"];
  const currentRoleCustom = customSkills[currentRole || "Software Engineer"] || [];
  const allowedSkills = Array.from(new Set([...baseSkills, ...currentRoleCustom]));

  // Map user readable skill to storage key
  const getStorageKey = (skill: string) => {
    switch (skill.toLowerCase()) {
      case "dsa": return "dsaProgress";
      case "python": return "pythonProgress";
      case "c": return "cProgress";
      case "c++":
      case "cpp": return "cppProgress";
      case "java": return "javaProgress";
      case "typescript": return "typescriptProgress";
      case "sql": return "sqlProgress";
      case "full stack": return "fullstackProgress";
      default: return `${skill.toLowerCase().replace(/\s+/g, "_")}Progress`;
    }
  };

  // Synchronize on mount and when activeSkillKey changes
  useEffect(() => {
    const key = getStorageKey(activeSkillKey);
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        setSubtasks(JSON.parse(saved));
      } catch (e) {
        loadDefaultSubtasks(activeSkillKey);
      }
    } else {
      loadDefaultSubtasks(activeSkillKey);
    }
  }, [activeSkillKey]);

  // Synchronize with parent's preferred skill and role filtering
  useEffect(() => {
    if (currentSkill && allowedSkills.includes(currentSkill)) {
      setActiveSkillKey(currentSkill);
    } else if (!allowedSkills.includes(activeSkillKey)) {
      setActiveSkillKey(allowedSkills[0] || "DSA");
    }
  }, [currentSkill, currentRole, customSkills]);

  const loadDefaultSubtasks = (skillName: string) => {
    const baseline = DEFAULT_SUBTASKS_BY_SKILL[skillName] || ["Concept tutorial basics", "Sandbox local programming", "Sample assessment check"];
    const loadedList: CustomSubtask[] = baseline.map((t, idx) => ({
      id: `${skillName}_track_task_${idx}`,
      title: t,
      completed: false,
    }));
    setSubtasks(loadedList);
    saveToStorage(skillName, loadedList);
  };

  const saveToStorage = (skillName: string, items: CustomSubtask[]) => {
    const key = getStorageKey(skillName);
    localStorage.setItem(key, JSON.stringify(items));
  };

  const handleToggle = (id: string) => {
    const updated = subtasks.map(t => {
      if (t.id === id) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });
    setSubtasks(updated);
    saveToStorage(activeSkillKey, updated);
  };

  const handleAddTask = (e: FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newTask: CustomSubtask = {
      id: `${activeSkillKey}_track_task_user_${Date.now()}`,
      title: inputValue.trim(),
      completed: false,
    };

    const updated = [...subtasks, newTask];
    setSubtasks(updated);
    saveToStorage(activeSkillKey, updated);
    setInputValue("");
  };

  const handleDeleteTask = (id: string) => {
    const updated = subtasks.filter(t => t.id !== id);
    setSubtasks(updated);
    saveToStorage(activeSkillKey, updated);
  };

  // Compute metrics
  const total = subtasks.length;
  const completed = subtasks.filter(t => t.completed).length;
  const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl text-slate-100 font-sans" id="skill_tracker_panel">
      
      {/* Skill Tabs */}
      <div className="flex flex-wrap gap-1.5 mb-6 bg-slate-950 p-1.5 rounded-lg border border-slate-800 items-center justify-between" id="skill_tabs_selector">
        <div className="flex flex-wrap gap-1.5">
          {allowedSkills.map((skillName) => (
            <button
              key={skillName}
              onClick={() => setActiveSkillKey(skillName)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeSkillKey === skillName
                  ? "bg-slate-800 text-white shadow font-mono"
                  : "text-slate-400 hover:text-slate-300"
              }`}
              id={`skill_tab_${skillName.replace(/\s+/g, "_")}`}
            >
              {skillName}
            </button>
          ))}
        </div>

        {/* Compact custom skill addition button */}
        <div className="flex items-center gap-1.5 px-1.5 py-1">
          {isAddingCustomSkill ? (
            <div className="flex items-center gap-1" id="custom_skill_addon_input_group">
              <input
                type="text"
                value={newSkillInputValue}
                onChange={(e) => setNewSkillInputValue(e.target.value)}
                placeholder="e.g., Docker"
                className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-slate-200 outline-none w-28 placeholder:text-slate-600 font-mono"
                id="custom_skill_name_input"
                autoFocus
              />
              <button
                type="button"
                onClick={handleConfirmAddCustomSkill}
                className="p-1 px-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded text-xs transition-all font-mono font-bold"
                id="custom_skill_confirm"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setIsAddingCustomSkill(false)}
                className="text-[10px] text-slate-500 hover:text-slate-300 px-1 font-mono"
                id="custom_skill_cancel"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAddingCustomSkill(true)}
              className="px-2.5 py-1 bg-slate-900 border border-slate-800 hover:border-slate-750 text-[10px] text-slate-400 font-mono font-bold uppercase rounded flex items-center gap-1 transition-all"
              id="skill_tracker_add_custom_btn"
            >
              <Plus className="h-3 w-3 text-indigo-400" />
              Add Custom Skill
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Dial Card metrics */}
        <div className="bg-slate-950/80 border border-slate-850 p-6 rounded-xl flex flex-col items-center justify-center text-center relative overflow-hidden" id="skill_visual_dial">
          <div className="absolute top-2 right-2 text-indigo-400">
            <Award className="h-5 w-5" />
          </div>

          <h4 className="text-sm font-mono text-slate-400 uppercase tracking-widest mb-4">
            {activeSkillKey} Completion
          </h4>

          {/* SVG Progress Circle Ring */}
          <div className="relative h-32 w-32 flex items-center justify-center mb-4">
            <svg className="absolute transform -rotate-90 w-32 h-32">
              <circle
                cx="64"
                cy="64"
                r="52"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                className="text-slate-850"
              />
              <circle
                cx="64"
                cy="64"
                r="52"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={326.7}
                strokeDashoffset={326.7 - (326.7 * progressPercent) / 100}
                className="text-indigo-500 transition-all duration-500"
              />
            </svg>
            <div className="text-center z-10">
              <span className="text-3xl font-extrabold text-white">{progressPercent}%</span>
              <span className="block text-[9px] text-slate-500 tracking-wider font-mono">Completed</span>
            </div>
          </div>

          <div className="w-full flex justify-around text-xs font-mono border-t border-slate-850 pt-4 mt-2">
            <div>
              <span className="text-slate-500 block">SUBTASKS</span>
              <span className="text-sm font-bold text-white">{completed} / {total}</span>
            </div>
            <div className="border-l border-slate-850 h-8"></div>
            <div>
              <span className="text-slate-500 block">DIFFICULTY</span>
              <span className="text-sm font-bold text-indigo-400 flex items-center gap-1">
                <Zap className="h-3 w-3 fill-indigo-400" /> Medium
              </span>
            </div>
          </div>
        </div>

        {/* Task list and creator column */}
        <div className="md:col-span-2 space-y-4" id="skill_checklist_block">
          
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="text-sm font-bold text-white uppercase font-mono flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-indigo-400" />
              Custom Checklist Targets
            </h4>
            <span className="text-xs text-slate-500 font-mono">Formula: (completed / total) * 100</span>
          </div>

          {/* New Subtask Input form */}
          <form onSubmit={handleAddTask} className="flex gap-2" id="new_subtask_form">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={`Add specific practice target for ${activeSkillKey}...`}
              className="grow bg-slate-950 border border-slate-800 rounded-lg text-sm text-slate-200 py-1.5 px-3 focus:border-indigo-500 outline-none placeholder:text-slate-600"
              id="subtask_input_field"
            />
            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-lg text-sm font-semibold transition-all flex items-center gap-1 shadow-md shadow-indigo-950/20"
              id="subtask_add_btn"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          </form>

          {/* Subtasks listing */}
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1" id="subtasks_scroller">
            {subtasks.length > 0 ? (
              subtasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-3 rounded-lg border flex justify-between items-center transition-all ${
                    task.completed
                      ? "bg-slate-950/20 border-slate-850 text-slate-500 select-none"
                      : "bg-slate-950/60 border-slate-800/80 hover:border-slate-800 text-slate-200"
                  }`}
                  id={`subtask_row_${task.id}`}
                >
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggle(task.id)}
                      className={`h-4 w-4 rounded border flex items-center justify-center transition-all ${
                        task.completed
                          ? "bg-emerald-500 border-emerald-400 text-slate-900"
                          : "border-slate-700 bg-slate-950 hover:border-slate-500"
                      }`}
                      id={`subtask_checkbox_${task.id}`}
                    >
                      {task.completed && <Check className="h-3 w-3" />}
                    </button>
                    <span className={`text-sm ${task.completed ? "line-through" : ""}`}>{task.title}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    className="text-slate-600 hover:text-red-400 p-1 rounded hover:bg-slate-950 transition-all"
                    id={`subtask_delete_${task.id}`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-slate-500">
                No custom subtasks yet. Type a goal above and press Enter.
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
