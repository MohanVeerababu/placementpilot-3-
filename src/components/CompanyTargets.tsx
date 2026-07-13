/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { CompanyCard, UserSession } from "../types";
import { Briefcase, Building2, Filter, Star, ExternalLink, Award, TrendingUp, CheckCircle } from "lucide-react";

interface CompanyTargetsProps {
  userSession: UserSession;
  currentSkill: string;
  currentRole?: string;
}

const COMPANIES_CATALOG: CompanyCard[] = [
  // Product
  {
    name: "Amazon",
    category: "Product",
    difficulty: "Hard",
    requiredSkills: ["DSA", "Java", "System Design"],
    readiness: 65,
    studyPath: "Study deep trees & graphs algorithms. Excel in multi-tier cache design patterns.",
    careersLink: "https://amazon.jobs",
    resources: ["Amazon Online Assessment Questions", "Star behavioral methods guidelines"],
    description: "Global e-commerce and technological giant placing high premium on low-level coding paradigms and scalable systems.",
    roles: ["Software Engineer", "Full Stack Specialist", "SRE DevOps"]
  },
  {
    name: "Google",
    category: "Product",
    difficulty: "Elite",
    requiredSkills: ["DSA", "Python", "C++", "Systems Architecture"],
    readiness: 40,
    studyPath: "Excel in optimal algorithmic complexities. Graph flow networks, dynamic grids, and custom parsing compilers.",
    careersLink: "https://careers.google.com",
    resources: ["Google Technical Interview Playbook", "Contiguous memory algorithms guides"],
    description: "The gold-standard for algorithmic evaluations expecting stellar diagnostic skills on complex array mappings.",
    roles: ["Software Engineer", "ML Architect", "SRE DevOps"]
  },
  {
    name: "Microsoft",
    category: "Product",
    difficulty: "Hard",
    requiredSkills: ["DSA", "C++", "TypeScript"],
    readiness: 55,
    studyPath: "Target advanced Trees recursion workflows, linked-list inversions, and multi-threaded synchronization constraints.",
    careersLink: "https://careers.microsoft.com",
    resources: ["Microsoft Coding OA Prep List", "TypeScript memory interface models"],
    description: "Enterprise software legend preferring robust, stable coding structure design patterns.",
    roles: ["Software Engineer", "Full Stack Specialist"]
  },
  {
    name: "Adobe",
    category: "Product",
    difficulty: "Hard",
    requiredSkills: ["DSA", "TypeScript", "C++"],
    readiness: 60,
    studyPath: "Focus on object-oriented programming depth, low-level pointer manipulators, and thread scheduling algorithms.",
    careersLink: "https://adobe.careers",
    resources: ["Adobe system design handbook", "Advanced recursive problems"],
    description: "Creative suite leader testing system architecture and optimized computer science fundamentals.",
    roles: ["Software Engineer", "Full Stack Specialist"]
  },
  // Service
  {
    name: "TCS",
    category: "Service",
    difficulty: "Easy",
    requiredSkills: ["Python", "C", "SQL"],
    readiness: 85,
    studyPath: "Perfect basic conditional logic, string manipulations, and baseline SQL SELECT queries.",
    careersLink: "https://www.tcs.com/careers",
    resources: ["TCS NQT Aptitude Questions", "Procedural syntax reference"],
    description: "IT service driver testing broad fundamentals, language comprehension, and system administration essentials.",
    roles: ["Software Engineer", "Data Analyst", "SRE DevOps"]
  },
  {
    name: "Infosys",
    category: "Service",
    difficulty: "Easy",
    requiredSkills: ["Java", "C", "SQL"],
    readiness: 80,
    studyPath: "Revise basic loop operations, class mappings, structural SQL inner joins, and database indexes.",
    careersLink: "https://www.infosys.com/careers",
    resources: ["Infosys SP and DSE Selection Sets", "Object-oriented core modules"],
    description: "Global consulting enterprise seeking reliable systems developers and engineers.",
    roles: ["Software Engineer", "Data Analyst"]
  },
  {
    name: "Accenture",
    category: "Service",
    difficulty: "Medium",
    requiredSkills: ["TypeScript", "SQL", "Java"],
    readiness: 70,
    studyPath: "Focus on REST APIs, relational grouping, subqueries, and static type declarations.",
    careersLink: "https://www.accenture.com/careers",
    resources: ["Accenture ASE Interview Syllabus", "Analytical window partition clauses"],
    description: "Prominent professional network evaluating transactional logic and enterprise engineering standards.",
    roles: ["Software Engineer", "Data Analyst", "Full Stack Specialist"]
  },
  // Startups
  {
    name: "Swiggy",
    category: "Startup",
    difficulty: "Medium",
    requiredSkills: ["DSA", "TypeScript", "Full Stack"],
    readiness: 75,
    studyPath: "Master sliding window algorithms, caching models, concurrency, and Node.js express handlers.",
    careersLink: "https://careers.swiggy.com",
    resources: ["Swiggy tech interview case study", "Full-stack event handlers"],
    description: "Concurring delivery network evaluating swift response times and multi-user concurrency parameters.",
    roles: ["Software Engineer", "Full Stack Specialist"]
  },
  {
    name: "Razorpay",
    category: "Startup",
    difficulty: "Hard",
    requiredSkills: ["DSA", "SQL", "Full Stack", "APIs"],
    readiness: 50,
    studyPath: "Hone precise transactional rollback strategies, JWT setups, and highly consistent web token architectures.",
    careersLink: "https://razorpay.com/jobs",
    resources: ["Razorpay system scalability playbooks", "Database index optimization layouts"],
    description: "Elite fintech platform seeking experts in database consistency, APIs, and client session protocols.",
    roles: ["Software Engineer", "Full Stack Specialist", "Data Analyst"]
  },
  {
    name: "CRED",
    category: "Startup",
    difficulty: "Hard",
    requiredSkills: ["Full Stack", "TypeScript", "AWS"],
    readiness: 45,
    studyPath: "Ensure state validation hooks, server security models, real-time message streams, and robust React rendering cycles.",
    careersLink: "https://cred.club/careers",
    resources: ["CRED web-scale architecture guide", "Tailwind responsive design assets"],
    description: "Premium members-only platform expecting aesthetic UI designs paired with bulletproof backend logic.",
    roles: ["Software Engineer", "Full Stack Specialist", "ML Architect"]
  }
];

const getCompanyRounds = (companyName: string, role: string) => {
  return [
    {
      round: "Round 1: Screening OA Gates",
      title: `${companyName} Automated Algorithmic Evaluation`,
      focus: role === "Data Analyst" ? "SQL RANK PARTITIONS & JOIN EFFICIENCY" : "COMPILER CONSTRAINTS & MATRIX CALCULATIONS",
      description: `60-Minute challenge involving recursive array manipulation layouts, optimized space constraints, and complex data logic.`
    },
    {
      round: "Round 2: Collaborative Whiteboard Design",
      title: `${companyName} Core System Architecture & Alignment`,
      focus: role === "Data Analyst" ? "STATISTICAL DECOMPOSITIONS & BI REPORT SCHEMAS" : "SCALABLE CACHING & DECOUPLED EVENT PIPELINES",
      description: `Structured system presentation centering performance metrics, failover operations, thread locks, and database serialization protocols.`
    },
    {
      round: "Round 3: Value Integrity & Leadership Forum",
      title: `${companyName} Professional Execution & STAR Interview`,
      focus: "COMMUNICATION EXCELLENCE & RESILIENCE CRITERIA",
      description: `Interactive professional board grading leadership ownership, proactive collaboration vectors, and situational conflict resolution story styles.`
    }
  ];
};

export default function CompanyTargets({ userSession, currentSkill, currentRole }: CompanyTargetsProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedPrepCompany, setSelectedPrepCompany] = useState<CompanyCard | null>(null);
  const [prepReloadKey, setPrepReloadKey] = useState<number>(0);

  const handleVisitUrl = (url: string) => {
    window.open(url, "_blank");
  };

  // Dynamically compute placement readiness % for this user session based on skills matching
  const computeUserReadiness = (company: CompanyCard) => {
    let matchCount = 0;
    company.requiredSkills.forEach(skill => {
      if (skill.toLowerCase() === currentSkill.toLowerCase()) {
        matchCount += 2;
      }
      // Give credit based on target skill matches
      if (["dsa", "python", "sql", "full stack"].some(s => skill.toLowerCase().includes(s))) {
        matchCount++;
      }
    });

    const val = 40 + (matchCount * 12);
    return Math.min(98, Math.max(15, val));
  };

  // 1. Filter based on active role
  const roleFiltered = COMPANIES_CATALOG.filter(c => {
    if (!currentRole) return true;
    return c.roles?.some(r => r.toLowerCase() === currentRole.toLowerCase());
  });

  // 2. Filter based on active category on top of active role
  const filteredCompanies = activeCategory === "All"
    ? roleFiltered
    : roleFiltered.filter(c => c.category === activeCategory);

  // Preparation progress queries
  const getRoundKey = (companyName: string, idx: number) => `placement_comp_round_${companyName}_${idx}`.replace(/\s+/g, "_");
  
  const isRoundProgressCompleted = (companyName: string, idx: number) => {
    return localStorage.getItem(getRoundKey(companyName, idx)) === "true";
  };

  const handleTogglePrepRound = (companyName: string, idx: number) => {
    const k = getRoundKey(companyName, idx);
    const nextVal = localStorage.getItem(k) !== "true";
    localStorage.setItem(k, String(nextVal));
    setPrepReloadKey(prev => prev + 1);
  };

  return (
    <div className="space-y-6 text-slate-100 font-sans" id="company_targets_tab">
      
      {/* Category header filters */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-4 gap-4">
        <div>
          <h3 className="text-xl font-mono font-bold text-white flex items-center gap-2">
            <Building2 className="h-5 w-5 text-indigo-400" />
            Company Recruitment Targets
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Access specific recruitment gates organized by category, curated exclusively for your role path: <strong className="text-indigo-400 font-mono">{currentRole || "Software Engineer"}</strong>
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-lg border border-slate-850" id="filter_buttons_bar">
          <Filter className="h-3 w-3 text-slate-600 ml-2" />
          {["All", "Product", "Service", "Startup"].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                activeCategory === cat
                  ? "bg-slate-800 text-white"
                  : "text-slate-500 hover:text-white"
              }`}
              id={`filter_cat_${cat}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of companies */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="companies_listing_pane">
        {filteredCompanies.length > 0 ? (
          filteredCompanies.map((company) => {
            const dynamicReadiness = computeUserReadiness(company);
            return (
              <div
                key={company.name}
                className="bg-slate-900 border border-slate-800/80 hover:border-indigo-500/30 rounded-xl p-5 hover:shadow-lg transition-all flex flex-col justify-between"
                id={`company_card_${company.name}`}
              >
                <div className="space-y-3">
                  {/* Header metadata */}
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg shrink-0">
                        <Briefcase className="h-4 w-4" />
                      </span>
                      <h4 className="text-base font-bold text-white font-mono">{company.name}</h4>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-semibold uppercase ${
                      company.difficulty === "Elite" ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                      company.difficulty === "Hard" ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                      company.difficulty === "Medium" ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" :
                      "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    }`}>
                      {company.difficulty} Gate
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    {company.description}
                  </p>

                  {/* Readiness parameters */}
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 space-y-2">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-slate-500">Skills matching readiness</span>
                      <span className="text-indigo-400 font-bold">{dynamicReadiness}%</span>
                    </div>
                    <div className="w-full bg-slate-850 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-1.5" style={{ width: `${dynamicReadiness}%` }}></div>
                    </div>
                  </div>

                  {/* Required Skills list */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-505 uppercase font-mono block">Required skills spectrum</span>
                    <div className="flex flex-wrap gap-1.5">
                      {company.requiredSkills.map((sk) => (
                        <span key={sk} className="text-[10px] bg-slate-950 px-2 py-0.5 rounded text-slate-300 font-mono border border-slate-850">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Prep Path */}
                  <div className="text-xs bg-slate-950/45 p-3 rounded border border-slate-850/60 font-sans" id="prep_path_box">
                    <span className="font-mono text-[9px] text-indigo-400 uppercase tracking-widest block font-bold mb-1">Recommended Prep Path</span>
                    <p className="text-slate-300 leading-relaxed">{company.studyPath}</p>
                  </div>

                  {/* Quick Resources links */}
                  <div className="space-y-1 pt-1">
                    <span className="text-[10px] text-slate-505 uppercase font-mono block">Placement Resources</span>
                    <ul className="text-xs space-y-1 text-slate-400">
                      {company.resources.map((res, rIdx) => (
                        <li key={rIdx} className="flex gap-1.5 items-center">
                          <span className="h-1 w-1 rounded-full bg-indigo-500 shrink-0"></span>
                          <span className="truncate">{res}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="grid grid-cols-2 gap-3 pt-4 mt-4 border-t border-slate-850">
                  <button
                    type="button"
                    onClick={() => handleVisitUrl(company.careersLink)}
                    className="w-full py-1.5 bg-slate-950 hover:bg-slate-950/80 text-white border border-slate-800 hover:border-slate-700 rounded-lg text-xs font-semibold font-mono flex items-center justify-center gap-1 transition-all"
                    id={`visit_careers_${company.name}`}
                  >
                    Visit Careers
                    <ExternalLink className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPrepCompany(company)}
                    className="w-full py-1.5 bg-indigo-500 hover:bg-indigo-450 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 shadow-md shadow-indigo-950/10"
                    id={`prep_prepare_${company.name}`}
                  >
                    Prepare
                    <Star className="h-3 w-3 fill-white text-white" />
                  </button>
                </div>

              </div>
            );
          })
        ) : (
          <div className="col-span-1 md:col-span-2 lg:col-span-3 py-16 text-center text-slate-500 space-y-2 border border-dashed border-slate-800 rounded-2xl bg-slate-950/30" id="no_companies_warning">
            <Building2 className="h-8 w-8 text-slate-600 mx-auto" />
            <h4 className="text-sm font-bold text-slate-300 font-mono">No Recommendations for Active Role</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Please switch your active parameters to reveal tailored employer recommendations matching your background.
            </p>
          </div>
        )}
      </div>

      {/* Structured multi-round roadmap interactive Modal overlay */}
      {selectedPrepCompany && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" id="prep_roadmap_modal">
          <div className="bg-slate-900 border border-slate-750 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col" id="prep_roadmap_modal_content">
            
            {/* Modal Header */}
            <div className="p-6 bg-slate-950 border-b border-slate-800 flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-[10px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2.5 py-1 rounded-md uppercase tracking-wider font-semibold block w-fit">
                  Interactive Interview Flight Path
                </span>
                <h3 className="text-xl font-bold text-white font-mono mt-2 flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-indigo-400" />
                  Prepare for {selectedPrepCompany.name}
                </h3>
                <p className="text-xs text-slate-400">
                  Personalized multi-phase evaluation rounds aligned with your active role: <strong className="text-indigo-300 font-mono">{currentRole || "Software Engineer"}</strong>
                </p>
              </div>
              <button
                onClick={() => setSelectedPrepCompany(null)}
                className="text-slate-400 hover:text-white font-mono text-xs px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all"
                id="close_prep_modal"
              >
                ✕ Close
              </button>
            </div>

            {/* Modal Inner Scroll Area */}
            <div className="p-6 overflow-y-auto space-y-6 max-h-[60vh] bg-slate-900/45" key={prepReloadKey}>
              <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-xl space-y-2 text-xs">
                <span className="font-bold text-indigo-300 font-mono uppercase tracking-wider text-[10px] block">Role Roadmap Focus Guidance</span>
                <p className="text-slate-300 leading-relaxed font-sans">
                  Candidates applying as an elite <strong className="text-indigo-300 font-mono">{currentRole || "Software Engineer"}</strong> are graded heavily on modular styling architectures, algorithmic efficiency ratios, and design consistency. Mark each segment below once mastered.
                </p>
              </div>

              <div className="space-y-4">
                {getCompanyRounds(selectedPrepCompany.name, currentRole || "Software Engineer").map((rd, rIdx) => {
                  const completed = isRoundProgressCompleted(selectedPrepCompany.name, rIdx);
                  return (
                    <div
                      key={rIdx}
                      className={`p-4 rounded-xl border transition-all ${
                        completed
                          ? "bg-slate-950/40 border-slate-850 opacity-70"
                          : "bg-slate-950 border-slate-800 hover:border-slate-755"
                      }`}
                      id={`prep_round_row_${rIdx}`}
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="space-y-1.5 grow">
                          <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider block font-bold">{rd.round}</span>
                          <h5 className={`text-sm font-bold ${completed ? "line-through text-slate-400 font-sans" : "text-white font-sans"} leading-normal`}>
                            {rd.title}
                          </h5>
                          <p className={`text-xs ${completed ? "text-slate-500" : "text-slate-400"} leading-relaxed font-sans`}>
                            {rd.description}
                          </p>
                          
                          <div className="pt-2 flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 uppercase">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                            Graded Metric: {rd.focus}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleTogglePrepRound(selectedPrepCompany.name, rIdx)}
                          className={`h-7 px-3 rounded-lg border text-[10px] font-mono font-bold flex items-center justify-center gap-1 transition-all shrink-0 ${
                            completed
                              ? "bg-emerald-500 border-emerald-400 text-slate-950"
                              : "border-slate-750 bg-slate-900 text-slate-400 hover:border-slate-650"
                          }`}
                          id={`cb_prep_round_${rIdx}`}
                        >
                          {completed ? "✓ Completed" : "Mark Prepared"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer actions */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end gap-3">
              <button
                onClick={() => setSelectedPrepCompany(null)}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 rounded-xl text-xs font-semibold font-mono transition-all"
                id="prep_cancel_footer"
              >
                Go Back
              </button>
              <a
                href={selectedPrepCompany.careersLink}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-1.5 shadow-md shadow-indigo-950/20"
                id="prep_submit_footer"
              >
                Launch Careers Page
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
